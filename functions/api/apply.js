const bodyLimit = 32768;
const fields = ['school', 'contact_name', 'email', 'festival_date', 'message'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const insert = 'INSERT INTO applications (id, school, contact_name, email, festival_date, message) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING RETURNING id';
const same = 'SELECT id FROM applications WHERE id = ? AND school = ? AND contact_name = ? AND email = ? AND festival_date = ? AND message = ?';

function reply(request, status, result) {
  const headers = {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'};
  if (status === 405) headers.Allow = 'POST';
  if (request.headers.get('Accept')?.includes('application/json')) return Response.json(result, {status, headers});
  // Only fixed messages and validated or server-generated UUIDs are included in HTML.
  const title = result.id ? 'お申し込みを受け付けました' : '申込内容をご確認ください';
  const message = result.id ? '受付番号は ' + result.id + ' です。運営からの返信をお待ちください。' : result.error;
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '｜文化祭案内室</title><link rel="stylesheet" href="/assets/site.css"><main class="wrap blog-main"><h1>' + title + '</h1><p class="lede">' + message + '</p><a class="text-link" href="' + (result.id ? '/' : '/apply/') + '">' + (result.id ? 'ホームへ戻る' : '申込フォームへ戻る') + ' →</a></main></html>', {status, headers});
}

async function parameters(request) {
  const reader = request.body?.getReader();
  if (!reader) return new URLSearchParams();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > bodyLimit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, {stream: true});
  }
  return new URLSearchParams(text + decoder.decode());
}

function validDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '2000-01-01' || value > '2100-12-31') return false;
  const time = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export async function onRequest({request, env}) {
  const fail = (status, error) => reply(request, status, {error});
  if (request.method !== 'POST') return fail(405, '申込フォームから送信してください。');
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return fail(403, 'このサイトの申込フォームから送信してください。');
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/x-www-form-urlencoded') return fail(415, '申込フォームから送信してください。');
  if (Number(request.headers.get('Content-Length')) > bodyLimit) return fail(413, '入力内容が長すぎます。');
  let data;
  try { data = await parameters(request); }
  catch { return fail(400, '入力内容を読み込めませんでした。'); }
  if (!data) return fail(413, '入力内容が長すぎます。');
  const values = fields.map(key => (data.get(key) || '').trim());
  const [school, name, email, date, message] = values;
  if (data.get('website')) return fail(400, '入力内容を確認してください。');
  if (!school || school.length > 120 || !name || name.length > 80) return fail(422, '学校・団体名と担当者名を入力してください。');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(422, '返信先メールアドレスをご確認ください。');
  if (!validDate(date) || message.length > 2000) return fail(422, '開催予定日または相談内容をご確認ください。');
  const id = data.get('request_id') || crypto.randomUUID();
  if (!uuid.test(id)) return fail(400, '受付番号を確認できませんでした。ページを再読み込みしてください。');
  try {
    const args = [id, ...values];
    const saved = await env.APPLICATIONS_DB.prepare(insert).bind(...args).first();
    if (saved) return reply(request, 201, {id});
    const existing = await env.APPLICATIONS_DB.prepare(same).bind(...args).first();
    if (existing) return reply(request, 200, {id});
    return fail(409, '申込内容が変更されています。ページを再読み込みしてください。');
  } catch {
    return fail(503, '現在、申込受付に接続できません。時間をおいてお試しください。');
  }
}
