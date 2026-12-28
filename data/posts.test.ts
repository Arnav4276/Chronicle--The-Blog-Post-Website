import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPostsRepository, resolveStoreFilePath } from './posts.js';

test('createPostsRepository seeds posts and persists new posts, likes, and comments across reloads', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chronicle-posts-'));
  const storePath = path.join(tmpDir, 'posts.store.json');

  try {
    const repo1 = createPostsRepository(storePath);
    const initialCount = repo1.getAllPosts().length;
    assert.equal(initialCount, 16);
    assert.equal(fs.existsSync(storePath), true);

    const created = repo1.createPost({
      title: 'Persistent Essay From Anonymous Contributor',
      category: 'Technology',
      image_url: '/src/assets/images/cover_ai_network_1798467852356.jpg',
      summary: 'A test essay verifying durable storage across server restarts.',
      content: 'Paragraph one with enough words to represent a solid essay.\n\nParagraph two explaining durability.',
      quasar_score: 9,
      quasar_summary: 'Clear and complete.',
    });
    assert.equal(created.id, 17);

    const updatedLikes = repo1.togglePostLike(created.id, 1);
    assert.equal(updatedLikes, 1);

    const comment = repo1.addPostComment(created.id, {
      author: 'Anonymous Reader',
      text: 'Glad this stays saved permanently!',
    });
    assert.ok(comment);

    // Simulate a server restart by creating a new repository instance from the same file
    const repo2 = createPostsRepository(storePath);
    assert.equal(repo2.getAllPosts().length, 17);

    const reloaded = repo2.getPostById(created.id);
    assert.ok(reloaded);
    assert.equal(reloaded.title, 'Persistent Essay From Anonymous Contributor');
    assert.equal(reloaded.likes, 1);
    assert.equal(reloaded.comments.length, 1);
    assert.equal(reloaded.comments[0].text, 'Glad this stays saved permanently!');

    // Ensure next generated ID continues cleanly without collision
    const createdAfterRestart = repo2.createPost({
      title: 'Second Persistent Post',
      category: 'Science',
      image_url: '/src/assets/images/cover_quantum_optics_1798468971365.jpg',
      summary: 'Checking ID continuity after restart.',
      content: 'Full content for second persistent essay.',
    });
    assert.equal(createdAfterRestart.id, 18);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('resolveStoreFilePath uses tmpdir on Vercel and repository gracefully falls back to memory when disk is unwritable', () => {
  const vercelPath = resolveStoreFilePath({ VERCEL: '1' });
  assert.ok(vercelPath.startsWith(os.tmpdir()));

  // Pass an impossible path (file as parent directory) to simulate read-only/unwritable storage
  const tmpFile = path.join(os.tmpdir(), `chronicle-readonly-test-${Date.now()}`);
  fs.writeFileSync(tmpFile, 'not-a-dir');
  try {
    const unwritablePath = path.join(tmpFile, 'nested', 'posts.store.json');
    const repo = createPostsRepository(unwritablePath);
    assert.equal(repo.getAllPosts().length, 16);

    const created = repo.createPost({
      title: 'In-Memory Fallback Post',
      category: 'Culture',
      image_url: '/src/assets/images/cover_analog_revival_1798468971637.jpg',
      summary: 'Ensures writes never crash in read-only environments.',
      content: 'Body content stored cleanly in memory when disk is read-only.',
    });
    assert.equal(repo.getAllPosts().length, 17);
    assert.equal(repo.getPostById(created.id)?.title, 'In-Memory Fallback Post');
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
});
