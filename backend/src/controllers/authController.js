import User from '../models/User.js';
import { signToken, assertTokenConfig } from '../utils/token.js';

export async function register(req, res, next) {
  try {
    assertTokenConfig();
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user.id);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const passwordMatches = user ? await user.comparePassword(password) : false;
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken(user.id);
    res.json({ success: true, token, user });
  } catch (err) {
    next(err);
  }
}

export function getMe(req, res) {
  res.json({ success: true, user: req.user });
}

export async function updateProfile(req, res, next) {
  try {
    const { name, bio, phone, dateOfBirth } = req.body;
    const set = {};
    const unset = {};

    if (name !== undefined) set.name = name.trim();
    if (bio !== undefined) set.bio = bio.trim();
    if (phone !== undefined) set.phone = phone.trim();
    if (dateOfBirth !== undefined) {
      if (dateOfBirth) set.dateOfBirth = new Date(`${dateOfBirth}T00:00:00Z`);
      else unset.dateOfBirth = '';
    }

    const update = { $set: set };
    if (Object.keys(unset).length > 0) update.$unset = unset;

    const user = await User.findByIdAndUpdate(req.user._id, update, {
      returnDocument: 'after',
      runValidators: true,
    });
    req.log.info({ userId: req.user.id }, 'Profile updated');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    req.log.info({ userId: req.user.id }, 'Password changed');
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
}
