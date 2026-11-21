import {test, afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/apply.js';

const defaults = {school:'学校見本', contact_name:'テスト係', email:'festival@example.org'};
const url = 'https://guide.example.org/api/apply';
let db;
afterEach(() => db?.close());
function setup() {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const binding = {prepare: sql => ({bind: (...args) => ({first: () => db.prepare(sql).get(...args)})})};
  return {APPLICATIONS_DB: binding};
}
function send(env, values = {}, headers = {}, method = 'POST') {
  const init = {method, headers: {Accept:'application/json', ...headers}};
  if (method === 'POST') init.body = new URLSearchParams({...defaults, ...values});
  return onRequest({request: new Request(url, init), env});
}

test('saves a valid application once and returns the same receipt after a retry', async () => {
  const env = setup();
  const values = {request_id:crypto.randomUUID(), festival_date:'2028-02-29', message:"実行委員's <企画>について"};
  const response = await send(env, values);
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), {id:values.request_id});
  assert.equal((await send(env, values)).status, 200);
  assert.equal((await send(env, {...values, school:'別の学校'})).status, 409);
  const records = db.prepare('SELECT * FROM applications').all();
  assert.equal(records.length, 1);
  assert.equal(records[0].message, values.message);
  assert.equal(records[0].school, defaults.school);
});
test('returns an accessible receipt for a native HTML form without echoing personal details', async () => {
  const env = setup();
  const response = await send(env, {}, {Accept:'text/html'});
  const html = await response.text();
  assert.equal(response.status, 201);
  assert.match(html, /お申し込みを受け付けました/);
  assert.doesNotMatch(html, /festival@example.org/);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});
test('blocks invalid submissions without database records', async () => {
  const env = setup();
  for (const values of [{school:'  '},{contact_name:''},{email:'invalid'},{festival_date:'2026-02-31'},{message:'x'.repeat(2001)}]) {
    assert.equal((await send(env, values)).status, 422);
  }
  assert.equal((await send(env, {request_id:'<script>'})).status, 400);
  assert.equal((await send(env, {website:'robot'})).status, 400);
  assert.equal((await send(env, {message:'x'.repeat(33000)})).status, 413);
  assert.equal((await send(env, {}, {Origin:'https://other.example'})).status, 403);
  assert.equal((await send(env, {}, {'Content-Type':'application/json'})).status, 415);
  assert.equal((await send(env, {}, {}, 'GET')).status, 405);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM applications').get().n, 0);
});
test('database outage never yields a receipt', async () => {
  const env = setup();
  db.exec('DROP TABLE applications');
  for (const unavailable of [env, {}]) {
    const response = await send(unavailable);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).id, undefined);
  }
});
