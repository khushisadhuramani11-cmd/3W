const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  username: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  username: { type: String, required: true },
  avatarUrl: { type: String, default: '' },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, trim: true, maxlength: 2000, default: '' },
  imageUrl: { type: String, default: '' },
  imagePublicId: { type: String, default: '' },
  likes: { type: [likeSchema], default: [] },
  comments: { type: [commentSchema], default: [] },
  likesCount: { type: Number, default: 0, min: 0 },
  commentsCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

postSchema.pre('validate', function () {
  if (!String(this.text || '').trim() && !this.imageUrl) throw new Error('A post must contain text or an image');
});

postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ likesCount: -1, createdAt: -1, _id: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1, _id: -1 });
postSchema.index({ 'likes.userId': 1 });
postSchema.index({ authorId: 1, createdAt: -1, _id: -1 });
postSchema.index({ text: 'text' });

module.exports = mongoose.model('Post', postSchema);
