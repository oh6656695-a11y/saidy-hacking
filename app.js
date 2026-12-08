/* مساعدات مشتركة: API + جلسة الطالب (رقم الواتساب + كود التفعيل) */
(function () {
  var EXEC = "https://script.google.com/macros/s/AKfycbxIjJIDsKqTqgoG2Fk8km4ScCfjCetD_N1d7-_9ANGdejOcPyMkMvW-V3R71hwqIVlf/exec";
  var SK = 'bg_acct_v1';
  var BG = window.BG = {};
  BG.api = function (body) {
    return fetch(EXEC, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  };
  BG.session = function () { try { return JSON.parse(sessionStorage.getItem(SK) || 'null'); } catch (e) { return null; } };
  BG.setSession = function (s) { try { if (s) sessionStorage.setItem(SK, JSON.stringify(s)); else sessionStorage.removeItem(SK); } catch (e) {} };
  BG.esc = function (s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  BG.digits = function (v) {
    var map = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
    return String(v || '').replace(/[٠-٩]/g, function (c) { return map[c]; }).replace(/[^0-9]/g, '');
  };
  BG.ERR = {
    code_not_found: 'الكود ده مش موجود عندنا. راجع الكود اللي وصلك.',
    not_confirmed: 'الكود لسه مش مفعّل. تأكيد الدفع لازم يحصل الأول.',
    phone_mismatch: 'الكود صح لكن الرقم مش مطابق لرقم الواتساب اللي في الطلب.',
    missing_fields: 'اكتب رقم الواتساب وكود التفعيل.',
    bad_format: 'راجع الصيغة: رقم الواتساب 11 رقم، والكود شكله SH-XXXX-XXXX.',
    busy: 'محاولات كتير. استنى شوية وجرّب تاني.'
  };
  BG.errMsg = function (o) { return BG.ERR[(o && o.error) || ''] || 'مش قادر أكمل دلوقتي. جرّب تاني بعد شوية أو كلّمنا على واتساب.'; };
  BG.say = function (el, t, cls) { el.hidden = false; el.textContent = t; el.className = 'msgbar ' + (cls || ''); };
  BG.stars = function (n) { n = Math.max(0, Math.min(5, Number(n) || 0)); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); };
  BG.pageUrl = function (rel) { return new URL(rel, location.href).href; };
})();
