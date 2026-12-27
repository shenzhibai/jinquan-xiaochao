/* 作品架：首页显示前三件；作品架页显示全部。以后新增作品只需改 data/works.js。 */
(function () {
  'use strict';
  const works = Array.isArray(window.WORKS) ? window.WORKS : [];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function card(w) {
    const cover = w.cover ? `<img src="${esc(w.cover)}"${w.coverSmall ? ` srcset="${esc(w.coverSmall)} 400w, ${esc(w.cover)} 800w" sizes="(max-width: 690px) 90vw, (max-width: 880px) 45vw, 370px"` : ''} width="800" height="450" alt="" loading="lazy" decoding="async">` : '';
    const external = /^https?:/i.test(w.href || '');
    return `<a class="work" href="${esc(w.href || '#')}"${external ? ' target="_blank" rel="noopener"' : ''}>
      <div class="work-cover${w.cover ? ' has-cover' : ''}" aria-hidden="true">${cover}<span class="work-kind">${esc(w.kind || '作品')}</span></div>
      <div class="work-body">
        <div class="work-meta"><span class="work-platform">${esc(w.platform || '作品')}</span><span>${esc(w.date || '')}</span>${w.duration ? `<span>${esc(w.duration)}</span>` : ''}</div>
        <h3 class="work-title">${esc(w.title)}</h3>
        <p class="work-desc">${esc(w.desc || '')}</p>
        <div class="work-foot"><span>${esc(w.note || '公开作品')}</span><span class="work-go">${external ? '去看 ↗' : '打开 →'}</span></div>
      </div>
    </a>`;
  }

  document.querySelectorAll('[data-works]').forEach((box) => {
    const limit = Number(box.dataset.limit || 0);
    const list = limit > 0 ? works.slice(0, limit) : works;
    box.innerHTML = list.map(card).join('');
  });
  document.querySelectorAll('[data-works-count]').forEach((el) => { el.textContent = String(works.length); });
})();
