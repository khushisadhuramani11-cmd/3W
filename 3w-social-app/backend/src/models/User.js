const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  bio: { type: String, trim: true, maxlength: 300, default: '' },
  avatarUrl: { type: String, trim: true, default: '' },
  coverImageUrl: { type: String, trim: true, default: '' },
}, { timestamps: true });

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ following: 1 });

userSchema.set('toJSON', { transform: (doc, ret) => { delete ret.passwordHash; delete ret.email; delete ret.__v; delete ret.following; return ret; } });

module.exports = mongoose.model('User', userSchema);
