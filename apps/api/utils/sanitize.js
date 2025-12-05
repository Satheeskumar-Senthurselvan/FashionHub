/**
 * Server-side HTML Sanitization Utility
 * Safely sanitizes HTML content to prevent XSS attacks while preserving safe formatting
 */

const sanitizeHtml = require('sanitize-html');

/**
 * Configuration for blog content sanitization
 * Allows safe HTML tags for rich text formatting while blocking scripts and dangerous content
 */
const sanitizeConfig = {
  allowedTags: [
    'p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'div', 'span', 'hr', 'sub', 'sup', 'strike', 'del'
  ],
  allowedAttributes: {
    'a': ['href', 'title', 'target', 'rel'],
    'img': ['src', 'alt', 'width', 'height'],
    'table': ['border', 'cellpadding', 'cellspacing'],
    'th': ['colspan', 'rowspan'],
    'td': ['colspan', 'rowspan'],
    'div': ['class'],
    'span': ['class']
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: {
    img: ['http', 'https', 'data'],
    a: ['http', 'https', 'mailto', 'tel']
  },
  // Transform function to add security attributes to links
  transformTags: {
    'a': function(tagName, attribs) {
      // Validate and sanitize href
      if (attribs.href) {
        try {
          // Check if it's a valid URL
          if (attribs.href.startsWith('http://') || attribs.href.startsWith('https://')) {
            const url = new URL(attribs.href);
            // Block javascript:, data:, and other dangerous protocols
            if (!['http:', 'https:'].includes(url.protocol)) {
              attribs.href = '#';
            } else {
              // Ensure external links have security attributes
              attribs.target = attribs.target || '_blank';
              const existingRel = attribs.rel ? attribs.rel.split(/\s+/) : [];
              const requiredAttrs = ['noopener', 'noreferrer', 'nofollow'];
              const newRelAttrs = [...new Set([...existingRel, ...requiredAttrs])].join(' ');
              attribs.rel = newRelAttrs;
            }
          } else if (attribs.href.startsWith('mailto:') || attribs.href.startsWith('tel:')) {
            // Allow mailto and tel links
            attribs.target = '_self';
          } else if (attribs.href.startsWith('/') || attribs.href.startsWith('#')) {
            // Allow relative links
            attribs.target = attribs.target || '_self';
          } else {
            // Invalid or dangerous link, remove href
            attribs.href = '#';
          }
        } catch (e) {
          // Invalid URL, replace with safe fallback
          attribs.href = '#';
        }
      }
      return {
        tagName: tagName,
        attribs: attribs
      };
    }
  }
};

/**
 * Convert markdown syntax to HTML
 * Handles common markdown patterns like **bold**, *italic*, etc.
 * Works with content that may already have HTML tags
 */
function markdownToHtml(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  let html = text;

  // Check if content already has HTML tags (like <h2>, <p>, etc.)
  const hasHtmlTags = /<[a-z][^>]*>/i.test(html);
  
  if (hasHtmlTags) {
    // Content has HTML tags, just convert markdown within text nodes
    // Convert **bold** to <strong>bold</strong>
    html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    // Convert *italic* to <em>italic</em> (but avoid conflicts with **)
    html = html.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
  } else {
    // No HTML tags, convert markdown and add HTML structure
    // Convert **bold** to <strong>bold</strong>
    html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    
    // Convert *italic* to <em>italic</em>
    html = html.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
    
    // Split by double newlines for paragraphs
    html = html.split(/\n\n+/).map(paragraph => {
      const trimmed = paragraph.trim();
      if (trimmed) {
        // Check if it looks like a heading (starts with #)
        if (trimmed.match(/^#+\s/)) {
          const level = trimmed.match(/^(#+)\s/)?.[1].length || 1;
          const text = trimmed.replace(/^#+\s/, '');
          return `<h${Math.min(level, 6)}>${text}</h${Math.min(level, 6)}>`;
        }
        return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
      }
      return '';
    }).filter(p => p).join('\n');
  }

  return html;
}

/**
 * Sanitize blog content HTML on the server side
 * @param {string|null|undefined} html - Raw HTML content to sanitize (may contain markdown)
 * @returns {string} Sanitized HTML safe for rendering
 */
function sanitizeBlogContent(html) {
  if (!html || typeof html !== 'string') {
    return '';
  }

  // First, convert markdown to HTML
  const markdownConverted = markdownToHtml(html);

  // Then sanitize the HTML
  const clean = sanitizeHtml(markdownConverted, sanitizeConfig);

  return clean;
}

/**
 * Sanitize plain text content (removes all HTML)
 * Useful for excerpts, titles, etc.
 * @param {string|null|undefined} text - Text that may contain HTML
 * @returns {string} Plain text without HTML
 */
function sanitizePlainText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // Remove all HTML tags and return plain text
  return sanitizeHtml(text, {
    allowedTags: [],
    allowedAttributes: {},
  });
}

module.exports = {
  sanitizeBlogContent,
  sanitizePlainText
};

