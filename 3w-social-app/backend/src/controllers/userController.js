const mongoose = require('mongoose');
const { param, body } = require('express-validator');
const User = require('../models/User');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');
const { uploadImage, deleteImage } = require('../services/uploadService');

const userIdRule = param('id').custom((value) => mongoose.isValidObjectId(value)).withMessage('Invalid user id');
const profileRules = [body('bio').optional({ checkFalsy: true }).isString().isLength({ max: 300 }).withMessage('Bio cannot exceed 300 characters')];

async function countsFor(targetId) {
  const [followersCount, target] = await Promise.all([
    User.countDocuments({ following: targetId }),
    User.findById(targetId).select('following').lean(),
  ]);
  return { followersCount, followingCount: target?.following?.length || 0 };
}

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('_id username bio avatarUrl coverImageUrl following createdAt').lean();
    if (!user) throw new AppError('User not found', 404);
    const postCount = await Post.countDocuments({ authorId: user._id });
    const counts = await countsFor(user._id);
    const isOwnProfile = Boolean(req.user && req.user._id.equals(user._id));
    const following = req.user ? Boolean(await User.exists({ _id: req.user._id, following: user._id })) : false;
    success(res, 'Profile fetched', {
      user: { _id: user._id, username: user.username, bio: user.bio || '', avatarUrl: user.avatarUrl || '', coverImageUrl: user.coverImageUrl || '', createdAt: user.createdAt },
      postCount,
      followersCount: counts.followersCount,
      followingCount: counts.followingCount,
      following,
      isOwnProfile,
    });
  } catch (err) { next(err); }
}

async function updateProfile(req, res, next) {
  if (req.params.id !== req.user._id.toString()) return next(new AppError('You can only edit your own profile', 403));
  const uploaded = [];
  try {
    const bio = typeof req.body.bio === 'string' ? req.body.bio.trim() : undefined;
    if (bio !== undefined && bio.length > 300) throw new AppError('Bio cannot exceed 300 characters', 400);
    const update = {};
    if (bio !== undefined) update.bio = bio;

    if (req.files?.avatar?.[0]) {
      const result = await uploadImage(req.files.avatar[0].buffer, '3w-social-profiles/avatars');
      update.avatarUrl = result.imageUrl;
      uploaded.push(result.imagePublicId);
    }
    if (req.files?.cover?.[0]) {
      const result = await uploadImage(req.files.cover[0].buffer, '3w-social-profiles/covers');
      update.coverImageUrl = result.imageUrl;
      uploaded.push(result.imagePublicId);
    }

    const updated = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true }).select('_id username bio avatarUrl coverImageUrl createdAt');
    if (!updated) throw new AppError('User not found', 404);
    success(res, 'Profile updated', { user: updated.toObject() });
  } catch (err) {
    await Promise.all(uploaded.map((publicId) => deleteImage(publicId).catch(() => {})));
    next(err);
  }
}

async function followUser(req, res, next) {
  try {
    const targetId = new mongoose.Types.ObjectId(req.params.id);
    if (targetId.equals(req.user._id)) throw new AppError('You cannot follow yourself', 400);
    if (!await User.exists({ _id: targetId })) throw new AppError('User not found', 404);
    await User.updateOne({ _id: req.user._id }, { $addToSet: { following: targetId } });
    success(res, 'Followed successfully', { following: true, ...(await countsFor(targetId)) });
  } catch (err) { next(err); }
}

async function unfollowUser(req, res, next) {
  try {
    const targetId = new mongoose.Types.ObjectId(req.params.id);
    if (targetId.equals(req.user._id)) throw new AppError('You cannot unfollow yourself', 400);
    if (!await User.exists({ _id: targetId })) throw new AppError('User not found', 404);
    await User.updateOne({ _id: req.user._id }, { $pull: { following: targetId } });
    success(res, 'Unfollowed successfully', { following: false, ...(await countsFor(targetId)) });
  } catch (err) { next(err); }
}

async function getFollowers(req, res, next) {
  try {
    const users = await User.find({ following: req.params.id }).select('_id username avatarUrl').lean();
    success(res, 'Followers fetched', { users, count: users.length });
  } catch (err) { next(err); }
}

async function getFollowing(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('following').lean();
    if (!user) throw new AppError('User not found', 404);
    const users = await User.find({ _id: { $in: user.following } }).select('_id username avatarUrl').lean();
    success(res, 'Following fetched', { users, count: users.length });
  } catch (err) { next(err); }
}

async function getActivity(req, res, next) {
  try {
    const tab = req.params.tab;
    if (!['posts', 'liked', 'commented'].includes(tab)) throw new AppError('Invalid profile activity tab', 400);
    const userId = new mongoose.Types.ObjectId(req.params.id);
    let filter;
    if (tab === 'posts') filter = { authorId: userId };
    if (tab === 'liked') filter = { 'likes.userId': userId };
    if (tab === 'commented') filter = { 'comments.userId': userId };

    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    if (req.query.cursor) {
      if (!mongoose.isValidObjectId(req.query.cursor)) throw new AppError('Invalid pagination cursor', 400);
      filter._id = { $lt: new mongoose.Types.ObjectId(req.query.cursor) };
    }

    const posts = await Post.find(filter).select('_id authorId username text imageUrl likesCount commentsCount likes createdAt updatedAt').sort({ _id: -1 }).limit(limit + 1).lean();
    const hasMore = posts.length > limit;
    const page = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? page[page.length - 1]._id.toString() : null;
    const currentUserId = req.user?._id?.toString();
    let followingIds = [];
    if (req.user) {
      const currentUser = await User.findById(req.user._id).select('following').lean();
      followingIds = (currentUser?.following || []).map((id) => id.toString());
    }
    const authorIds = [...new Set(page.map((post) => post.authorId.toString()))];
    const authors = await User.find({ _id: { $in: authorIds } }).select('_id avatarUrl').lean();
    const avatarByAuthor = new Map(authors.map((author) => [author._id.toString(), author.avatarUrl || '']));
    const data = page.map((post) => ({
      ...post,
      likedByMe: currentUserId ? post.likes?.some((like) => like.userId.toString() === currentUserId) : false,
      followingByMe: followingIds.includes(post.authorId.toString()),
      authorAvatarUrl: avatarByAuthor.get(post.authorId.toString()) || '',
    }));

    success(res, 'Profile activity fetched', { posts: data, nextCursor, hasMore });
  } catch (err) { next(err); }
}

module.exports = { getProfile, updateProfile, followUser, unfollowUser, getFollowers, getFollowing, getActivity, userIdRule, profileRules };
