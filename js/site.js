/* 导航高亮：所有页面共用 */
(function () {
  'use strict';
  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const current = file === '' ? 'home' : { 'index.html': 'home', 'atlas.html': 'atlas', 'cards.html': 'cards', 'time.html': 'time', 'reader.html': 'reader', 'learn.html': 'learn', 'works.html': 'works' }[file] || '';
  document.querySelectorAll('.site-nav a[data-nav]').forEach((a) => {
    const on = a.dataset.nav === current;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
    if (on) {
      const nav = a.parentElement;
      if (nav && nav.scrollWidth > nav.clientWidth + 1) {
        nav.scrollLeft = Math.max(0, a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2);
      }
    }
  });
})();
