/** End-to-end API tests against a temporary in-memory MongoDB. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongo;
let server;
let base;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('social');
  process.env.JWT_SECRET = 'test-only-secret';

  // Imported here because the config reads the environment on load.
  const { createApp } = await import('../src/app.js');
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.syncIndexes();
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

async function call(path, { method = 'GET', token, json, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + path, {
    method,
    headers,
    body: json ? JSON.stringify(json) : form,
  });
  const isJson = response.headers.get('content-type')?.includes('application/json');
  return { status: response.status, body: isJson ? await response.json() : null, response };
}

const signup = (username) =>
  call('/auth/signup', {
    method: 'POST',
    json: { username, email: `${username}@example.com`, password: 'test-pass-123' },
  });

const postForm = (text, image) => {
  const form = new FormData();
  if (text) form.append('text', text);
  if (image) form.append('image', new Blob([image], { type: 'image/png' }), 'a.png');
  return form;
};

// A valid 1x1 PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

test('signup, login, post, like, comment and paginate', async () => {
  const alice = await signup('alice');
  const bob = await signup('bob');
  assert.equal(alice.status, 201);
  assert.equal(alice.body.user.passwordHash, undefined);
  assert.equal((await signup('alice')).status, 409);

  const login = await call('/auth/login', {
    method: 'POST',
    json: { email: 'ALICE@example.com', password: 'test-pass-123' },
  });
  assert.equal(login.status, 200);
  const badLogin = await call('/auth/login', {
    method: 'POST',
    json: { email: 'alice@example.com', password: 'wrong-pass' },
  });
  assert.equal(badLogin.status, 401);
  const injected = await call('/auth/login', {
    method: 'POST',
    json: { email: { $ne: null }, password: 'test-pass-123' },
  });
  assert.equal(injected.status, 401);

  const a = login.body.token;
  const b = bob.body.token;
  assert.equal((await call('/posts')).status, 401);

  // Text only, image only, both, neither.
  const textOnly = await call('/posts', { method: 'POST', token: a, form: postForm('hello') });
  const imageOnly = await call('/posts', { method: 'POST', token: a, form: postForm('', PNG) });
  const both = await call('/posts', { method: 'POST', token: b, form: postForm('both', PNG) });
  assert.deepEqual([textOnly.status, imageOnly.status, both.status], [201, 201, 201]);
  assert.equal((await call('/posts', { method: 'POST', token: a, form: postForm() })).status, 400);
  const fake = await call('/posts', {
    method: 'POST',
    token: a,
    form: postForm('', Buffer.from('<svg></svg>')),
  });
  assert.equal(fake.status, 400);

  const image = await call(`/posts/${imageOnly.body.post.id}/image`);
  assert.equal(image.status, 200);
  assert.equal(image.response.headers.get('content-type'), 'image/png');

  // Liking twice counts once.
  const id = textOnly.body.post.id;
  await call(`/posts/${id}/like`, { method: 'PUT', token: b });
  const liked = await call(`/posts/${id}/like`, { method: 'PUT', token: b });
  assert.equal(liked.body.post.likeCount, 1);
  assert.deepEqual(liked.body.post.likedBy, ['bob']);

  const comment = await call(`/posts/${id}/comments`, {
    method: 'POST',
    token: b,
    json: { text: ' nice ' },
  });
  assert.equal(comment.body.commentCount, 1);
  const comments = await call(`/posts/${id}/comments`, { token: a });
  assert.deepEqual(
    comments.body.comments.map((c) => [c.username, c.text]),
    [['bob', 'nice']],
  );

  // Latest-first pagination.
  const first = await call('/posts?limit=2', { token: a });
  assert.equal(first.body.posts.length, 2);
  const second = await call(`/posts?limit=2&cursor=${first.body.nextCursor}`, { token: a });
  assert.deepEqual(
    second.body.posts.map((p) => p.id),
    [id],
  );
  assert.equal(second.body.nextCursor, null);

  const popular = await call('/posts?sort=liked', { token: a });
  assert.equal(popular.body.posts[0].id, id);
  const mine = await call('/posts?mine=true', { token: b });
  assert.equal(mine.body.posts.length, 1);

  const unliked = await call(`/posts/${id}/like`, { method: 'DELETE', token: b });
  assert.equal(unliked.body.post.likeCount, 0);
  assert.equal((await call('/posts/not-an-id/like', { method: 'PUT', token: a })).status, 404);
});
