const router = require('express').Router();
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { listPosts, getPost, createPost, likePost, unlikePost, getLikes, getComments, addComment, postRules, commentRules, idRule } = require('../controllers/postController');

router.get('/', optionalAuth, listPosts);
router.post('/', authenticate, upload.single('image'), postRules, validate, createPost);
router.get('/:id', idRule, validate, getPost);
router.put('/:id/like', authenticate, idRule, validate, likePost);
router.delete('/:id/like', authenticate, idRule, validate, unlikePost);
router.get('/:id/likes', idRule, validate, getLikes);
router.get('/:id/comments', idRule, validate, getComments);
router.post('/:id/comments', authenticate, idRule, commentRules, validate, addComment);

module.exports = router;
