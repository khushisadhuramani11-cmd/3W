const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function encodeUserCursor(user) {
  return Buffer.from(JSON.stringify({ username: user.username, id: user._id.toString() })).toString('base64url');
}

function decodeUserCursor(cursor) {
  try {
    const value = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (typeof value.username !== 'string' || !mongoose.isValidObjectId(value.id)) throw new Error();
    return value;
  } catch {
    throw new AppError('Invalid pagination cursor', 400);
  }
}

function encodePostCursor(post) {
  return post._id.toString();
}

async function searchUsers(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) throw new AppError('Search query is required', 400);
    if (q.length > 100) throw new AppError('Search query is too long', 400);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const filter = { username: { $regex: escapeRegex(q), $options: 'i' } };

    if (req.query.cursor) {
      const cursor = decodeUserCursor(req.query.cursor);
      filter.$or = [
        { username: { $gt: cursor.username } },
        { username: cursor.username, _id: { $gt: new mongoose.Types.ObjectId(cursor.id) } },
      ];
    }

    const users = await User.find(filter)
      .collation({ locale: 'en', strength: 2 })
      .select('_id username avatarUrl bio')
      .sort({ username: 1, _id: 1 })
      .limit(limit + 1)
      .lean();

    const hasMore = users.length > limit;
    const page = hasMore ? users.slice(0, limit) : users;
    let followingIds = [];
    if (req.user) {
      const currentUser = await User.findById(req.user._id).select('following').lean();
      followingIds = (currentUser?.following || []).map((id) => id.toString());
    }

    const data = page.map((item) => ({
      _id: item._id,
      username: item.username,
      avatarUrl: item.avatarUrl || '',
      bio: item.bio || '',
      following: followingIds.includes(item._id.toString()),
    }));

    success(res, 'Users searched', { users: data, nextCursor: hasMore ? encodeUserCursor(page[page.length - 1]) : null, hasMore });
  } catch (err) { next(err); }
}

async function searchPosts(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) throw new AppError('Search query is required', 400);
    if (q.length > 100) throw new AppError('Search query is too long', 400);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const filter = { text: { $regex: escapeRegex(q), $options: 'i' } };

    if (req.query.cursor) {
      if (!mongoose.isValidObjectId(req.query.cursor)) throw new AppError('Invalid pagination cursor', 400);
      filter._id = { $lt: new mongoose.Types.ObjectId(req.query.cursor) };
    }

    const posts = await Post.find(filter)
      .select('_id authorId username text imageUrl likesCount commentsCount likes createdAt updatedAt')
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean();

    const hasMore = posts.length > limit;
    const page = hasMore ? posts.slice(0, limit) : posts;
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
      _id: post._id,
      authorId: post.authorId,
      authorAvatarUrl: avatarByAuthor.get(post.authorId.toString()) || '',
      username: post.username,
      text: post.text,
      imageUrl: post.imageUrl,
      likesCount: post.likesCount,
      commentsCount: post.commentsCount,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      likedByMe: currentUserId ? post.likes?.some((like) => like.userId.toString() === currentUserId) : false,
      followingByMe: followingIds.includes(post.authorId.toString()),
    }));

    success(res, 'Posts searched', { posts: data, nextCursor: hasMore ? encodePostCursor(page[page.length - 1]) : null, hasMore });
  } catch (err) { next(err); }
}

module.exports = { searchUsers, searchPosts };
