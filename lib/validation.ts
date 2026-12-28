export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeCoverUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/') && !trimmed.includes('..') && /^\/src\/assets\/images\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function validatePostInput(input: {
  title?: unknown;
  category?: unknown;
  image_url?: unknown;
  summary?: unknown;
  content?: unknown;
}):
  | {
      ok: true;
      data: {
        title: string;
        category: string;
        image_url: string;
        summary: string;
        content: string;
      };
    }
  | { ok: false; error: string } {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const image_url = typeof input.image_url === 'string' ? input.image_url.trim() : '';
  const summary = typeof input.summary === 'string' ? input.summary.trim() : '';
  const content = typeof input.content === 'string' ? input.content.trim() : '';

  if (!title) {
    return { ok: false, error: 'Please enter a post title.' };
  }
  if (title.length > 200) {
    return { ok: false, error: 'Title must be 200 characters or fewer.' };
  }
  if (!category) {
    return { ok: false, error: 'Please enter a category.' };
  }
  if (category.length > 60) {
    return { ok: false, error: 'Category must be 60 characters or fewer.' };
  }
  if (!image_url || !isSafeCoverUrl(image_url)) {
    return { ok: false, error: 'Please select a cover image or provide a valid http:// or https:// image URL.' };
  }
  if (!summary) {
    return { ok: false, error: 'Please enter a brief summary.' };
  }
  if (summary.length > 500) {
    return { ok: false, error: 'Summary must be 500 characters or fewer.' };
  }
  if (!content) {
    return { ok: false, error: 'Please write the article content before publishing.' };
  }
  if (content.length > 50000) {
    return { ok: false, error: 'Article content exceeds the 50,000 character limit.' };
  }

  return {
    ok: true,
    data: { title, category, image_url, summary, content },
  };
}

export function validateCommentInput(input: {
  author?: unknown;
  text?: unknown;
}): { ok: true; data: { author: string; text: string } } | { ok: false; error: string } {
  const author = typeof input.author === 'string' ? input.author.trim() : '';
  const text = typeof input.text === 'string' ? input.text.trim() : '';

  if (!author) {
    return { ok: false, error: 'Please enter your name.' };
  }
  if (author.length > 80) {
    return { ok: false, error: 'Name must be 80 characters or fewer.' };
  }
  if (!text) {
    return { ok: false, error: 'Please write a comment before submitting.' };
  }
  if (text.length > 2000) {
    return { ok: false, error: 'Comment must be 2,000 characters or fewer.' };
  }

  return { ok: true, data: { author, text } };
}

export function validateQuasarQuestionInput(input: {
  question?: unknown;
  sessionId?: unknown;
  pagePath?: unknown;
}):
  | { ok: true; data: { question: string; sessionId?: string; pagePath?: string } }
  | { ok: false; error: string } {
  const question = typeof input.question === 'string' ? input.question.trim() : '';
  if (question.length < 2) {
    return { ok: false, error: 'Please enter a question (at least 2 characters).' };
  }
  if (question.length > 1000) {
    return { ok: false, error: 'Question must be 1,000 characters or fewer.' };
  }

  let sessionId: string | undefined;
  if (typeof input.sessionId === 'string') {
    const trimmedSession = input.sessionId.trim();
    if (/^[a-zA-Z0-9_-]{6,80}$/.test(trimmedSession)) {
      sessionId = trimmedSession;
    }
  }

  let pagePath: string | undefined;
  if (typeof input.pagePath === 'string') {
    const trimmedPath = input.pagePath.trim();
    if (trimmedPath.startsWith('/') && trimmedPath.length <= 120) {
      pagePath = trimmedPath;
    }
  }

  return { ok: true, data: { question, sessionId, pagePath } };
}

export interface ValidatedContactPayload {
  first_name: string;
  last_name: string;
  email: string;
  subject: string;
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEADER_CONTROL_CHARS = /[\r\n\0]/;

export function validateContactInput(input: {
  first_name?: unknown;
  last_name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
}): { ok: true; data: ValidatedContactPayload } | { ok: false; error: string } {
  const first_name = typeof input.first_name === 'string' ? input.first_name.trim() : '';
  const last_name = typeof input.last_name === 'string' ? input.last_name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const subject = typeof input.subject === 'string' ? input.subject.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';

  if (!first_name || first_name.length > 80 || HEADER_CONTROL_CHARS.test(first_name)) {
    return { ok: false, error: 'Please enter a valid first name (up to 80 characters).' };
  }
  if (!last_name || last_name.length > 80 || HEADER_CONTROL_CHARS.test(last_name)) {
    return { ok: false, error: 'Please enter a valid last name (up to 80 characters).' };
  }
  if (!email || email.length > 160 || HEADER_CONTROL_CHARS.test(email) || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!subject || subject.length > 120 || HEADER_CONTROL_CHARS.test(subject)) {
    return { ok: false, error: 'Please select or enter a valid subject.' };
  }
  if (message.length < 5) {
    return { ok: false, error: 'Please enter a message (at least 5 characters).' };
  }
  if (message.length > 5000) {
    return { ok: false, error: 'Message must be 5,000 characters or fewer.' };
  }

  return {
    ok: true,
    data: { first_name, last_name, email, subject, message },
  };
}
