const form = document.getElementById('apply-form');
const feedback = document.getElementById('feedback');
const fields = document.getElementById('fields');
let previousPayload;
let receiptKey;

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (fields.disabled) return;
  const data = new URLSearchParams(new FormData(form));
  const serialized = data.toString();
  if (serialized !== previousPayload) {
    previousPayload = serialized;
    receiptKey = globalThis.crypto?.randomUUID?.();
  }
  if (receiptKey) data.set('request_id', receiptKey);
  fields.disabled = true;
  feedback.className = '';
  feedback.hidden = false;
  feedback.textContent = '送信しています…';
  let complete = false;
  try {
    const response = await fetch(form.action, {
      method: 'POST', headers: {Accept: 'application/json'}, body: data
    });
    const result = await response.json();
    if (!response.ok || !result.id) throw new Error(result.error || '受付を確認できませんでした。');
    complete = true;
    fields.hidden = true;
    feedback.textContent = 'お申し込みを受け付けました。受付番号は ' + result.id + ' です。運営からの返信をお待ちください。';
  } catch (error) {
    feedback.className = 'error';
    feedback.textContent = (error instanceof Error && /[ぁ-んァ-ヶ一-龯]/.test(error.message) ? error.message : '受付結果を確認できませんでした。') + ' 入力内容を確認して、もう一度送信してください。';
  } finally {
    fields.disabled = complete;
    feedback.focus();
  }
});
