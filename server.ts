import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addPostComment,
  createPost,
  getAllPosts,
  getDistinctCategories,
  getPostById,
  getPostsByCategory,
  searchPosts,
  togglePostLike,
} from './data/posts.js';
import { askQuasarHelp, getQuasarPublicUrl, reviewDraftWithQuasar } from './lib/quasar.js';
import { isMailConfigured, MailConfigurationError, sendContactEmail } from './lib/mailer.js';
import {
  validateCommentInput,
  validateContactInput,
  validatePostInput,
  validateQuasarQuestionInput,
} from './lib/validation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const viewsDir = fs.existsSync(path.join(__dirname, 'views'))
  ? path.join(__dirname, 'views')
  : path.join(process.cwd(), 'views');

const imagesDir = fs.existsSync(path.join(__dirname, 'src', 'assets', 'images'))
  ? path.join(__dirname, 'src', 'assets', 'images')
  : path.join(process.cwd(), 'src', 'assets', 'images');

const app = express();

app.set('view engine', 'ejs');
app.set('views', viewsDir);

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '256kb' }));
app.use('/src/assets/images', express.static(imagesDir));

app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.quasarLiveUrl = getQuasarPublicUrl();
  next();
});

app.get('/', (req, res) => {
  const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const categories = getDistinctCategories();
  const allPosts = getAllPosts('newest');

  const savedCatalog = allPosts.map((p) => ({
    id: String(p.id),
    title: p.title,
    category: p.category,
    reading_minutes: p.reading_minutes,
  }));

  if (searchQuery) {
    const posts = searchPosts(searchQuery);
    res.render('index', {
      featured: null,
      posts,
      archivePosts: allPosts.slice(0, 6),
      totalPostsCount: allPosts.length,
      savedCatalog,
      categories,
      search_query: searchQuery,
    });
    return;
  }

  const featured = allPosts[0] ?? null;
  const posts = allPosts.slice(1, 5);
  const archivePosts = allPosts.slice(5, 11);
  res.render('index', {
    featured,
    posts,
    archivePosts,
    totalPostsCount: allPosts.length,
    savedCatalog,
    categories,
    search_query: '',
  });
});

app.get('/blog', (req, res) => {
  const categoryFilter = typeof req.query.category === 'string' ? req.query.category : '';
  const sort = req.query.sort === 'popular' ? 'popular' : 'newest';
  const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const categories = getDistinctCategories();

  let posts = categoryFilter
    ? getPostsByCategory(categoryFilter, sort)
    : getAllPosts(sort);

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  res.render('blog', {
    posts,
    categories,
    current_category: categoryFilter || null,
    current_sort: sort,
    search_query: searchQuery,
  });
});

app.get('/post/:post_id', (req, res) => {
  const postId = Number.parseInt(req.params.post_id, 10);
  const post = Number.isNaN(postId) ? undefined : getPostById(postId);

  if (!post) {
    res.status(404).redirect('/blog');
    return;
  }

  res.render('post', { post });
});

app.get('/create', (_req, res) => {
  res.render('create', {
    categories: getDistinctCategories().map((c) => c.category),
  });
});

// Fallback non-JS POST /create also enforces Quasar AI review
app.post('/create', async (req, res) => {
  const validated = validatePostInput(req.body);
  if (!validated.ok) {
    res.status(400).render('create', {
      categories: getDistinctCategories().map((c) => c.category),
      error: validated.error,
      draft: req.body,
    });
    return;
  }

  try {
    const review = await reviewDraftWithQuasar(validated.data);
    if (review.ready_to_publish) {
      const created = createPost({
        ...validated.data,
        quasar_score: review.overall_score,
        quasar_summary: review.summary,
      });
      res.redirect(`/post/${created.id}`);
      return;
    }

    res.status(200).render('create', {
      categories: getDistinctCategories().map((c) => c.category),
      review,
      draft: validated.data,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Quasar AI review service.';
    res.status(502).render('create', {
      categories: getDistinctCategories().map((c) => c.category),
      error: message,
      draft: validated.data,
    });
  }
});

app.post('/api/posts/review-and-publish', async (req, res) => {
  const validated = validatePostInput(req.body);
  if (!validated.ok) {
    res.status(400).json({ published: false, error: validated.error });
    return;
  }

  try {
    const review = await reviewDraftWithQuasar(validated.data);

    if (review.ready_to_publish) {
      const created = createPost({
        ...validated.data,
        quasar_score: review.overall_score,
        quasar_summary: review.summary,
      });
      res.status(201).json({
        published: true,
        postId: created.id,
        review,
      });
      return;
    }

    res.status(200).json({
      published: false,
      review,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to complete Quasar AI review right now.';
    res.status(502).json({
      published: false,
      error: `Quasar AI review could not complete: ${message}`,
    });
  }
});

app.post('/api/quasar/ask', async (req, res) => {
  const validated = validateQuasarQuestionInput(req.body ?? {});
  if (!validated.ok) {
    res.status(400).json({ error: validated.error });
    return;
  }

  try {
    const result = await askQuasarHelp(validated.data.question, {
      sessionId: validated.data.sessionId,
      pagePath: validated.data.pagePath,
    });
    res.json({
      reply: result.reply,
      sessionId: result.sessionId,
      liveUrl: getQuasarPublicUrl(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Quasar AI right now.';
    res.status(502).json({
      error: `Quasar AI could not reply right now: ${message}`,
    });
  }
});

app.post('/api/posts/:post_id/like', (req, res) => {
  const postId = Number.parseInt(req.params.post_id, 10);
  if (Number.isNaN(postId)) {
    res.status(400).json({ error: 'Invalid post ID.' });
    return;
  }

  const delta: 1 | -1 = req.body?.delta === -1 ? -1 : 1;
  const likes = togglePostLike(postId, delta);
  if (likes === null) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  res.json({ likes });
});

app.post('/api/posts/:post_id/comments', (req, res) => {
  const postId = Number.parseInt(req.params.post_id, 10);
  if (Number.isNaN(postId)) {
    res.status(400).json({ error: 'Invalid post ID.' });
    return;
  }

  const post = getPostById(postId);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  const validated = validateCommentInput(req.body);
  if (!validated.ok) {
    res.status(400).json({ error: validated.error });
    return;
  }

  const comment = addPostComment(postId, validated.data);
  if (!comment) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  res.status(201).json({
    comment,
    totalComments: post.comments.length,
  });
});

app.get('/about', (_req, res) => {
  res.render('about');
});

app.get('/contact', (_req, res) => {
  res.render('contact', {
    success: false,
    error: null,
    mailConfigured: isMailConfigured(),
    draft: {},
    deliveryInfo: null,
  });
});

app.post('/contact', async (req, res) => {
  const mailConfigured = isMailConfigured();
  const validated = validateContactInput(req.body ?? {});
  if (!validated.ok) {
    res.status(400).render('contact', {
      success: false,
      error: validated.error,
      mailConfigured,
      draft: req.body ?? {},
      deliveryInfo: null,
    });
    return;
  }

  try {
    const result = await sendContactEmail(validated.data);
    res.render('contact', {
      success: true,
      error: null,
      mailConfigured,
      draft: {},
      deliveryInfo: {
        messageId: result.messageId,
        provider: result.provider,
        senderEmail: validated.data.email,
      },
    });
  } catch (err) {
    const isConfigErr = err instanceof MailConfigurationError;
    const message = isConfigErr
      ? err.message
      : err instanceof Error
        ? `Delivery failed: ${err.message}`
        : 'Unable to send your message right now.';

    res.status(isConfigErr ? 503 : 502).render('contact', {
      success: false,
      error: message,
      mailConfigured,
      draft: validated.data,
      deliveryInfo: null,
    });
  }
});

app.post('/api/contact', async (req, res) => {
  const validated = validateContactInput(req.body ?? {});
  if (!validated.ok) {
    res.status(400).json({ ok: false, error: validated.error });
    return;
  }

  try {
    const result = await sendContactEmail(validated.data);
    res.status(200).json({
      ok: true,
      messageId: result.messageId,
      provider: result.provider,
      senderEmail: validated.data.email,
    });
  } catch (err) {
    const isConfigErr = err instanceof MailConfigurationError;
    const message = isConfigErr
      ? err.message
      : err instanceof Error
        ? `Delivery failed: ${err.message}`
        : 'Unable to deliver your message right now.';

    res.status(isConfigErr ? 503 : 502).json({
      ok: false,
      needsConfiguration: isConfigErr,
      error: message,
    });
  }
});

if (process.env.VERCEL !== '1') {
  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chronicle server listening on http://0.0.0.0:${PORT}`);
  });
}

export default app;
