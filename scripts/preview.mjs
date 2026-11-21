import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Readable} from 'node:stream';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/apply.js';

const root = fileURLToPath(new URL('../dist', import.meta.url));
await readFile(resolve(root, 'index.html'));
const db = new DatabaseSync(':memory:');
db.exec(await readFile(new URL('../schema.sql', import.meta.url), 'utf8'));
const binding = {prepare: sql => ({bind: (...args) => ({first: () => db.prepare(sql).get(...args)})})};
const mime = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml'};
const port = Number(process.env.PORT || 4174);
const origin = 'http://127.0.0.1:' + port;

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (url.pathname === '/api/apply') {
      const init = {method: req.method, headers: req.headers};
      if (!['GET','HEAD'].includes(req.method)) Object.assign(init, {body: Readable.toWeb(req), duplex: 'half'});
      const response = await onRequest({request: new Request(url, init), env: {APPLICATIONS_DB: binding}});
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
      return;
    }
    const pathname = decodeURIComponent(url.pathname);
    let file = resolve(root, '.' + pathname, pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + sep)) {res.writeHead(404).end(); return;}
    let data;
    try {data = await readFile(file);}
    catch {file = resolve(root, '404.html'); data = await readFile(file); res.statusCode = 404;}
    res.setHeader('content-type', mime[extname(file)] || 'application/octet-stream');
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, '127.0.0.1', () => console.log('Local preview: ' + origin + '  (applications stay in memory)'));
