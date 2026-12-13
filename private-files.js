// Photos stay private. Store a stable path; download with the signed-in user's session.
(function () {
  'use strict';
  const PREFIX = 'storage://app-files/';
  const active = new Set();
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function objectPath(value, baseUrl) {
    if (typeof value !== 'string') return null;
    let p;
    if (value.startsWith(PREFIX)) p = value.slice(PREFIX.length);
    else {
      try {
        const url = new URL(value), base = new URL(baseUrl);
        const prefix = '/storage/v1/object/public/app-files/';
        if (url.origin !== base.origin || !url.pathname.startsWith(prefix)) return null;
        p = decodeURIComponent(url.pathname.slice(prefix.length));
      } catch { return null; }
    }
    return /^[0-9a-f-]{36}\/[a-zA-Z0-9._-]+$/.test(p) && !p.includes('..') ? p : null;
  }
  function attributes(value, baseUrl) {
    const p = objectPath(value, baseUrl);
    return p ? `data-private-photo="${escape(p)}"` : `src="${escape(value)}"`;
  }
  function release() {
    for (const url of active) URL.revokeObjectURL(url);
    active.clear();
  }
  async function hydrate(root, client) {
    if (!client) return;
    await Promise.all(Array.from(root.querySelectorAll('img[data-private-photo]')).map(async img => {
      const p = img.getAttribute('data-private-photo');
      if (!objectPath(PREFIX + p)) return;
      try {
        const { data, error } = await client.storage.from('app-files').download(p);
        if (error || !data || !img.isConnected) return;
        const url = URL.createObjectURL(data);
        active.add(url);
        img.src = url;
      } catch { /* Access failures never fall back to a public URL. */ }
    }));
  }
  window.PRIVATE_FILES = { objectPath, attributes, release, hydrate, prefix: PREFIX };
})();
