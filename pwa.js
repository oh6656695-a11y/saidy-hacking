/* زر «ثبّت التطبيق» + خدمة PWA لكل صفحات الموقع */
(function () {
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  if (standalone) return;

  var deferred = null;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var ua = navigator.userAgent;
  var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);

  var css = ''
    + '.pwa-btn{position:fixed;inset-inline-start:14px;bottom:16px;z-index:70;display:inline-flex;align-items:center;gap:7px;'
    + 'background:#0E1713;color:#FBFAF7;border:0;border-radius:999px;padding:11px 17px;font:700 .88rem/1 "IBM Plex Sans Arabic",system-ui,Tahoma,sans-serif;'
    + 'box-shadow:0 8px 22px rgba(0,0,0,.28);cursor:pointer}'
    + '.pwa-btn svg{width:16px;height:16px;fill:currentColor}'
    + '.pwa-btn:active{transform:translateY(1px)}'
    + '.pwa-sheet{position:fixed;inset:0;z-index:80;background:rgba(6,10,8,.55);display:none;align-items:flex-end;justify-content:center;padding:0}'
    + '.pwa-sheet[data-open="1"]{display:flex}'
    + '.pwa-card{background:#FBFAF7;color:#0E1713;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:22px 20px 26px;'
    + 'font:400 .97rem/1.9 "IBM Plex Sans Arabic",system-ui,Tahoma,sans-serif;box-shadow:0 -10px 40px rgba(0,0,0,.3)}'
    + '.pwa-card h3{font-size:1.1rem;margin:0 0 10px;font-weight:700}'
    + '.pwa-card ol{margin:0 0 14px;padding-inline-start:20px}'
    + '.pwa-card li{margin-bottom:8px}'
    + '.pwa-card .x{background:#0C6B4F;color:#fff;border:0;border-radius:999px;padding:10px 22px;font:700 .95rem "IBM Plex Sans Arabic",system-ui;cursor:pointer;width:100%}'
    + '.pwa-card small{display:block;color:#6C7B73;margin-top:10px;font-size:.83rem}';

  function inject() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'pwa-btn'; btn.setAttribute('aria-label', 'ثبّت التطبيق');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v10.6l3.3-3.3 1.4 1.4L12 17.4l-4.7-4.7 1.4-1.4 3.3 3.3V3h2zM5 19h14v2H5z"/></svg><span>ثبّت التطبيق</span>';
    var sheet = document.createElement('div');
    sheet.className = 'pwa-sheet';
    var steps = isIOS
      ? '<ol><li>دوس على زر <b>المشاركة</b> في سفاري (المربع اللي فوقه سهم لفوق).</li><li>انزل في القائمة واختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«إضافة»</b> — وهتلاقي الموقع كتطبيق على شاشتك.</li></ol>'
      : '<ol><li>افتح قائمة المتصفح (⋮ أو الثلاث نقط).</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>أكّد — وهتلاقي الموقع كتطبيق على شاشتك.</li></ol>';
    sheet.innerHTML = '<div class="pwa-card" role="dialog" aria-modal="true" aria-label="تثبيت التطبيق"><h3>ثبّت الموقع كتطبيق</h3>' + steps
      + '<small>بعد التثبيت بيفتح على الشاشة الكاملة، وبيفضل شغال حتى لو النت قطع.</small>'
      + '<p style="margin:14px 0 0"><button type="button" class="x">تمام</button></p></div>';
    document.body.appendChild(btn); document.body.appendChild(sheet);
    function close() { sheet.removeAttribute('data-open'); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    sheet.querySelector('.x').addEventListener('click', close);
    btn.addEventListener('click', function () {
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; }).catch(function () { deferred = null; }); return; }
      sheet.setAttribute('data-open', '1');
    });
    if (!isMobile) { /* على الديسكتوب بنسيب الزرار برضه، وبيشرح الخطوات */ }
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', function () {
    var b = document.querySelector('.pwa-btn'); if (b) b.parentNode.removeChild(b);
    var s = document.querySelector('.pwa-sheet'); if (s) s.parentNode.removeChild(s);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();

/* ===== تحميل ويدجت مساعد البغدادي تك على كل صفحات الموقع ===== */
(function () {
  try {
    if (document.querySelector('script[data-bgt-chat]')) return;
    var s = document.createElement('script');
    s.src = 'chat.js';
    s.defer = true;
    s.setAttribute('data-bgt-chat', '1');
    document.head.appendChild(s);
  } catch (e) {}
})();
