const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
const { searchUsers, searchPosts } = require('../controllers/searchController');

router.get('/users', optionalAuth, searchUsers);
router.get('/posts', optionalAuth, searchPosts);

module.exports = router;
