const router = require('express').Router();
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { getProfile, updateProfile, followUser, unfollowUser, getFollowers, getFollowing, getActivity, userIdRule, profileRules } = require('../controllers/userController');

router.get('/:id/profile', optionalAuth, userIdRule, validate, getProfile);
router.put('/:id/profile', authenticate, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), userIdRule, profileRules, validate, updateProfile);
router.put('/:id/follow', authenticate, userIdRule, validate, followUser);
router.delete('/:id/follow', authenticate, userIdRule, validate, unfollowUser);
router.get('/:id/followers', userIdRule, validate, getFollowers);
router.get('/:id/following', userIdRule, validate, getFollowing);
router.get('/:id/activity/:tab', optionalAuth, userIdRule, validate, getActivity);

module.exports = router;
