/**
 * Client-side HTML Sanitization Utility
 * Safely sanitizes HTML content to prevent XSS attacks while preserving safe formatting
 */

import DOMPurify from 'dompurify';

/**
 * Configuration for blog content sanitization
 * Allows safe HTML tags for rich text formatting while blocking scripts and dangerous content
 */
const sanitizeConfig: Parameters<typeof DOMPurify.sanitize>[1] = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'div', 'span', 'hr', 'sub', 'sup', 'strike', 'del'
  ],
  ALLOWED_ATTR: [
    'href', 'title', 'target', 'rel',
    'src', 'alt', 'width', 'height',
    'class', 'border', 'cellpadding', 'cellspacing',
    'colspan', 'rowspan'
  ],
  ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|data):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  ALLOW_DATA_ATTR: false,
  // Add rel="noopener noreferrer" to external links automatically
  ADD_ATTR: ['target'],
};

/**
 * Decode HTML entities
 * Converts &lt; to <, &gt; to >, &amp; to &, etc.
 * Handles both single and double encoding
 */
function decodeHtmlEntities(html: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = html;
  let decoded = textarea.value;
  
  // If still encoded after first decode, try again (handles double encoding)
  if (decoded.includes('&lt;') || decoded.includes('&gt;') || decoded.includes('&amp;')) {
    textarea.innerHTML = decoded;
    decoded = textarea.value;
  }
  
  return decoded;
}

/**
 * Sanitize blog content HTML on the client side
 * @param html - Raw HTML content to sanitize
 * @returns Sanitized HTML safe for rendering
 */
export function sanitizeBlogContent(html: string | null | undefined): string {
  if (!html || typeof html !== 'string') {
    return '';
  }

  // Ensure we're in a browser environment
  if (typeof window === 'undefined') {
    // Server-side: return empty or use a server-side sanitizer
    return '';
  }

  // First, decode HTML entities if the content appears to be encoded
  // This handles cases where content might be double-encoded or escaped
  let decodedHtml = html;
  
  // Check if content is HTML-encoded (contains entity codes)
  // This is the most common case - content that's been escaped
  const hasEncodedEntities = html.includes('&lt;') || html.includes('&gt;') || html.includes('&amp;');
  
  // If content has encoded entities, decode them
  if (hasEncodedEntities) {
    decodedHtml = decodeHtmlEntities(html);
  }
  // Otherwise, assume it's already valid HTML and use it as-is
  // (React Quill saves content as HTML, and server sanitization should preserve it)

  // Sanitize the HTML
  const clean = DOMPurify.sanitize(decodedHtml, sanitizeConfig);

  // Post-process to ensure external links have security attributes
  // DOMPurify should handle this, but we add extra safety
  // Also add nofollow to prevent search engines from following potentially untrusted links
  return clean.replace(
    /<a\s+([^>]*href=["'](https?:\/\/[^"']+)["'][^>]*)>/gi,
    (match, attrs, href) => {
      // Validate URL to prevent malicious redirects
      try {
        const url = new URL(href);
        // Block javascript:, data:, and other dangerous protocols
        if (!['http:', 'https:'].includes(url.protocol)) {
          return match.replace(href, '#');
        }
      } catch (e) {
        // Invalid URL, replace with safe fallback
        return match.replace(href, '#');
      }
      
      // Check if rel already contains security attributes
      const relMatch = attrs.match(/rel=["']([^"']*)["']/);
      const existingRel = relMatch ? relMatch[1] : '';
      
      // Always add noopener, noreferrer, and nofollow for external links
      const requiredAttrs = ['noopener', 'noreferrer', 'nofollow'];
      const existingAttrs = existingRel ? existingRel.split(/\s+/) : [];
      const newRelAttrs = Array.from(new Set([...existingAttrs, ...requiredAttrs])).join(' ');
      
      if (relMatch) {
        return match.replace(/rel=["'][^"']*["']/, `rel="${newRelAttrs}"`);
      } else {
        return match.replace('>', ` rel="${newRelAttrs}">`);
      }
    }
  );
}

/**
 * Sanitize plain text content (removes all HTML)
 * Useful for excerpts, titles, etc.
 * @param text - Text that may contain HTML
 * @returns Plain text without HTML
 */
export function sanitizePlainText(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  if (typeof window === 'undefined') {
    return '';
  }

  return DOMPurify.sanitize(text, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
}

