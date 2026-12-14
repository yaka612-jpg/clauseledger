/**
 * Pure normalization helpers for Atlassian ADF, Confluence storage HTML,
 * and deterministic input validation. Zero external egress.
 */

const MAX_TEXT_LEN = 40_000;
const MAX_ADF_DEPTH = 24;

export function adfToText(node, depth = 0) {
  if (!node || depth > MAX_ADF_DEPTH) return '';
  if (typeof node === 'string') return node.slice(0, MAX_TEXT_LEN);
  if (Array.isArray(node)) {
    return node.map((n) => adfToText(n, depth + 1)).filter(Boolean).join('\n').slice(0, MAX_TEXT_LEN);
  }
  if (typeof node === 'object') {
    if (node.type === 'text') return String(node.text || '').slice(0, MAX_TEXT_LEN);
    if (node.type === 'hardBreak') return '\n';
    if (node.type === 'inlineCard' && node.attrs?.url) return String(node.attrs.url);
    if (Array.isArray(node.content)) {
      const sep = ['paragraph', 'heading', 'listItem', 'bulletList', 'orderedList', 'tableRow'].includes(node.type)
        ? '\n'
        : ' ';
      return node.content.map((n) => adfToText(n, depth + 1)).filter(Boolean).join(sep).slice(0, MAX_TEXT_LEN);
    }
  }
  return '';
}

export function textToAdf(text) {
  const paragraphs = String(text || '')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return {
    type: 'doc',
    version: 1,
    content: paragraphs.map((block) => {
      const lines = block.split('\n');
      const content = [];
      lines.forEach((line, idx) => {
        if (idx > 0) content.push({ type: 'hardBreak' });
        content.push({ type: 'text', text: line });
      });
      return { type: 'paragraph', content };
    })
  };
}

export function stripHtml(html) {
  return String(html || '')
    .slice(0, MAX_TEXT_LEN)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|div|li|tr|h[1-6]|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function confluencePageIdFromUrl(url) {
  const s = String(url || '');
  const m = s.match(/\/wiki\/spaces\/[^/]+\/pages\/(\d+)/i) || s.match(/pageId=(\d+)/i);
  return m ? m[1] : null;
}

export function validateIssueKey(key) {
  const clean = String(key || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,15}-\d{1,7}$/.test(clean)) {
    throw new Error(`Invalid Jira issue key "${key}". Expected format like VEND-2.`);
  }
  return clean;
}

export function validateProjectKey(key) {
  const clean = String(key || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,15}$/.test(clean)) {
    throw new Error(`Invalid Jira project key "${key}". Expected format like VEND.`);
  }
  return clean;
}

export function extractConfluenceUrls(text) {
  const matches = String(text || '').slice(0, MAX_TEXT_LEN).match(/https?:\/\/[^\s)>\]]+\/wiki\/[^\s)>\]]+/gi) || [];
  return [...new Set(matches)];
}
