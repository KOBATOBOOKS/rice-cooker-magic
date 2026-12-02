/* KOBATO BOOKS 訪問カウンター（コピー受付カウンター v1.1.0 の「訪問」に送る）
 * 送るのは「アプリ名」と「どこから来たか」だけ。個人情報は送りません。
 * 同じ人が同じタブで開き直しても、1回の訪問につき1カウント。
 * 経路は URL の ?from=xxx が最優先。無ければ直前のページ（note・YouTubeなど）から判断。
 *
 * 身内の分を数えない：?from=me で一度開くと、その端末（ブラウザ）からは数えなくなる。
 * ?from=me-off で開くと元に戻る。印はこのサイトのブラウザ保存領域（localStorage）に残る。 */
(function () {
  var NOCOUNT_KEY = 'kb-nocount';
  try {
    var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzrkCp2Zp3D41NZD4qQwoQF5GgClTA6rcJWAfsGga6aotfN_QcaBosELcPTfWXM5at-/exec';
    var APP = window.KB_COUNTER_APP || appFromPath(location.pathname);
    if (!APP || location.protocol.indexOf('http') !== 0) return;

    var q = new URLSearchParams(location.search).get('from');
    if (q === 'me') { setNoCount(true); toast('この端末からの訪問は数えないようにしました'); return; }
    if (q === 'me-off') { setNoCount(false); toast('この端末からの訪問を、また数えるようにしました'); return; }
    if (isNoCount()) return;

    var key = 'kb-visit-' + APP;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');

    fetch(ENDPOINT + '?visit=' + encodeURIComponent(APP) + '&from=' + encodeURIComponent(visitFrom()),
      { mode: 'no-cors', cache: 'no-store', keepalive: true }).catch(function () {});
  } catch (e) { /* 数えられなくてもアプリには影響させない */ }

  function isNoCount() { try { return localStorage.getItem(NOCOUNT_KEY) === '1'; } catch (e) { return false; } }
  function setNoCount(on) { try { if (on) localStorage.setItem(NOCOUNT_KEY, '1'); else localStorage.removeItem(NOCOUNT_KEY); } catch (e) {} }

  function toast(text) {
    function show() {
      var d = document.createElement('div');
      d.textContent = text;
      d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;' +
        'background:#2b4a5e;color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;' +
        'box-shadow:0 4px 14px rgba(0,0,0,.2);max-width:90vw;text-align:center';
      document.body.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3500);
    }
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }

  // 講義アプリ用：/lecture35/ → lecture35、/lecture35/detail/ → lecture35-detail、/ → lecture-top
  function appFromPath(path) {
    var m = path.match(/\/lecture(\d{1,3})\/(detail\/)?/);
    if (m) return 'lecture' + m[1] + (m[2] ? '-detail' : '');
    if (path === '/' || path === '/index.html') return 'lecture-top';
    return '';
  }

  function visitFrom() {
    var q = new URLSearchParams(location.search).get('from');
    if (q) return q;
    var r = document.referrer || '';
    if (!r) return '';
    var host = '';
    try { host = new URL(r).hostname; } catch (e) { return ''; }
    if (host === location.hostname) return 'site';
    if (/(^|\.)note\.com$/.test(host)) return 'note';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube';
    if (/(^|\.)(t\.co|x\.com|twitter\.com)$/.test(host)) return 'x';
    if (/(^|\.)instagram\.com$/.test(host)) return 'instagram';
    if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok';
    if (/(^|\.)line\.me$/.test(host)) return 'line';
    if (/(^|\.)(google\.|bing\.com|yahoo\.co\.jp)/.test(host)) return 'search';
    return 'other';
  }
})();
