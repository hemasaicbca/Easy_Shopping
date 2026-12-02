import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const sessionName = () => process.env.NODE_ENV === 'production' ? '__Host-es_session' : 'es_session';
const sessionOptions = () => ({
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/'
});

export const generateToken = user => jwt.sign({ id: user._id, ver: user.authVersion || 0 }, process.env.JWT_SECRET, {
  algorithm: 'HS256', issuer: 'easy-shopping', audience: 'easy-shopping-api', expiresIn: '8h'
});

export function setSession(res, user) {
  const token = generateToken(user);
  res.cookie(sessionName(), token, { ...sessionOptions(), maxAge: 8 * 60 * 60 * 1000 });
  return token;
}

export function clearSession(_req, res) {
  res.clearCookie(sessionName(), sessionOptions()).status(204).end();
}

export async function getSessionUser(req) {
  const token = req.cookies?.[sessionName()] || /^Bearer (\S+)$/.exec(req.get('Authorization') || '')?.[1];
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'], issuer: 'easy-shopping', audience: 'easy-shopping-api'
    });
  } catch {
    return null;
  }
  if (typeof claims?.id !== 'string') return null;
  const user = await User.findById(claims.id).select('+authVersion');
  return user?.isActive && (claims.ver ?? 0) === (user.authVersion || 0) ? user : null;
}

export const protect = async (req, res, next) => {
  const user = await getSessionUser(req);
  if (!user) return res.status(401).json({ message: 'This session is unavailable.' });
  req.user = user;
  return next();
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ message: 'Your role cannot access this resource.' });
  }
  return next();
};
