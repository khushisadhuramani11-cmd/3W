const mongoose = require('mongoose');
const { param } = require('express-validator');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');

const userIdRule = param('id').custom((value) => mongoose.isValidObjectId(value)).withMessage('Invalid user id');

async function countsFor(targetId) {
  const [followersCount, target] = await Promise.all([
    User.countDocuments({ following: targetId }),
    User.findById(targetId).select('following').lean(),
  ]);
  return { followersCount, followingCount: target?.following?.length || 0 };
}

async function followUser(req, res, next) {
  try {
    const targetId = new mongoose.Types.ObjectId(req.params.id);
    if (targetId.equals(req.user._id)) throw new AppError('You cannot follow yourself', 400);
    const target = await User.findById(targetId).select('_id').lean();
    if (!target) throw new AppError('User not found', 404);
    await User.updateOne({ _id: req.user._id }, { $addToSet: { following: targetId } });
    success(res, 'Followed successfully', { following: true, ...(await countsFor(targetId)) });
  } catch (err) { next(err); }
}

async function unfollowUser(req, res, next) {
  try {
    const targetId = new mongoose.Types.ObjectId(req.params.id);
    if (targetId.equals(req.user._id)) throw new AppError('You cannot unfollow yourself', 400);
    const target = await User.findById(targetId).select('_id').lean();
    if (!target) throw new AppError('User not found', 404);
    await User.updateOne({ _id: req.user._id }, { $pull: { following: targetId } });
    success(res, 'Unfollowed successfully', { following: false, ...(await countsFor(targetId)) });
  } catch (err) { next(err); }
}

async function getFollowers(req, res, next) {
  try {
    const users = await User.find({ following: req.params.id }).select('_id username').lean();
    success(res, 'Followers fetched', { users, count: users.length });
  } catch (err) { next(err); }
}

async function getFollowing(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('following').lean();
    if (!user) throw new AppError('User not found', 404);
    const users = await User.find({ _id: { $in: user.following } }).select('_id username').lean();
    success(res, 'Following fetched', { users, count: users.length });
  } catch (err) { next(err); }
}

module.exports = { followUser, unfollowUser, getFollowers, getFollowing, userIdRule };
