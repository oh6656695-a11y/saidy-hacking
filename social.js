/* ==========================================================
   البغدادي تك — زرار تيليجرام العائم
   ملف مستقل: بيبني الزرار بنفسه ويرتبه فوق زرار واتساب بنفس المقاس،
   ولو الشات على نفس الناحية بيرفع زرار الشات فوقهم عشان مفيش تراكب.
   ========================================================== */
(function () {
  'use strict';
  if (window.__bgtSocialLoaded) return;
  window.__bgtSocialLoaded = 1;

  var TG = 'https://t.me/albaghdaditech_bot';
  var GAP = 12;

  var CSS = [
    '.tgfloat{position:fixed;z-index:60;border-radius:50%;background:#229ED9;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(0,0,0,.22);transition:transform .16s ease}',
    '.tgfloat:hover{transform:scale(1.05)}',
    '.tgfloat:active{transform:translateY(1px)}',
    '.tgfloat svg{width:56%;height:56%;fill:#fff}',
    '@media print{.tgfloat{display:none!important}}'
  ].join('');

  function mobile() {
    return window.matchMedia('(max-width:560px)').matches;
  }

  function build() {
    if (document.querySelector('.tgfloat')) return;
    var st = document.createElement('style');
    st.id = 'bgt-tg-style';
    st.appendChild(document.createTextNode(CSS));
    document.head.appendChild(st);

    var wa = document.querySelector('.wafloat');
    var fab = document.querySelector('.bgt-fab');
    var waR = wa ? wa.getBoundingClientRect() : null;
    var fabR = fab ? fab.getBoundingClientRect() : null;
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    var size = waR && waR.width ? Math.round(waR.width) : (mobile() ? 52 : 56);

    var a = document.createElement('a');
    a.className = 'tgfloat';
    a.href = TG;
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'تواصل على تيليجرام');
    a.style.width = size + 'px';
    a.style.height = size + 'px';
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>';

    var right, bottom;
    if (waR) {
      right = (waR.left + waR.width / 2) > vw / 2;
      bottom = Math.round(vh - waR.top + GAP);
    } else {
      right = fabR ? ((fabR.left + fabR.width / 2) > vw / 2) : false;
      bottom = 16;
    }
    if (right) { a.style.right = '16px'; } else { a.style.left = '16px'; }
    a.style.bottom = bottom + 'px';
    document.body.appendChild(a);

    // لو الشات على نفس ناحية زرار تيليجرام، ارفعه فوقهم بمسافة متساوية
    if (fab && fabR) {
      var fabBottom = Math.round(vh - fabR.bottom);
      var fabTop = Math.round(vh - fabR.top);
      var tgTop = bottom + size;
      var sameSide = (((fabR.left + fabR.width / 2) > vw / 2) === right);
      if (sameSide && fabBottom < tgTop && fabTop > bottom) {
        var newBottom = tgTop + GAP;
        fab.style.bottom = newBottom + 'px';
        var panel = document.querySelector('.bgt-panel');
        if (panel && !mobile()) {
          panel.style.bottom = (newBottom + Math.round(fabR.height || 56) + GAP) + 'px';
        }
      }
    }
  }

  function reset() {
    var fab = document.querySelector('.bgt-fab');
    var panel = document.querySelector('.bgt-panel');
    var tg = document.querySelector('.tgfloat');
    if (fab) fab.style.bottom = '';
    if (panel) panel.style.bottom = '';
    if (tg) tg.remove();
    var st = document.getElementById('bgt-tg-style');
    if (st) st.remove();
    build();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
  var t = null;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(reset, 200);
  });
})();
