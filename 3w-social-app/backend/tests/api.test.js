process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
process.env.JWT_EXPIRES_IN = '1d';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const uploadService = require('../src/services/uploadService');
const User = require('../src/models/User');

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  vi.spyOn(uploadService, 'uploadImage').mockImplementation(async (buffer) => ({ imageUrl: `https://qa.invalid/${buffer.length}-${Date.now()}`, imagePublicId: `qa-${Date.now()}` }));
  vi.spyOn(uploadService, 'deleteImage').mockResolvedValue();
  app = require('../src/app');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
  vi.restoreAllMocks();
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

async function signup(name) {
  const response = await request(app).post('/api/auth/signup').send({ username: name, email: `${name}@example.com`, password: 'Password123!', confirmPassword: 'Password123!' });
  return { response, token: response.body.data?.token };
}

describe('authentication and posts', () => {
  it('signs up, rejects duplicates, logs in, and protects endpoints', async () => {
    const first = await signup('alice');
    expect(first.response.status).toBe(201);
    expect(first.response.body.data.user.passwordHash).toBeUndefined();

    const duplicateEmail = await request(app).post('/api/auth/signup').send({ username: 'bob', email: 'alice@example.com', password: 'Password123!', confirmPassword: 'Password123!' });
    expect(duplicateEmail.status).toBe(409);

    const duplicateName = await request(app).post('/api/auth/signup').send({ username: 'alice', email: 'bob@example.com', password: 'Password123!', confirmPassword: 'Password123!' });
    expect(duplicateName.status).toBe(409);

    const login = await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'Password123!' });
    expect(login.status).toBe(200);

    const badLogin = await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'wrongpassword' });
    expect(badLogin.status).toBe(401);

    const protectedPost = await request(app).post('/api/posts').send({ text: 'hello' });
    expect(protectedPost.status).toBe(401);
  });

  it('creates text posts, likes once, unlikes, comments, and paginates', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');

    const created = await request(app).post('/api/posts').set('Authorization', `Bearer ${alice.token}`).field('text', 'Hello from Alice');
    expect(created.status).toBe(201);
    const postId = created.body.data.post._id;

    const publicFeed = await request(app).get('/api/posts?sort=latest&limit=10');
    expect(publicFeed.status).toBe(200);
    expect(publicFeed.body.data.posts).toHaveLength(1);

    const like1 = await request(app).put(`/api/posts/${postId}/like`).set('Authorization', `Bearer ${bob.token}`);
    const like2 = await request(app).put(`/api/posts/${postId}/like`).set('Authorization', `Bearer ${bob.token}`);
    expect(like1.body.data.likesCount).toBe(1);
    expect(like2.body.data.likesCount).toBe(1);

    const unlike = await request(app).delete(`/api/posts/${postId}/like`).set('Authorization', `Bearer ${bob.token}`);
    expect(unlike.body.data.likesCount).toBe(0);

    const badComment = await request(app).post(`/api/posts/${postId}/comments`).set('Authorization', `Bearer ${bob.token}`).send({ text: ' ' });
    expect(badComment.status).toBe(400);

    const comment = await request(app).post(`/api/posts/${postId}/comments`).set('Authorization', `Bearer ${bob.token}`).send({ text: 'Great post!' });
    expect(comment.status).toBe(201);
    expect(comment.body.data.commentsCount).toBe(1);

    const comments = await request(app).get(`/api/posts/${postId}/comments`);
    expect(comments.body.data.comments[0].username).toBe('bob');

    const likes = await request(app).put(`/api/posts/${postId}/like`).set('Authorization', `Bearer ${alice.token}`);
    expect(likes.body.data.likesCount).toBe(1);
  });

  it('supports isolated two-account post, image, comment, like, follow, and profile flows', async () => {
    const alice = await signup('phase6.alice');
    const bob = await signup('phase6.bob');
    const aliceId = alice.response.body.data.user._id;
    const bobId = bob.response.body.data.user._id;
    const bobLogin = await request(app).post('/api/auth/login').send({ email: 'phase6.bob@example.com', password: 'Password123!' });
    expect(bobLogin.status).toBe(200);

    const textPost = await request(app).post('/api/posts').set('Authorization', `Bearer ${alice.token}`).field('text', 'Phase 6 text-only post');
    const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000b49444154789c636000020000050001a5f645400000000049454e44ae426082', 'hex');
    const imagePost = await request(app).post('/api/posts').set('Authorization', `Bearer ${bob.token}`).attach('image', png, { filename: 'phase-six.png', contentType: 'image/png' });
    const combinedPost = await request(app).post('/api/posts').set('Authorization', `Bearer ${alice.token}`).field('text', 'Phase 6 text and image').attach('image', png, { filename: 'phase-six-combined.png', contentType: 'image/png' });
    expect(textPost.status).toBe(201);
    expect(imagePost.status).toBe(201);
    expect(imagePost.body.data.post.text).toBe('');
    expect(imagePost.body.data.post.imageUrl).toContain('qa.invalid');
    expect(combinedPost.status).toBe(201);
    expect(combinedPost.body.data.post.text).toBe('Phase 6 text and image');
    expect(combinedPost.body.data.post.imageUrl).toContain('qa.invalid');

    await User.findByIdAndUpdate(bobId, { $set: { avatarUrl: 'https://qa.invalid/bob-avatar.png' } });
    const commentText = 'Visible to both demo accounts after reload';
    const comment = await request(app).post(`/api/posts/${textPost.body.data.post._id}/comments`).set('Authorization', `Bearer ${bob.token}`).send({ text: commentText });
    expect(comment.status).toBe(201);
    expect(comment.body.data.commentsCount).toBe(1);
    expect(comment.body.data.comment.avatarUrl).toBe('https://qa.invalid/bob-avatar.png');
    const commentsAfterRefresh = await request(app).get(`/api/posts/${textPost.body.data.post._id}/comments`).set('Authorization', `Bearer ${alice.token}`);
    expect(commentsAfterRefresh.body.data.count).toBe(1);
    expect(commentsAfterRefresh.body.data.comments[0].text).toBe(commentText);
    expect(commentsAfterRefresh.body.data.comments[0].username).toBe('phase6.bob');
    expect(commentsAfterRefresh.body.data.comments[0].avatarUrl).toBe('https://qa.invalid/bob-avatar.png');

    const overlong = await request(app).post(`/api/posts/${textPost.body.data.post._id}/comments`).set('Authorization', `Bearer ${bob.token}`).send({ text: 'x'.repeat(501) });
    expect(overlong.status).toBe(400);
    const emptyPost = await request(app).post('/api/posts').set('Authorization', `Bearer ${alice.token}`).field('text', '   ');
    expect(emptyPost.status).toBe(400);

    const like = await request(app).put(`/api/posts/${textPost.body.data.post._id}/like`).set('Authorization', `Bearer ${alice.token}`);
    expect(like.body.data.likesCount).toBe(1);
    const follow = await request(app).put(`/api/users/${bobId}/follow`).set('Authorization', `Bearer ${alice.token}`);
    expect(follow.body.data.following).toBe(true);
    const profileEdit = await request(app).put(`/api/users/${bobId}/profile`).set('Authorization', `Bearer ${bob.token}`).field('bio', 'Phase six profile update');
    expect(profileEdit.body.data.user.bio).toBe('Phase six profile update');
    expect(aliceId).not.toBe(bobId);

    const collections = await mongoose.connection.db.listCollections({}, { nameOnly: true }).toArray();
    expect(collections.map((collection) => collection.name).sort()).toEqual(['posts', 'users']);
  });

  it('provides stable cursor pagination with end-of-feed handling', async () => {
    const alice = await signup('alice');
    for (let i = 0; i < 15; i++) {
      await request(app).post('/api/posts').set('Authorization', `Bearer ${alice.token}`).field('text', `Post ${i}`);
    }
    const first = await request(app).get('/api/posts?sort=latest&limit=10');
    expect(first.body.data.posts).toHaveLength(10);
    expect(first.body.data.hasMore).toBe(true);

    const second = await request(app).get(`/api/posts?sort=latest&limit=10&cursor=${encodeURIComponent(first.body.data.nextCursor)}`);
    expect(second.body.data.posts).toHaveLength(5);
    expect(second.body.data.hasMore).toBe(false);

    const ids = [...first.body.data.posts, ...second.body.data.posts].map((p) => p._id);
    expect(new Set(ids).size).toBe(15);
  });

  it('supports follow, unfollow, and the following feed', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const bobId = bob.response.body.data.user._id;

    const selfFollow = await request(app).put(`/api/users/${alice.response.body.data.user._id}/follow`).set('Authorization', `Bearer ${alice.token}`);
    expect(selfFollow.status).toBe(400);

    const follow = await request(app).put(`/api/users/${bobId}/follow`).set('Authorization', `Bearer ${alice.token}`);
    expect(follow.status).toBe(200);
    expect(follow.body.data.following).toBe(true);

    await request(app).post('/api/posts').set('Authorization', `Bearer ${bob.token}`).field('text', 'Bob following-feed post');
    const followingFeed = await request(app).get('/api/posts?sort=following&limit=10').set('Authorization', `Bearer ${alice.token}`);
    expect(followingFeed.status).toBe(200);
    expect(followingFeed.body.data.posts).toHaveLength(1);

    const unfollow = await request(app).delete(`/api/users/${bobId}/follow`).set('Authorization', `Bearer ${alice.token}`);
    expect(unfollow.status).toBe(200);
    expect(unfollow.body.data.following).toBe(false);

    const emptyFollowingFeed = await request(app).get('/api/posts?sort=following&limit=10').set('Authorization', `Bearer ${alice.token}`);
    expect(emptyFollowingFeed.body.data.posts).toHaveLength(0);
  });

  it('supports profile editing, activity tabs, and profile lists', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const bobId = bob.response.body.data.user._id;

    const publicProfile = await request(app).get(`/api/users/${bobId}/profile`);
    expect(publicProfile.status).toBe(200);
    expect(publicProfile.body.data.user.username).toBe('bob');

    const edit = await request(app).put(`/api/users/${bobId}/profile`).set('Authorization', `Bearer ${bob.token}`).field('bio', 'Building thoughtful communities');
    expect(edit.status).toBe(200);
    expect(edit.body.data.user.bio).toBe('Building thoughtful communities');

    const peopleSearch = await request(app).get('/api/search/users?q=bob');
    expect(peopleSearch.status).toBe(200);
    expect(peopleSearch.body.data.users[0].bio).toBe('Building thoughtful communities');
    expect(peopleSearch.body.data.users[0].email).toBeUndefined();

    const post = await request(app).post('/api/posts').set('Authorization', `Bearer ${bob.token}`).field('text', 'Profile activity post');
    const postId = post.body.data.post._id;

    await request(app).put(`/api/posts/${postId}/like`).set('Authorization', `Bearer ${alice.token}`);
    await request(app).post(`/api/posts/${postId}/comments`).set('Authorization', `Bearer ${alice.token}`).send({ text: 'Profile comment' });
    await request(app).put(`/api/users/${bobId}/follow`).set('Authorization', `Bearer ${alice.token}`);

    const postsTab = await request(app).get(`/api/users/${bobId}/activity/posts`);
    expect(postsTab.status).toBe(200);
    expect(postsTab.body.data.posts).toHaveLength(1);

    const likedTab = await request(app).get(`/api/users/${alice.response.body.data.user._id}/activity/liked`);
    expect(likedTab.status).toBe(200);
    expect(likedTab.body.data.posts).toHaveLength(1);

    const commentedTab = await request(app).get(`/api/users/${alice.response.body.data.user._id}/activity/commented`);
    expect(commentedTab.status).toBe(200);
    expect(commentedTab.body.data.posts).toHaveLength(1);

    const followers = await request(app).get(`/api/users/${bobId}/followers`);
    expect(followers.status).toBe(200);
    expect(followers.body.data.users[0].username).toBe('alice');

    const following = await request(app).get(`/api/users/${alice.response.body.data.user._id}/following`);
    expect(following.status).toBe(200);
    expect(following.body.data.users[0].username).toBe('bob');
  });

  it('searches users and posts safely and reports follow state', async () => {
    const alice = await signup('alice.search');
    const bob = await signup('bob.team');

    await request(app).put(`/api/users/${bob.response.body.data.user._id}/follow`).set('Authorization', `Bearer ${alice.token}`);

    const people = await request(app).get('/api/search/users?q=bob&limit=10').set('Authorization', `Bearer ${alice.token}`);
    expect(people.status).toBe(200);
    expect(people.body.data.users).toHaveLength(1);
    expect(people.body.data.users[0].following).toBe(true);

    const special = await request(app).get('/api/search/users?q=%5B.*%5D&limit=10');
    expect(special.status).toBe(200);

    await request(app).post('/api/posts').set('Authorization', `Bearer ${bob.token}`).field('text', 'A searchable [special] post');
    const posts = await request(app).get('/api/search/posts?q=special&limit=10');
    expect(posts.status).toBe(200);
    expect(posts.body.data.posts).toHaveLength(1);

    const empty = await request(app).get('/api/search/posts?q=not-present-anywhere&limit=10');
    expect(empty.status).toBe(200);
    expect(empty.body.data.posts).toHaveLength(0);

    const missing = await request(app).get('/api/search/users?q=&limit=10');
    expect(missing.status).toBe(400);
  });
});
