import delivery from '../config/delivery.json';

const formatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'long',
  timeZone: 'Asia/Kolkata'
});

export function formatDeliveryEstimate(placedAt = new Date(), estimatedDelivery) {
  const estimate = estimatedDelivery
    ? new Date(estimatedDelivery)
    : new Date(new Date(placedAt).getTime() + delivery.estimatedDeliveryDays * 86400000);
  return formatter.format(estimate);
}
