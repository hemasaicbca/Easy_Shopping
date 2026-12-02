import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import mongoose from 'mongoose';
import SocialVerification from '../models/SocialVerification.js';
import { createMailTransport, smtpConfigured } from './email.js';
import { User } from '../models/index.js';
import { getSessionUser, setSession } from '../middleware/auth.js';

const digest = value => createHash('sha256').update(value).digest('hex');
const random = () => randomBytes(32).toString('base64url');
const front = () => process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:3000';
const backend = () => process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
const redirectUri = () => new URL('/api/auth/social/google/callback', backend()).href;
const production = process.env.NODE_ENV === 'production';
const stateCookie = production ? '__Host-es_oauth' : 'es_oauth';
const verificationCookie = production ? '__Host-es_social_verify' : 'es_social_verify';
const cookie = { httpOnly: true, sameSite: 'lax', secure: production, path: production ? '/' : '/api/auth/social' };

const googleCredentials = () => [process.env.GOOGLE_CLIENT_ID?.trim(), process.env.GOOGLE_CLIENT_SECRET?.trim()];

export function listSocialProviders(_req, res) {
  res.json({ providers: googleCredentials().every(Boolean) ? ['google'] : [] });
}

export function startSocialLogin(_req, res) {
  const [id, secret] = googleCredentials();
  if (!id || !secret) return res.status(503).json({ message: 'Google sign-in is unavailable.' });
  const state = random();
  const verifier = random();
  const nonce = random();
  res.cookie(stateCookie, JSON.stringify({ provider: 'google', state, verifier, nonce }), { ...cookie, signed: true, maxAge: 600000 });
  const client = new OAuth2Client(id, secret, redirectUri());
  return res.redirect(client.generateAuthUrl({
    scope: ['openid', 'email', 'profile'], state, nonce,
    code_challenge_method: 'S256',
    code_challenge: createHash('sha256').update(verifier).digest('base64url')
  }));
}

async function verifyIdentity(client, audience, code, flow) {
  const { tokens } = await client.getToken({ code, codeVerifier: flow.verifier });
  const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience });
  const profile = ticket.getPayload();
  if (!profile?.sub || profile.nonce !== flow.nonce || !profile.email_verified) {
    throw new Error('Google identity verification failed');
  }
  return {
    id: profile.sub, name: profile.name, email: profile.email,
    authoritativeEmail: Boolean(profile.hd || profile.email?.endsWith('@gmail.com'))
  };
}

function safeState(expected, actual) {
  return typeof actual === 'string' && typeof expected === 'string' &&
    Buffer.byteLength(actual) === Buffer.byteLength(expected) &&
    timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

export async function completeSocialLogin(req, res) {
  const [id, secret] = googleCredentials();
  res.clearCookie(stateCookie, cookie);
  const back = reason => res.redirect(new URL(`/login?social=${reason}`, front()).href);
  try {
    const flow = JSON.parse(req.signedCookies[stateCookie] || '{}');
    if (!id || !secret || flow.provider !== 'google' || !safeState(flow.state, req.query.state) ||
        typeof req.query.code !== 'string' || req.query.error) return back('failed');
    const client = new OAuth2Client(id, secret, redirectUri());
    const profile = await verifyIdentity(client, id, req.query.code, flow);
    let user = await User.findOne({ googleSubject: profile.id }).select('+authVersion');
    if (!user) {
      const email = typeof profile.email === 'string' ? profile.email.toLowerCase().trim() : '';
      if (!/^\S+@\S+\.\S+$/.test(email)) return back('email');
      const existing = await User.findOne({ email });
      if (existing) {
        // Linking requires an existing authenticated customer session, never email alone.
        if ((await getSessionUser(req))?._id !== existing._id || existing.role !== 'customer' || existing.googleSubject) {
          return back('link');
        }
        user = await User.findOneAndUpdate({
          _id: existing._id, role: 'customer', isActive: true, googleSubject: { $exists: false }
        }, { $set: { googleSubject: profile.id } }, { returnDocument: 'after' }).select('+authVersion');
      } else if (profile.authoritativeEmail) {
        user = await User.create({ name: profile.name || 'Easy Shopping customer', email, role: 'customer', googleSubject: profile.id });
      } else {
        if (!smtpConfigured()) return back('verification-unavailable');
        const token = random();
        const browser = random();
        const expiresAt = new Date(Date.now() + 15 * 60000);
        await SocialVerification.create({
          tokenHash: digest(token), browserHash: digest(browser), provider: 'google', subject: profile.id,
          email, name: (profile.name || 'Easy Shopping customer').slice(0, 120), expiresAt
        });
        const verify = new URL('/api/auth/social/verify-email', backend());
        verify.searchParams.set('token', token);
        const result = await createMailTransport().sendMail({
          from: process.env.EMAIL_FROM, to: email, subject: 'Verify your Easy Shopping email',
          text: `Complete your Easy Shopping sign-in in the browser where you started: ${verify.href}

This link expires in 15 minutes.`
        });
        if (!result.accepted?.length) return back('failed');
        res.cookie(verificationCookie, browser, { ...cookie, signed: true, maxAge: 15 * 60000 });
        return back('verify');
      }
    }
    if (!user?.isActive || user.role !== 'customer') return back('failed');
    setSession(res, user);
    return res.redirect(new URL('/orders', front()).href);
  } catch (error) {
    console.warn(JSON.stringify({ event: 'oauth_callback_failed', provider: 'google', type: error.name }));
    return back('failed');
  }
}

export async function finishSocialVerification(req, res) {
  const back = reason => res.redirect(new URL(`/login?social=${reason}`, front()).href);
  const token = req.query.token;
  const browser = req.signedCookies[verificationCookie];
  if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token) || typeof browser !== 'string') return back('failed');
  try {
    const user = await mongoose.connection.transaction(async session => {
      const challenge = await SocialVerification.findOneAndDelete({
        tokenHash: digest(token), browserHash: digest(browser), provider: 'google', expiresAt: { $gt: new Date() }
      }, { session });
      if (!challenge) return null;
      if (await User.exists({ email: challenge.email }).session(session)) return null;
      const [created] = await User.create([{
        email: challenge.email, name: challenge.name, role: 'customer', googleSubject: challenge.subject
      }], { session });
      return created;
    });
    res.clearCookie(verificationCookie, cookie);
    if (!user) return back('failed');
    setSession(res, user);
    return res.redirect(new URL('/orders', front()).href);
  } catch (error) {
    console.warn(JSON.stringify({ event: 'social_verification_failed', type: error.name }));
    return back('failed');
  }
}
