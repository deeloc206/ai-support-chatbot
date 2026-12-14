/* Minimal support chat widget. Usage:
   <script src="/support-widget.js" data-endpoint="https://your-n8n.example/webhook/support"></script>
   Talks to the n8n "Website support bot" workflow. No dependencies. */
(function () {
  var s = document.currentScript, ep = s.getAttribute('data-endpoint'), title = s.getAttribute('data-title') || 'Help assistant';
  var css = '.swg-btn{position:fixed;right:20px;bottom:20px;width:56px;height:56px;border-radius:50%;border:0;background:#111;color:#fff;font-size:24px;cursor:pointer;z-index:99999}' +
    '.swg-box{position:fixed;right:20px;bottom:88px;width:min(360px,calc(100vw - 40px));height:460px;background:#fff;color:#111;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.2);display:none;flex-direction:column;font:15px/1.45 system-ui,sans-serif;z-index:99999}' +
    '.swg-box.open{display:flex}.swg-h{padding:12px 14px;font-weight:600;border-bottom:1px solid #eee}.swg-m{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.swg-m div{max-width:85%;padding:8px 11px;border-radius:12px;white-space:pre-wrap}.swg-u{align-self:flex-end;background:#111;color:#fff}.swg-a{align-self:flex-start;background:#f2f2f3}' +
    '.swg-f{display:flex;gap:6px;padding:8px;border-top:1px solid #eee}.swg-f input{flex:1;font:inherit;padding:10px;border:1px solid #ddd;border-radius:8px}.swg-f button{font:inherit;padding:0 14px;border:0;border-radius:8px;background:#111;color:#fff}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement('button'); btn.className = 'swg-btn'; btn.setAttribute('aria-label', 'Open help chat'); btn.textContent = '?';
  var box = document.createElement('div'); box.className = 'swg-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title);
  box.innerHTML = '<div class="swg-h"></div><div class="swg-m" aria-live="polite"></div><form class="swg-f"><input aria-label="Your question" placeholder="Ask a question"><button>Send</button></form>';
  box.querySelector('.swg-h').textContent = title;
  document.body.appendChild(btn); document.body.appendChild(box);
  var msgs = box.querySelector('.swg-m'), form = box.querySelector('form'), input = form.querySelector('input'), pendingTicket = null;
  function add(t, who) { var d = document.createElement('div'); d.className = who; d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; }
  btn.onclick = function () { box.classList.toggle('open'); if (!msgs.children.length) add('Hi! Ask me about orders, delivery, returns or products.', 'swg-a'); input.focus(); };
  function post(path, body) { return fetch(ep.replace(/\/support$/, '') + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().catch(function () { return {}; }); }); }
  form.onsubmit = function (e) {
    e.preventDefault(); var q = input.value.trim(); if (!q) return; input.value = ''; add(q, 'swg-u');
    if (pendingTicket && /\S+@\S+\.\S+/.test(q)) { post('/support-ticket', { email: q, question: pendingTicket }); pendingTicket = null; add('Thanks! Our team will email you.', 'swg-a'); return; }
    post('/support', { question: q }).then(function (r) {
      if (r.found) add(r.answer, 'swg-a');
      else { pendingTicket = q; add("I couldn't find that in our help center and don't want to guess. Leave your email and the team will reply.", 'swg-a'); }
    }).catch(function () { add('Sorry, the assistant is offline right now.', 'swg-a'); });
  };
})();
