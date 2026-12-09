import os, sys, base64, json, mimetypes
src, out = sys.argv[1], sys.argv[2]
types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'}
files = {}
for root, _, fs in os.walk(src):
    for f in fs:
        p = os.path.join(root, f); rel = '/' + os.path.relpath(p, src).replace(os.sep, '/')
        if rel == '/_headers': continue
        ext = os.path.splitext(f)[1].lower()
        files[rel] = {'t': types.get(ext, 'application/octet-stream'), 'b': base64.b64encode(open(p,'rb').read()).decode()}
js = """const FILES = %s;
const BASE = { 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
const cache = new Map();
function bytes(f) { let b = cache.get(f); if (!b) { b = Uint8Array.from(atob(f.b), (c) => c.charCodeAt(0)); cache.set(f, b); } return b; }
export default {
  async fetch(req) {
    const url = new URL(req.url);
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    let f = FILES[path];
    if (!f) { if (/\\.[a-z0-9]+$/i.test(path)) return new Response('Not found', { status: 404, headers: BASE }); path = '/index.html'; f = FILES[path]; }
    const h = new Headers(BASE);
    h.set('Content-Type', f.t);
    h.set('Cache-Control', path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache, must-revalidate');
    if (req.method === 'HEAD') return new Response(null, { headers: h });
    return new Response(bytes(f), { headers: h });
  },
};
""" % json.dumps(files)
open(os.path.join(out, 'worker.js'), 'w').write(js)
print(len(files), 'files', os.path.getsize(os.path.join(out,'worker.js'))//1024, 'KB')
