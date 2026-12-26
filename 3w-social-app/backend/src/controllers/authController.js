const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');

const signupRules = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters').matches(/^[a-zA-Z0-9_.-]+$/).withMessage('Username contains invalid characters'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match'),
];

const loginRules = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

function tokenFor(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
}

async function signup(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const exists = await User.findOne({ $or: [{ email }, { username: req.body.username }] });
    if (exists) throw new AppError(exists.email === email ? 'Email is already registered' : 'Username is already taken', 409);
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({ username: req.body.username.trim(), email, passwordHash });
    const token = tokenFor(user);
    success(res, 'Account created successfully', { token, user: user.toJSON() }, 201);
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) throw new AppError('Invalid email or password', 401);
    const token = tokenFor(user);
    success(res, 'Login successful', { token, user: user.toJSON() });
  } catch (err) { next(err); }
}

async function me(req, res) { success(res, 'Authenticated', { user: req.user.toJSON() }); }

module.exports = { signup, login, me, signupRules, loginRules };
