import nodemailer from 'nodemailer';
import Notification from '../models/Notification.js';
import { Order, User } from '../models/index.js';

export const smtpConfigured = () => Boolean(process.env.EMAIL_HOST && process.env.EMAIL_FROM);
export function createMailTransport() {
  const port = Number(process.env.EMAIL_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST, port, secure: port === 465,
    requireTLS: port !== 465 && process.env.EMAIL_REQUIRE_TLS !== 'false',
    auth: process.env.EMAIL_USER ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } : undefined,
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 30000
  });
}

const templates = {
  Placed: ['Order confirmation', 'We received your order and will let you know when the seller confirms it.'],
  Confirmed: ['Order confirmed', 'The seller confirmed your order and is preparing your items.'],
  'Handed to Warehouse': ['Order processing', 'The seller handed your order to the warehouse team for processing.'],
  Received: ['Order received at the warehouse', 'The warehouse received your order and will prepare it for packing.'],
  Packed: ['Order packed', 'Your order is packed and ready for the courier.'],
  Dispatched: ['Order dispatched', 'Your order left the warehouse. Check the tracking details below.'],
  'Out for Delivery': ['Out for delivery', 'The courier is on the way with your order.'],
  Delivered: ['Delivery confirmation', 'Your order has been marked delivered.'],
  Cancelled: ['Order cancelled', 'Your order was cancelled. Contact support if you need help.']
};
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

export function renderOrderEmail(status, data) {
  const [title, message] = templates[status];
  const support = process.env.EMAIL_SUPPORT || process.env.EMAIL_FROM;
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(data.totalAmount);
  const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(data.createdAt));
  const rows = [
    `Order ${data.orderNumber}`, `Status ${status}`, `Placed ${date}`, `Total ${money}`,
    ...data.items.map(item => `${item.quantity} × ${item.name}`)
  ];
  if (data.delivery?.courierCompany) rows.push(`Courier ${data.delivery.courierCompany}`);
  if (data.delivery?.trackingNumber) rows.push(`Tracking reference ${data.delivery.trackingNumber}`);
  if (data.delivery?.estimatedDelivery) {
    rows.push(`Estimated delivery ${new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(data.delivery.estimatedDelivery))}`);
  }
  return {
    subject: `${title} | Easy Shopping | ${data.orderNumber}`,
    text: [`Hi ${data.customerName},`, message, ...rows, `Support ${support}`].join('\n'),
    html: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="margin:0;background:#FBF8F2;color:#2C3A4B;font:16px/1.55 Arial,sans-serif"><div style="max-width:600px;margin:auto"><div style="background:#2C3A4B;color:#DCEEFF;padding:24px;font:28px Georgia,serif">Easy Shopping</div><div style="padding:24px;border-top:4px solid #C9953A"><h1 style="font:28px Georgia,serif">${escape(title)}</h1><p>Hi ${escape(data.customerName)},</p><p>${escape(message)}</p><ul style="padding-left:20px">${rows.map(row => `<li>${escape(row)}</li>`).join('')}</ul><p>Support <a style="color:#2C3A4B" href="mailto:${escape(support)}">${escape(support)}</a></p></div></div></body></html>`
  };
}

export async function processNotification(transport) {
  await Notification.updateMany({ state: 'sending', attemptedAt: { $lt: new Date(Date.now() - 10 * 60 * 1000) } },
    { $set: { state: 'uncertain', failureCode: 'interrupted_send' } });
  const job = await Notification.findOneAndUpdate(
    { state: 'pending', nextAttempt: { $lte: new Date() } },
    { $set: { state: 'sending', attemptedAt: new Date() }, $inc: { attempts: 1 } },
    { sort: { nextAttempt: 1 }, returnDocument: 'after' }
  );
  if (!job) return false;
  const claimed = { _id: job._id, state: 'sending' };
  let customer;
  try {
    const order = await Order.findById(job.orderId).select('customerId').lean();
    if (order) customer = await User.findById(order.customerId).select('email').lean();
  } catch (error) {
    await Notification.updateOne(claimed, {
      $set: { state: 'pending', nextAttempt: new Date(Date.now() + 60000) },
      $inc: { attempts: -1 }
    });
    throw error;
  }
  if (!customer?.email) {
    await Notification.updateOne(claimed, {
      $set: { state: 'failed', failureCode: 'customer_email_unavailable' }
    });
    return true;
  }
  let result;
  try {
    result = await transport.sendMail({
      from: process.env.EMAIL_FROM, to: { address: customer.email, name: '' },
      ...renderOrderEmail(job.status, job.payload)
    });
  } catch (error) {
    const responseCode = Number(error.responseCode);
    const retryable = (responseCode >= 400 && responseCode < 500) ||
      ['CONN', 'EHLO', 'HELO', 'STARTTLS', 'AUTH'].includes(error.command);
    const state = retryable ? (job.attempts < 6 ? 'pending' : 'failed') :
      (responseCode >= 500 || error.code === 'EENVELOPE' ? 'failed' : 'uncertain');
    await Notification.updateOne({ _id: job._id, state: 'sending' }, { $set: {
      state, failureCode: responseCode ? `smtp_${responseCode}` : 'smtp_error',
      nextAttempt: new Date(Date.now() + 60000 * 2 ** (job.attempts - 1))
    } });
    return true;
  }
  await Notification.updateOne({ _id: job._id, state: 'sending' }, { $set: {
    state: result.accepted?.length ? 'accepted' : 'failed',
    acceptedAt: result.accepted?.length ? new Date() : null,
    providerMessageId: result.messageId
  }, $unset: { failureCode: 1 } });
  return true;
}

export function startNotificationWorker() {
  if (!smtpConfigured()) return;
  const transport = createMailTransport();
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      for (let index = 0; index < 20; index++) {
        if (!await processNotification(transport)) break;
      }
    } catch (error) {
      console.error(JSON.stringify({ event: 'notification_worker_failed', type: error.name, code: error.code }));
    } finally {
      running = false;
    }
  }, 3000);
  timer.unref();
}
