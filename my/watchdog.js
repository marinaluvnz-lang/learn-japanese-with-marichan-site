// If the page is still "Loading…" after 12 seconds, show what went wrong and a reload button (instead of spinning forever).
(function () {
  var errs = [];
  window.addEventListener('error', function (e) { errs.push((e.message || 'error') + (e.filename ? ' @' + e.filename.split('/').pop() + ':' + e.lineno : '')); }, true);
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason || {}; errs.push(r.code || r.message || String(r)); });
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.src) errs.push('not loaded: ' + t.src.split('/').pop()); }, true);
  setTimeout(function () {
    var l = document.getElementById('loading');
    if (!l || l.hidden) return;
    var ja = document.documentElement.lang === 'ja';
    l.innerHTML = (ja ? 'うまく読み込めませんでした 🙏<br>電波を確認して、もう一度ためしてください。' : 'Sorry, the page did not load 🙏<br>Please check your connection and try again.') +
      '<br><br><button class="btn" onclick="location.reload()">' + (ja ? '🔄 再読み込み' : '🔄 Reload') + '</button>' +
      (errs.length ? '<p class="small" style="opacity:.6;margin-top:14px;word-break:break-all">' + errs.slice(0, 3).map(function (x) { return String(x).replace(/[<&]/g, ''); }).join('<br>') + '</p>' : '');
  }, 12000);
})();
