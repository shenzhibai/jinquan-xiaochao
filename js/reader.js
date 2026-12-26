/* 进圈读本 · 群友版：把 data/reader.js 的数据渲染为阅读页 */
(function () {
  'use strict';
  const d = window.READER_DATA;
  const root = document.getElementById('reader-root');
  if (!root) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arr = (v) => Array.isArray(v) ? v : [];
  const badge = (tone, text) => `<span class="badge ${esc(tone)}">${esc(text)}</span>`;

  function block(b) {
    if (b.type === 'voice') {
      return `<div class="voice tone-${esc(b.tone)}">
        <div class="vtop">${badge(b.tone, b.badge)}<span class="vwho">${esc(b.who)}</span>${b.when ? `<span class="vwhen">${esc(b.when)}</span>` : ''}</div>
        ${arr(b.quotes).map((q) => `<div class="vquote">${esc(q)}</div>`).join('')}
        ${arr(b.notes).map((n) => `<div class="vnote">${esc(n)}</div>`).join('')}
        ${b.ref ? `<div class="vref">${esc(b.ref)}</div>` : ''}
      </div>`;
    }
    if (b.type === 'take') {
      return `<div class="take"><div class="takewho">${esc(b.who)}</div>${arr(b.paras).map((p) => `<div class="takep">${esc(p)}</div>`).join('')}</div>`;
    }
    if (b.type === 'fact') {
      return `<div class="fact"><div class="facttitle">${esc(b.title)}</div>${arr(b.paras).map((p) => `<div class="factp">${esc(p)}</div>`).join('')}</div>`;
    }
    if (b.type === 'laws') {
      return `<div class="laws">${arr(b.laws).map((law) => `<div class="law"><div class="lhead"><span class="lnum">${esc(law.num)}</span><span class="ltitle">${esc(law.title)}</span></div><div class="ltext">${esc(law.text)}</div><div class="lfrom">${esc(law.from)}</div></div>`).join('')}</div>`;
    }
    if (b.type === 'small') return `<div class="small">${esc(b.text)}</div>`;
    if (b.type === 'table') {
      return `<div class="tablewrap"><div class="tr trhead">${arr(b.headers).map((h) => `<div class="td tdh">${esc(h)}</div>`).join('')}</div>${arr(b.rows).map((row) => `<div class="tr"><div class="td scene">${esc(row[0])}</div><div class="td call">${esc(row[1])}</div></div>`).join('')}</div>`;
    }
    if (b.type === 'notes') {
      return `<div class="notes">${arr(b.cards).map((card) => `<div class="ncard"><span class="ntag">${esc(card.tag)}</span><div class="ntitle">${esc(card.title)}</div><div class="ntext">${esc(card.text)}</div></div>`).join('')}</div>`;
    }
    if (b.type === 'sources') {
      return `<div class="sources">${arr(b.items).map((src, i) => `<div class="sitem"><span class="snum">[${i + 1}]</span>${esc(src)}</div>`).join('')}</div>`;
    }
    if (b.type === 'p') return `<div class="p">${esc(b.text)}</div>`;
    return '';
  }

  function render(data) {
    const m = data.meta || {}, t = data.tldr || {}, f = data.footer || {};
    const meta = `<div class="topline"><span class="kicker">${esc(m.kicker)}</span><span class="rend">READER // 01</span></div>
      <h1 class="h1">${esc(m.title)}</h1>
      <div class="subtitle">${esc(m.subtitle)}</div>
      <p class="lede">${esc(m.lede)}</p>
      <div class="meta"><span>发起 · 星绒</span><span>整理 · 沈知白</span><span>2026-12-26</span><span>群友版 v1.0</span></div>`;

    const tldr = `<section class="tldr" aria-label="30 秒版">
      <div class="tlhead">${badge('mine', t.badge)}<span class="tlhint">${esc(t.hint)}</span></div>
      <div class="tlline">${esc(t.line)}</div>
      <div class="fx">${esc(t.formula)}</div>
      <div class="tlnote">${esc(t.note)}</div>
      ${arr(t.quick).map((q) => `<div class="quick"><span class="qdot"></span><span>${esc(q)}</span></div>`).join('')}
    </section>`;

    const legend = `<div class="legend">${arr(data.legend).map((x) => `<div class="lg">${badge(x.tone, x.badge)}<span class="lgwhat">${esc(x.what)}</span></div>`).join('')}</div>`;
    const toc = `<nav class="toc" aria-label="目录">${arr(data.toc).map((x) => `<a class="tocitem" href="#${esc(x.id)}"><span class="tocno">${esc(x.no)}</span><span>${esc(x.label)}</span></a>`).join('')}</nav>`;

    const secs = arr(data.sections).map((s) => `<section class="sec" id="${esc(s.id)}">
      <div class="sh"><span class="sno">${esc(s.no)}</span><h2 class="stitle">${esc(s.title)}</h2>${s.en ? `<span class="sen">${esc(s.en)}</span>` : ''}</div>
      ${s.lead ? `<div class="lead">${esc(s.lead)}</div>` : ''}
      ${arr(s.blocks).map(block).join('')}
    </section>`).join('');

    const foot = `<footer class="foot">${arr(f.paras).map((p) => `<div>${esc(p)}</div>`).join('')}${arr(f.sign).length ? `<div class="sign">${arr(f.sign).map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}<div class="reader-endlinks"><a class="back-top" href="#top">↑ 回到开头</a><a class="back-top" href="index.html">← 回进圈小抄</a></div></footer>`;
    return `<div class="cover">${meta}</div>${tldr}${legend}${toc}${secs}${foot}`;
  }

  try {
    if (!d || !Array.isArray(d.sections)) throw new Error('missing reader data');
    root.innerHTML = render(d);
    document.body.dataset.readerReady = '1';
  } catch (err) {
    root.innerHTML = '<p class="reader-error">读本没加载出来，请刷新页面再试一次。</p>';
  }
})();
