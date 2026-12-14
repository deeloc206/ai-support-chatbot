// UI for this demo page.
{
const $ = s => document.querySelector(s), esc = E.esc;
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
// Static demo: replies come from the built-in rules + retrieval engine (engine.js). In production the same flow runs in n8n with Claude.
let sample = null, live = false; const ask = async () => null;
/* ================= 2. Knowledge-base support bot ================= */
const kbIn = $('#k-kb'); kbIn.value = KB_DEFAULT;
const K = { tickets: [], pending: null };
const kMsgs = $('#k-msgs');
const kb = (who, html) => { const d = document.createElement('div'); d.className = 'kb ' + who; d.innerHTML = html; kMsgs.appendChild(d); kMsgs.scrollTop = kMsgs.scrollHeight; return d; };
const kPanel = (scored) => {
  if (scored) $('#k-hits').innerHTML = scored.slice(0, 4).map((s, i) => `<li class="${i === 0 && s.score >= 1.2 ? 'hit' : ''}"><span style="width:${Math.min(100, s.score * 12)}%"></span><b>${esc(s.title)}</b> ${s.score}</li>`).join('') || '<li class="mute">Nothing matched</li>';
  $('#k-tix').innerHTML = K.tickets.map(t => `<li><b>#${t.id}</b> ${esc(t.email)}: “${esc(t.q)}”</li>`).join('') || '<li class="mute">No tickets yet</li>';
};
const kAsk = async q => {
  q = q.trim(); if (!q) return;
  kb('me', esc(q));
  if (K.pending) { // waiting for an email address
    const m = q.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    if (m) { const id = 1040 + K.tickets.length; K.tickets.push({ id, email: m[0], q: K.pending }); K.pending = null; kb('bot', `Thanks! I've opened ticket #${id}. Our team will email you within one working day.`); kPanel(); return; }
    K.pending = null;
  }
  const local = E.kbAnswer(kbIn.value, q);
  let r = local, tag = '';
  if (live && sample) {
    const v = await ask(`You are the support assistant of an online bike shop. Answer ONLY from the help-center articles below, in the customer's language, in at most 3 sentences. If the articles do not contain the answer, set found to false. If the question is unrelated to the shop (coding, general knowledge, etc.), set off_topic to true. Never invent prices, dates or policies.
Articles:
${kbIn.value}
Customer question: ${JSON.stringify(q)}
Return only JSON: {"found": boolean, "off_topic": boolean, "answer": string, "source": "article title or empty"}`);
    if (v && typeof v.found === 'boolean') { r = { found: v.found, offTopic: !!v.off_topic, answer: String(v.answer || ''), source: String(v.source || '') }; tag = ' · Claude'; }
  }
  kPanel(local.scored);
  if (r.offTopic) return kb('bot', `I can only help with questions about Northwind Bikes: orders, shipping, returns, sizes and servicing.<small>Guardrail: out of scope${tag}</small>`);
  if (!r.found) { K.pending = q; return kb('bot', `I couldn't find that in our help center, and I don't want to guess. If you leave your email, I'll pass your question to the team.<small>No matching article · ticket offered${tag}</small>`); }
  kb('bot', `${esc(r.answer)}<small>Source: ${esc(r.source)}${tag}</small>`);
};
$('#k-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#k-in'); kAsk(i.value); i.value = ''; });
$('#k-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) kAsk(b.textContent); });
$('#k-restore').addEventListener('click', () => { kbIn.value = KB_DEFAULT; });
$('#k-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#k-code').textContent); $('#k-copy').textContent = 'Copied'; } catch (e) { $('#k-copy').textContent = 'Select and copy'; } });
kb('bot', 'Hi! I answer from the Northwind Bikes help center. Ask about shipping, returns, sizes, warranty or servicing.');
kPanel([]);

}