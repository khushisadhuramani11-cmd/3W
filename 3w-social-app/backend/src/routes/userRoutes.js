const router = require('express').Router();
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { followUser, unfollowUser, getFollowers, getFollowing, userIdRule } = require('../controllers/userController');

router.put('/:id/follow', authenticate, userIdRule, validate, followUser);
router.delete('/:id/follow', authenticate, userIdRule, validate, unfollowUser);
router.get('/:id/followers', userIdRule, validate, getFollowers);
router.get('/:id/following', userIdRule, validate, getFollowing);

module.exports = router;
