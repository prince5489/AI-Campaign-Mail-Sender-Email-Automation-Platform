import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import validator from 'validator';
const { isEmail } = validator;

const google = new OAuth2Client();
const emailOf = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const clean = value => typeof value === 'string' ? value.trim().slice(0, 160) : '';
const validPassword = value => typeof value === 'string' && value.length >= 10 && Buffer.byteLength(value) <= 72;
const passwordError = 'Choose a password of at least 10 characters and at most 72 bytes.';
const digest = value => crypto.createHash('sha256').update(value).digest('hex');

function profile(user) {
  const { _id, name, email, role, avatar, companyName, companyWebsite } = user;
  return { _id, name, email, role, avatar, companyName, companyWebsite, googleLinked: Boolean(user.googleId) };
}

function session(res, user, status = 200) {
  if (user.status !== 'Active') return res.status(403).json({ message: 'This account is not active.' });
  const token = jwt.sign({ id: user.id, version: user.sessionVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return res.status(status).json({ ...profile(user), token });
}

export async function registerUser(req, res, next) {
  const email = emailOf(req.body.email);
  const name = clean(req.body.name);
  const { password } = req.body;
  if (!name || !isEmail(email)) return res.status(400).json({ message: 'Enter your name and a valid email.' });
  if (!validPassword(password)) return res.status(400).json({ message: passwordError });
  try {
    const user = await User.create({ name, email, password, role: 'User', companyName: clean(req.body.companyName) });
    return session(res, user, 201);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email already registered. Sign in instead.' });
    next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const email = emailOf(req.body.email);
    const { password } = req.body;
    const user = email && await User.findOne({ email });
    if (!user || typeof password !== 'string' || !await user.matchPassword(password)) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    return session(res, user);
  } catch (error) { next(error); }
}

export async function googleLogin(req, res, next) {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) return res.status(503).json({ message: 'Google sign-in is not configured.' });
  const { credential } = req.body;
  if (typeof credential !== 'string' || !credential) return res.sendStatus(400);
  let identity;
  try {
    const ticket = await google.verifyIdToken({ idToken: credential, audience });
    identity = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: 'Google could not verify this sign-in. Try again.' });
  }
  const email = emailOf(identity?.email);
  if (!identity?.sub || !isEmail(email) || identity.email_verified !== true) {
    return res.status(403).json({ message: 'A verified Google email is required.' });
  }
  try {
    let user = await User.findOne({ googleId: identity.sub });
    if (req.user) {
      if (req.user.email !== email || (user && user.id !== req.user.id)) {
        return res.status(409).json({ message: 'Choose the Google account matching your profile email.' });
      }
      user = await User.findOneAndUpdate({ _id: req.user._id, googleId: { $in: [null,'',identity.sub] } },
        { $set: { googleId: identity.sub } }, { new: true });
      if (!user) return res.sendStatus(409);
    }
    if (!user) {
      if (await User.exists({ email })) {
        return res.status(409).json({ message: 'Sign in with your password first, then connect Google in Profile.' });
      }
      user = await User.create({ email, name: clean(identity.name) || email.split('@')[0],
        googleId: identity.sub, password: crypto.randomBytes(32).toString('hex'), role: 'User' });
    }
    return session(res, user);
  } catch (error) {
    if (error.code === 11000) return res.sendStatus(409);
    next(error);
  }
}

async function sendReset(email, origin) {
  const resetToken = crypto.randomBytes(32).toString('hex');
  const hash = digest(resetToken);
  const user = await User.findOneAndUpdate({ email, status: 'Active' },
    { resetPasswordToken: hash, resetPasswordExpire: new Date(Date.now() + 30 * 60000) });
  if (!user) return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESET_FROM, to: [email], subject: 'Reset your EmailPro AI password',
        text: 'Choose a new password within 30 minutes using this single-use link.\n\n' +
          origin + '/reset-password#' + resetToken + '\n\nIf you did not request this, ignore this email.'
      })
    });
    if (!response.ok) throw new Error('Mail provider rejected reset');
  } catch {
    await User.updateOne({ _id: user._id, resetPasswordToken: hash }, { $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 } });
    console.error('Password recovery mail could not be delivered');
  }
}

export function forgotPassword(req, res) {
  const origin = process.env.APP_URL || process.env.RENDER_EXTERNAL_URL;
  if (!origin || !process.env.RESEND_API_KEY || !process.env.RESET_FROM) {
    return res.status(503).json({ message: 'Email recovery is unavailable. Use Google if linked or contact support.' });
  }
  const email = emailOf(req.body.email);
  if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email.' });
  sendReset(email, origin).catch(() => console.error('Recovery request failed'));
  res.status(202).json({ success: true });
}

export async function resetPassword(req, res, next) {
  const { resetToken, password } = req.body;
  if (!validPassword(password)) return res.status(400).json({ message: passwordError });
  if (typeof resetToken !== 'string' || !/^[a-f0-9]{64}$/.test(resetToken)) return res.sendStatus(400);
  try {
    const updated = await User.findOneAndUpdate({
      resetPasswordToken: digest(resetToken), resetPasswordExpire: { $gt: new Date() }, status: 'Active'
    }, {
      $set: { password: await bcrypt.hash(password, 10) },
      $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 }, $inc: { sessionVersion: 1 }
    });
    if (!updated) return res.status(400).json({ message: 'This link is invalid or expired. Request another reset email.' });
    res.json({ success: true });
  } catch (error) { next(error); }
}

export function getUserProfile(req, res) { res.json(profile(req.user)); }

export async function updateUserProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    for (const key of ['name','companyName','companyWebsite']) {
      if (typeof req.body[key] === 'string') user[key] = clean(req.body[key]);
    }
    if (req.body.password) {
      if (!validPassword(req.body.password)) return res.status(400).json({ message: passwordError });
      if (typeof req.body.currentPassword !== 'string' || !await user.matchPassword(req.body.currentPassword)) {
        return res.status(400).json({ message: 'Enter your current password to change it.' });
      }
      user.password = req.body.password;
      user.resetPasswordToken = user.resetPasswordExpire = undefined;
      user.sessionVersion++;
    }
    await user.save();
    return session(res, user);
  } catch (error) { next(error); }
}
