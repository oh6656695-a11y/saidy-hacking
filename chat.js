/* ==========================================================
   مساعد البغدادي تك — ويدجت الشات (Gemini من خلال Apps Script)
   الملف ده مستقل: بيبني الزرار واللوحة ويحط الستايل بنفسه.
   كل نص جاي من السيرفر بيتعرض بـ textContent (مفيش HTML ولا تنفيذ كود).
   ========================================================== */
(function () {
  'use strict';
  if (window.__bgtChatLoaded) return;
  window.__bgtChatLoaded = 1;

  var API = 'https://script.google.com/macros/s/AKfycbxgIiFKauuwb7YUw9yDCBgxJvot3TGCuHJ6TWv50u8LiW7EbvyGn31_P9tCIx8gUd4-/exec';
  var WA = '01153413619';
  var WAURL = 'https://wa.me/201153413619';

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var HIDDEN = ['certificate.html', 'course.html'];
  if (HIDDEN.indexOf(page) >= 0) return;

  var VID_KEY = 'bgt_visitor_v1';
  var HIST_KEY = 'bgt_chat_v1';
  var GREET = 'أهلًا بيك في البغدادي تك 👋 أنا المساعد الآلي للموقع. اسألني عن الكورسات وأسعارها، إزاي تشتري وتفعّل، الشهادة والتحقق منها، أو الانضمام كمدرّس.';
  var LIMIT_MSG = 'حاول بعد شوية — وصلت لحد الرسايل المسموح بيها النهاردة. لو محتاج حاجة دلوقتي كلّمنا على واتساب ' + WA + '.';
  var NET_MSG = 'مش قادر أوصل للسيرفر دلوقتي. جرّب تاني بعد شوية، أو كلّمنا على واتساب ' + WA + '.';
  var BAD_MSG = 'معلش، حصلت مشكلة مؤقتة. جرّب تاني بعد شوية أو كلّمنا على واتساب ' + WA + '.';
  var BUSY_MSG = 'الخدمة مشغولة شوية دلوقتي. جرّب تاني بعد لحظة، أو كلّمنا على واتساب ' + WA + '.';
  var CHIPS = ['أسعار الكورسات', 'إزاي أشتري وأفعّل؟', 'التحقق من شهادة', 'انضم كمدرّس'];

  function uid() {
    var s = '', i;
    var abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
    if (window.crypto && window.crypto.getRandomValues) {
      var a = new Uint8Array(20);
      window.crypto.getRandomValues(a);
      for (i = 0; i < a.length; i++) s += abc.charAt(a[i] % abc.length);
    } else {
      for (i = 0; i < 20; i++) s += abc.charAt(Math.floor(Math.random() * abc.length));
    }
    return s;
  }

  var vid = '';
  try { vid = localStorage.getItem(VID_KEY) || ''; } catch (e) {}
  if (!/^[a-z0-9]{16,40}$/.test(vid)) {
    vid = uid();
    try { localStorage.setItem(VID_KEY, vid); } catch (e) {}
  }

  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(HIST_KEY) || '[]') || []; } catch (e) { hist = []; }
  if (!Array.isArray(hist)) hist = [];
  hist = hist.filter(function (m) { return m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'model'); }).slice(-12);

  function saveHist() {
    try { sessionStorage.setItem(HIST_KEY, JSON.stringify(hist.slice(-12))); } catch (e) {}
  }

  var CSS = [
    '.bgt-fab{position:fixed;inset-inline-end:16px;bottom:84px;z-index:61;width:56px;height:56px;border-radius:50%;border:0;background:var(--accent,#0C6B4F);color:#fff;box-shadow:0 10px 26px rgba(14,23,19,.28);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .16s ease}',
    '.bgt-fab:hover{transform:scale(1.05)}',
    '.bgt-fab:active{transform:translateY(1px)}',
    '.bgt-fab svg{width:26px;height:26px;fill:#fff}',
    '.bgt-fab[aria-expanded="true"]{background:var(--ink,#0E1713)}',
    '.bgt-panel{position:fixed;inset-inline-end:16px;bottom:150px;z-index:70;width:min(378px,calc(100vw - 28px));height:min(556px,calc(100vh - 200px));background:var(--surface,#fff);border:1px solid var(--line,#E2E6DF);border-radius:18px;box-shadow:0 26px 60px -20px rgba(14,23,19,.5);display:none;flex-direction:column;overflow:hidden;direction:rtl;font-family:var(--font,system-ui,sans-serif);color:var(--ink,#0E1713)}',
    '.bgt-panel.bgt-open{display:flex}',
    '.bgt-head{display:flex;align-items:center;gap:10px;padding:13px 14px;background:var(--accent,#0C6B4F);color:#fff;flex-shrink:0}',
    '.bgt-head b{display:block;font-size:.95rem;line-height:1.3}',
    '.bgt-head small{display:block;font-size:.72rem;opacity:.85;line-height:1.5}',
    '.bgt-av{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}',
    '.bgt-x{margin-inline-start:auto;background:transparent;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;padding:2px 6px;border-radius:8px}',
    '.bgt-x:hover{background:rgba(255,255,255,.15)}',
    '.bgt-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:var(--paper,#FBFAF7);-webkit-overflow-scrolling:touch}',
    '.bgt-b{max-width:88%;padding:10px 13px;border-radius:14px;font-size:.92rem;line-height:1.7;white-space:pre-wrap;word-break:break-word}',
    '.bgt-b.bot{align-self:flex-start;background:var(--surface,#fff);border:1px solid var(--line,#E2E6DF);border-start-start-radius:5px}',
    '.bgt-b.me{align-self:flex-end;background:var(--accent,#0C6B4F);color:#fff;border-start-end-radius:5px}',
    '.bgt-b.err{background:#FDECEC;border-color:#F3C9C9;color:#8A1F1F}',
    '.bgt-typing{display:inline-flex;gap:4px;align-items:center}',
    '.bgt-typing i{width:6px;height:6px;border-radius:50%;background:var(--muted,#6C7B73);opacity:.45;animation:bgtp 1.1s infinite}',
    '.bgt-typing i:nth-child(2){animation-delay:.18s}',
    '.bgt-typing i:nth-child(3){animation-delay:.36s}',
    '.bgt-wait{font-size:12px;color:var(--muted,#6C7B73);margin-inline-start:8px}',
    '@keyframes bgtp{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}',
    '.bgt-chips{display:flex;gap:6px;flex-wrap:wrap;padding:0 12px 8px;background:var(--paper,#FBFAF7);flex-shrink:0}',
    '.bgt-chips button{border:1px solid var(--line-2,#CBD5CD);background:var(--surface,#fff);color:var(--ink-soft,#38463F);border-radius:999px;padding:6px 11px;font-size:.78rem;font-family:inherit;cursor:pointer}',
    '.bgt-chips button:hover{border-color:var(--accent,#0C6B4F);color:var(--accent,#0C6B4F)}',
    '.bgt-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line,#E2E6DF);background:var(--surface,#fff);flex-shrink:0}',
    '.bgt-in{flex:1;resize:none;border:1px solid var(--line-2,#CBD5CD);border-radius:12px;padding:10px 12px;font-family:inherit;font-size:.92rem;line-height:1.6;max-height:104px;background:var(--paper,#FBFAF7);color:inherit}',
    '.bgt-in:focus{outline:2px solid var(--accent-2,#128A66);outline-offset:1px}',
    '.bgt-send{border:0;border-radius:12px;background:var(--accent,#0C6B4F);color:#fff;font-family:inherit;font-weight:700;font-size:.88rem;padding:0 15px;cursor:pointer}',
    '.bgt-send:disabled{opacity:.55;cursor:default}',
    '.bgt-foot{font-size:.7rem;color:var(--muted,#6C7B73);text-align:center;padding:0 10px 9px;background:var(--surface,#fff);flex-shrink:0}',
    '.bgt-foot a{color:var(--accent,#0C6B4F)}',
    '@media(max-width:560px){.bgt-panel{inset-inline:0;bottom:0;width:100%;height:80vh;height:80dvh;border-radius:18px 18px 0 0;border-bottom:0}.bgt-fab{inset-inline-end:12px;bottom:78px;width:52px;height:52px}}'
  ].join('\n');

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  }

  function build() {
    var st = document.createElement('style');
    st.id = 'bgt-chat-style';
    st.appendChild(document.createTextNode(CSS));
    document.head.appendChild(st);

    var fab = el('button', 'bgt-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', 'افتح مساعد البغدادي تك');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'bgt-panel');
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.2c-5.2 0-9.4 3.6-9.4 8.1 0 2.4 1.2 4.6 3.1 6.1v3.4l3.3-1.7c1 .2 2 .3 3 .3 5.2 0 9.4-3.6 9.4-8.1S17.2 3.2 12 3.2z"/></svg>';

    var panel = el('div', 'bgt-panel');
    panel.id = 'bgt-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'مساعد البغدادي تك');
    panel.setAttribute('lang', 'ar');

    var head = el('div', 'bgt-head');
    var av = el('div', 'bgt-av', '🤖');
    av.setAttribute('aria-hidden', 'true');
    var ht = el('div');
    ht.appendChild(el('b', '', 'مساعد البغدادي تك'));
    ht.appendChild(el('small', '', 'ردود آلية · مش بشر'));
    var x = el('button', 'bgt-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'اقفل الشات');
    head.appendChild(av); head.appendChild(ht); head.appendChild(x);

    var msgs = el('div', 'bgt-msgs');
    msgs.setAttribute('role', 'log');
    msgs.setAttribute('aria-live', 'polite');

    var chips = el('div', 'bgt-chips');
    CHIPS.forEach(function (t) {
      var b = el('button', '', t);
      b.type = 'button';
      b.addEventListener('click', function () { send(t); });
      chips.appendChild(b);
    });

    var form = el('form', 'bgt-form');
    var input = el('textarea', 'bgt-in');
    input.rows = 1;
    input.maxLength = 600;
    input.placeholder = 'اكتب سؤالك هنا…';
    input.setAttribute('aria-label', 'اكتب سؤالك');
    var sendBtn = el('button', 'bgt-send', 'إرسال');
    sendBtn.type = 'submit';
    form.appendChild(input); form.appendChild(sendBtn);

    var foot = el('div', 'bgt-foot');
    foot.appendChild(document.createTextNode('لو محتاج الدفع أو عندك مشكلة: واتساب '));
    var wa = el('a', '', WA);
    wa.href = WAURL;
    wa.target = '_blank';
    wa.rel = 'noopener';
    foot.appendChild(wa);

    panel.appendChild(head); panel.appendChild(msgs); panel.appendChild(chips); panel.appendChild(form); panel.appendChild(foot);

    document.body.appendChild(panel);
    document.body.appendChild(fab);

    function atBottom() { msgs.scrollTop = msgs.scrollHeight; }

    function bubble(text, who, extra) {
      var b = el('div', 'bgt-b ' + who, text);
      if (extra) b.className += ' ' + extra;
      msgs.appendChild(b);
      atBottom();
      return b;
    }

    function typing() {
      var b = el('div', 'bgt-b bot');
      var w = el('span', 'bgt-typing');
      w.appendChild(el('i')); w.appendChild(el('i')); w.appendChild(el('i'));
      b.appendChild(w);
      b.id = 'bgt-typing';
      msgs.appendChild(b);
      atBottom();
      return b;
    }

    var open = false;
    function setOpen(v) {
      open = v;
      panel.classList.toggle('bgt-open', v);
      fab.setAttribute('aria-expanded', v ? 'true' : 'false');
      fab.setAttribute('aria-label', v ? 'اقفل مساعد البغدادي تك' : 'افتح مساعد البغدادي تك');
      if (v) {
        if (!msgs.childNodes.length) {
          hist.forEach(function (m) { bubble(m.text, m.role === 'user' ? 'me' : 'bot'); });
          if (!hist.length) { bubble(GREET, 'bot'); }
        }
        setTimeout(function () { atBottom(); input.focus(); }, 60);
      }
    }

    fab.addEventListener('click', function () { setOpen(!open); });
    x.addEventListener('click', function () { setOpen(false); fab.focus(); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && open) { setOpen(false); fab.focus(); }
    });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey) { ev.preventDefault(); send(); }
    });
    input.addEventListener('input', function () {
      input.style.height = 'auto';
      input.style.height = Math.min(104, input.scrollHeight) + 'px';
    });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); send(); });

    var busy = false;
    function send(forced) {
      if (busy) return;
      var text = String(forced !== undefined ? forced : input.value).replace(/\s+/g, ' ').trim();
      if (!text) return;
      if (text.length > 600) text = text.slice(0, 600);
      input.value = '';
      input.style.height = 'auto';
      bubble(text, 'me');
      hist.push({ role: 'user', text: text });
      saveHist();
      busy = true;
      sendBtn.disabled = true;
      input.placeholder = 'بيجهّز الرد…';
      var t = typing();
      var msgsOut = hist.filter(function (m) { return m.role === 'user' || m.role === 'model'; }).slice(-12);
      var ctl = (typeof AbortController === 'function') ? new AbortController() : null;
      var timer = null, timedOut = false;
      if (ctl) {
        timer = setTimeout(function () { timedOut = true; try { ctl.abort(); } catch (e) {} }, 60000);
      }
      var waitTimer = setTimeout(function () {
        var lb = document.getElementById('bgt-typing');
        if (!lb || lb.getAttribute('data-wait')) return;
        lb.setAttribute('data-wait', '1');
        lb.appendChild(el('span', 'bgt-wait', 'لسه بيفكر… الرد ممكن ياخد لحد دقيقة'));
        atBottom();
      }, 8000);
      fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ type: 'chat', vid: vid, messages: msgsOut }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) { return r.json(); }).then(function (o) {
        if (timer) { clearTimeout(timer); timer = null; }
        if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
        input.placeholder = 'اكتب سؤالك هنا…';
        if (t.parentNode) t.parentNode.removeChild(t);
        busy = false; sendBtn.disabled = false;
        var reply = (o && typeof o.reply === 'string' && o.reply.trim()) ? o.reply.trim() : '';
        if (o && o.limited) {
          bubble(reply || LIMIT_MSG, 'bot', 'err');
          input.disabled = true; sendBtn.disabled = true;
          input.placeholder = 'وصلت للحد اليومي — كلّمنا على واتساب';
          return;
        }
        if (reply) {
          bubble(reply, 'bot');
          hist.push({ role: 'model', text: reply });
          saveHist();
        } else {
          bubble(BAD_MSG, 'bot', 'err');
        }
        input.focus();
      }).catch(function () {
        if (timer) { clearTimeout(timer); timer = null; }
        if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
        input.placeholder = 'اكتب سؤالك هنا…';
        if (t.parentNode) t.parentNode.removeChild(t);
        busy = false; sendBtn.disabled = false;
        bubble(timedOut ? BUSY_MSG : NET_MSG, 'bot', 'err');
      });
    }

    window.__bgtChatOpen = function () { setOpen(true); };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
