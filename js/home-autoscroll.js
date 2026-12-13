// 首页横幅停留几秒后，自动平滑滚动到文章列表。
// 用户在此期间自己滚动、点按、按键，就取消，不打扰。
(function () {
  var DELAY = 2000;     // 停留多久后开始滚动（毫秒）
  var DURATION = 1500;  // 滚动过程用时（毫秒），越大越慢
  var w = window;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function smoothScrollTo(target) {
    var start = w.scrollY;
    var end = target.getBoundingClientRect().top + start;
    var t0 = null;
    function step(now) {
      if (w.__homeAutoScrollAborted) return;
      if (t0 === null) t0 = now;
      var k = Math.min((now - t0) / DURATION, 1);
      w.scrollTo({ top: start + (end - start) * easeInOutCubic(k), behavior: 'instant' });
      if (k < 1) w.requestAnimationFrame(step);
      else stopListen();
    }
    w.requestAnimationFrame(step);
  }

  // 等待中或滚动中，用户一有操作就停下
  function cancel() {
    w.__homeAutoScrollAborted = true;
    if (w.__homeAutoScrollTimer) {
      clearTimeout(w.__homeAutoScrollTimer);
      w.__homeAutoScrollTimer = null;
    }
    stopListen();
  }

  function stopListen() {
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) {
      w.removeEventListener(e, cancel, true);
    });
  }

  function run() {
    cancel();
    var banner = document.querySelector('.home-banner-container');
    var target = document.querySelector('.main-content-container');
    if (!banner || !target || w.scrollY > 10) return;
    w.__homeAutoScrollAborted = false;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) {
      w.addEventListener(e, cancel, { capture: true, passive: true });
    });
    w.__homeAutoScrollTimer = setTimeout(function () {
      w.__homeAutoScrollTimer = null;
      if (w.scrollY > 10) return stopListen();
      smoothScrollTo(target);
    }, DELAY);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
