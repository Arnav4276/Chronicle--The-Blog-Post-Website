import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateReadingTimeMinutes,
  isSafeCoverUrl,
  isSafeHttpUrl,
  validateCommentInput,
  validateContactInput,
  validatePostInput,
  validateQuasarQuestionInput,
} from './validation.js';

test('isSafeHttpUrl allows https/http and blocks javascript/data URIs', () => {
  assert.equal(isSafeHttpUrl('https://images.unsplash.com/photo-123'), true);
  assert.equal(isSafeHttpUrl('http://example.com/img.png'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('isSafeCoverUrl allows local generated asset paths and blocks traversal', () => {
  assert.equal(isSafeCoverUrl('/src/assets/images/cover_ai_network_1798467852356.jpg'), true);
  assert.equal(isSafeCoverUrl('/src/assets/images/../secret.txt'), false);
  assert.equal(isSafeCoverUrl('javascript:alert(1)'), false);
});

test('validatePostInput validates required fields and cover URL scheme', () => {
  const badUrl = validatePostInput({
    title: 'Hello',
    category: 'Tech',
    image_url: 'javascript:alert(1)',
    summary: 'Summary',
    content: 'Body text here.',
  });
  assert.equal(badUrl.ok, false);

  const valid = validatePostInput({
    title: '  Hello World  ',
    category: 'Technology',
    image_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995',
    summary: 'Short summary',
    content: 'Detailed article content goes here.',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.title, 'Hello World');
  }
});

test('validateCommentInput enforces author and non-empty text', () => {
  assert.equal(validateCommentInput({ author: '', text: 'Nice!' }).ok, false);
  assert.equal(validateCommentInput({ author: 'Alex', text: '   ' }).ok, false);
  assert.equal(validateCommentInput({ author: 'Alex', text: 'Great post!' }).ok, true);
});

test('estimateReadingTimeMinutes computes at least 1 minute', () => {
  assert.equal(estimateReadingTimeMinutes('short text'), 1);
  assert.equal(estimateReadingTimeMinutes(Array(450).fill('word').join(' ')), 3);
});

test('validateQuasarQuestionInput validates question text and sanitizes session/path metadata', () => {
  assert.equal(validateQuasarQuestionInput({ question: ' ' }).ok, false);
  assert.equal(validateQuasarQuestionInput({ question: 'a' }).ok, false);

  const valid = validateQuasarQuestionInput({
    question: '  How does Quasar publish approval work?  ',
    sessionId: 'chronicle-help-123456',
    pagePath: '/create',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.question, 'How does Quasar publish approval work?');
    assert.equal(valid.data.sessionId, 'chronicle-help-123456');
    assert.equal(valid.data.pagePath, '/create');
  }

  const unsafeMeta = validateQuasarQuestionInput({
    question: 'Valid question here',
    sessionId: '../../bad session!',
    pagePath: 'javascript:alert(1)',
  });
  assert.equal(unsafeMeta.ok, true);
  if (unsafeMeta.ok) {
    assert.equal(unsafeMeta.data.sessionId, undefined);
    assert.equal(unsafeMeta.data.pagePath, undefined);
  }
});

test('validateContactInput validates email and rejects header-injection newlines', () => {
  assert.equal(
    validateContactInput({
      first_name: 'John',
      last_name: 'Doe',
      email: 'bad-email',
      subject: 'General Inquiry',
      message: 'Hello there!',
    }).ok,
    false
  );

  assert.equal(
    validateContactInput({
      first_name: 'John\r\nBcc: evil@attacker.com',
      last_name: 'Doe',
      email: 'john@example.com',
      subject: 'General Inquiry',
      message: 'Hello there!',
    }).ok,
    false
  );

  const valid = validateContactInput({
    first_name: '  Jane  ',
    last_name: '  Doe ',
    email: 'jane@example.com',
    subject: 'Feedback',
    message: 'Really enjoyed the new Science section.',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.first_name, 'Jane');
    assert.equal(valid.data.last_name, 'Doe');
  }
});
