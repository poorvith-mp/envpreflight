'use client';

import { useEffect } from 'react';
import { publishedText } from '../site-text';

// The Worker already writes published page:<path>:title / :description into the HTML, but Next.js renders its
// own <title> again from the page data after hydration. This keeps the published values in place.
export function SiteHead() {
  useEffect(() => {
    const path = window.location.pathname;
    const title = publishedText(`page:${path}:title`);
    const description = publishedText(`page:${path}:description`);
    if (!title && !description) return;
    const apply = () => {
      if (title && document.title !== title) document.title = title;
      const meta = document.querySelector('meta[name="description"]');
      if (description && meta && meta.getAttribute('content') !== description) meta.setAttribute('content', description);
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true, attributes: true });
    return () => observer.disconnect();
  }, []);
  return null;
}
