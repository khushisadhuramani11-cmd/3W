const mongoose = require('mongoose');
const { body, param } = require('express-validator');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');
const { uploadImage, deleteImage } = require('../services/uploadService');

const postRules = [body('text').optional({ checkFalsy: true }).isString().isLength({ max: 2000 }).withMessage('Post text cannot exceed 2,000 characters')];
const commentRules = [body('text').trim().isLength({ min: 1, max: 500 }).withMessage('Comment must be 1–500 characters')];
const idRule = param('id').custom((value) => mongoose.isValidObjectId(value)).withMessage('Invalid post id');

function encodeCursor(post, sort) {
  const countKey = sort === 'most-liked' ? 'likesCount' : sort === 'most-commented' ? 'commentsCount' : null;
  return Buffer.from(JSON.stringify({ id: post._id.toString(), createdAt: post.createdAt.toISOString(), count: countKey ? post[countKey] : null })).toString('base64url');
}

function decodeCursor(cursor) {
  try { return JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')); } catch { throw new AppError('Invalid pagination cursor', 400); }
}

async function listPosts(req, res, next) {
  try {
    const sort = ['latest', 'most-liked', 'most-commented'].includes(req.query.sort) ? req.query.sort : 'latest';
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    let filter = {};
    let sortSpec;

    if (req.query.cursor) {
      const cursor = decodeCursor(req.query.cursor);
      if (sort === 'latest') {
        const cDate = new Date(cursor.createdAt);
        filter = { $or: [{ createdAt: { $lt: cDate } }, { createdAt: cDate, _id: { $lt: new mongoose.Types.ObjectId(cursor.id) } }] };
      } else {
        const countKey = sort === 'most-liked' ? 'likesCount' : 'commentsCount';
        const cCount = cursor.count;
        filter = { $or: [{ [countKey]: { $lt: cCount } }, { [countKey]: cCount, createdAt: { $lt: new Date(cursor.createdAt) } }, { [countKey]: cCount, createdAt: new Date(cursor.createdAt), _id: { $lt: new mongoose.Types.ObjectId(cursor.id) } }] };
      }
    }

    if (sort === 'latest') sortSpec = { createdAt: -1, _id: -1 };
    if (sort === 'most-liked') sortSpec = { likesCount: -1, createdAt: -1, _id: -1 };
    if (sort === 'most-commented') sortSpec = { commentsCount: -1, createdAt: -1, _id: -1 };

    const posts = await Post.find(filter).sort(sortSpec).limit(limit + 1).lean();
    const hasMore = posts.length > limit;
    const page = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? encodeCursor(page[page.length - 1], sort) : null;
    const userId = req.user?._id?.toString();
    const data = page.map((post) => ({ ...post, likedByMe: userId ? post.likes.some((like) => like.userId.toString() === userId) : false }));
    success(res, 'Posts fetched', { posts: data, nextCursor, hasMore });
  } catch (err) { next(err); }
}

async function getPost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id).lean();
    if (!post) throw new AppError('Post not found', 404);
    success(res, 'Post fetched', { post });
  } catch (err) { next(err); }
}

async function createPost(req, res, next) {
  let uploaded;
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text && !req.file) throw new AppError('Post must contain text or an image', 400);
    if (text.length > 2000) throw new AppError('Post text cannot exceed 2,000 characters', 400);
    if (req.file) uploaded = await uploadImage(req.file.buffer);
    const post = await Post.create({ authorId: req.user._id, username: req.user.username, text, ...uploaded });
    success(res, 'Post published', { post }, 201);
  } catch (err) {
    if (uploaded?.imagePublicId) await deleteImage(uploaded.imagePublicId).catch(() => {});
    next(err);
  }
}

async function likePost(req, res, next) {
  try {
    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, 'likes.userId': { $ne: req.user._id } },
      { $push: { likes: { userId: req.user._id, username: req.user.username, createdAt: new Date() } }, $inc: { likesCount: 1 } },
      { new: true }
    );
    if (!post) {
      const exists = await Post.findById(req.params.id);
      if (!exists) throw new AppError('Post not found', 404);
    }
    success(res, 'Like updated', { liked: true, likesCount: post?.likesCount ?? await Post.findById(req.params.id).then((p) => p.likesCount) });
  } catch (err) { next(err); }
}

async function unlikePost(req, res, next) {
  try {
    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, 'likes.userId': req.user._id },
      { $pull: { likes: { userId: req.user._id } }, $inc: { likesCount: -1 } },
      { new: true }
    );
    if (!post) {
      const exists = await Post.findById(req.params.id);
      if (!exists) throw new AppError('Post not found', 404);
    }
    success(res, 'Like removed', { liked: false, likesCount: post?.likesCount ?? await Post.findById(req.params.id).then((p) => p.likesCount) });
  } catch (err) { next(err); }
}

async function getLikes(req, res, next) {
  try {
    const post = await Post.findById(req.params.id).select('likes').lean();
    if (!post) throw new AppError('Post not found', 404);
    success(res, 'Likes fetched', { likes: post.likes, count: post.likes.length });
  } catch (err) { next(err); }
}

async function getComments(req, res, next) {
  try {
    const post = await Post.findById(req.params.id).select('comments commentsCount').lean();
    if (!post) throw new AppError('Post not found', 404);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const comments = [...post.comments].reverse().slice(0, limit);
    success(res, 'Comments fetched', { comments, count: post.commentsCount });
  } catch (err) { next(err); }
}

async function addComment(req, res, next) {
  try {
    const text = req.body.text?.trim();
    if (!text) throw new AppError('Comment cannot be empty', 400);
    if (text.length > 500) throw new AppError('Comment cannot exceed 500 characters', 400);
    const comment = { _id: new mongoose.Types.ObjectId(), userId: req.user._id, username: req.user.username, text, createdAt: new Date() };
    const post = await Post.findOneAndUpdate({ _id: req.params.id }, { $push: { comments: comment }, $inc: { commentsCount: 1 } }, { new: true });
    if (!post) throw new AppError('Post not found', 404);
    success(res, 'Comment added', { comment, commentsCount: post.commentsCount }, 201);
  } catch (err) { next(err); }
}

module.exports = { listPosts, getPost, createPost, likePost, unlikePost, getLikes, getComments, addComment, postRules, commentRules, idRule };
