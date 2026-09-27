// Read-only reference server; exposes only the approved HTML and public artwork.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const name = url.pathname === '/' ? 'Extras/html/talk-to-jesus-mvp.html' : decodeURIComponent(url.pathname).slice(1);
  const file = path.resolve(root, name);
  if (!(name.startsWith('Assets/App/') || name === 'Extras/html/talk-to-jesus-mvp.html') || !file.startsWith(root + path.sep)) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (error, bytes) => { if (error) { res.writeHead(404); return res.end(); } res.setHeader('Content-Type', name.endsWith('.html') ? 'text/html' : 'image/png'); res.end(bytes); });
}).listen(8790, '127.0.0.1', () => console.log('Reference: http://127.0.0.1:8790/'));
