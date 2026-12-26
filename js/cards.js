/* 进圈攻略卡 · 两页切换（01 最晚出发时刻 / 02 优势五点） */
(function () {
  'use strict';
  const POINTS = [
    { glyph: '高', title: '先拿高点，但别站裸楼顶', sources: [
      { tone: 'cast', badge: '现场解说', text: 'Garena 战场决赛（自动字幕）：预判下一圈偏哪边，尽快赶去拿高点、先站进安全区。' },
      { tone: 'third', badge: '第三方攻略', text: 'Shokadezz：高处赢的是信息，不是打架；站在没掩体的楼顶，只会让你先挨打。' }
    ] },
    { glyph: '掩', title: '随时找能挡子弹的硬掩体', sources: [
      { tone: 'coach', badge: '教练', text: 'CoD Narco（前世界第一，现教练）：「我总跟你们说什么？要随时有掩体。」' },
      { tone: 'editor', badge: '攻略编辑', text: 'CODM 社区《决赛圈如何选择好的地形》（2021）：房区占楼、备好投掷物；平原先找岩石、树木、草垛。' }
    ] },
    { glyph: '退', title: '先想好退路，再选怎么打', sources: [
      { tone: 'third', badge: '第三方攻略', text: 'Shokadezz：好位置是你能安全离开的位置，不只是能开枪的位置。' },
      { tone: 'third', badge: '第三方攻略', text: 'AstroBoost：合格的决赛圈点位要满足：硬掩体、能看过进圈路线、有退路。' }
    ] },
    { glyph: '角', title: '背靠一边，少防几个方向', sources: [
      { tone: 'editor', badge: '攻略编辑', text: '九游《使命战场跑圈思路》（2021）：沿着安全区边缘走，能避免腹背受敌。' },
      { tone: 'cast', badge: '现场解说', text: 'WRS 赛场（自动字幕）：你夹在从几个方向转出来的队伍中间……这条转移动得越晚，越难走。' }
    ] },
    { glyph: '先', title: '先到的人挑位置', sources: [
      { tone: 'third', badge: '第三方攻略', text: 'Shokadezz：先到能挑掩体；后到要穿过空地，被先到的人盯着。' },
      { tone: 'third', badge: '第三方复盘', text: 'GG Clan 看 DiazBiffle：毒还没推就提前转上高点，「已经站在下一场战斗必然发生的地方」。' }
    ] }
  ];
  const LEGEND = [
    { tone: 'coach', badge: '教练', what: '教练／前选手做教学' },
    { tone: 'cast', badge: '现场解说', what: '职业比赛转播' },
    { tone: 'third', badge: '第三方攻略', what: '写图文／做视频的人' },
    { tone: 'editor', badge: '攻略编辑', what: 'CODM 社区' }
  ];
  const TERRAIN = [
    { name: '房区', en: 'BUILDING', text: '占一栋能退出的楼，守楼梯和入口，备好投掷物。别乱破窗、乱走动，别主动先开第一枪。' },
    { name: '坡地', en: 'SLOPE', text: '先抢坡上拿视野，同时防反斜坡——那是背向敌人、能挡视线的那面山坡。' },
    { name: '平原', en: 'OPEN', text: '掩体最要紧：岩石、树木、草垛。队友分开站；要转移，先封烟。' }
  ];
  const WATCH = [
    { n: '01', lead: '白圈刚刷：', text: '他第一秒去哪？立刻转点、叫车，还是继续搜？' },
    { n: '02', lead: '落位之后：', text: '他面朝哪、守哪条路？谁看背后？' },
    { n: '03', lead: '圈再刷走：', text: '他怎么退？提前留了车、烟，还是第二条路？' }
  ];
  const NO_PLAYER_NOTE = '为什么没有“选手原话”这一栏？沈知白没找到 CODM 选手直接讲这五条选点的原话。MVP SecreGIZY 的公开原话讲的是每天训练和心态——沈知白不把它硬安到这五条上。五条里标“第三方复盘”的，是别人看选手直播写的，不是选手自己说的。';
  const REF_NOTE = '参考：CODM 社区《决赛圈如何选择好的地形》（2021）；九游《利用地形建立优势》《使命战场跑圈思路》（2021）；Shokadezz《Intermediate Warzone》、AstroBoost《Warzone 决赛圈攻略》、GG Clan《DiazBiffle 直播复盘》（2026）。战区资料只借判断方法，数值不能套到 CODM；自动字幕为节选大意。';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function pointsHtml() {
    return `
    <div class="points-page">
      <div class="eyebrow"><span class="eyedot"></span><span>CODM · 使命战场 · 站位卡</span><span class="eyebrow-right">FIELD CARD 02</span></div>
      <h1>优势五点</h1>
      <div class="subtitle">高 · 掩 · 退 · 角 · 先</div>
      <p class="tagline">五条建议都有出处：先看是谁说的，再记住怎么站。</p>
      <div class="byline"><span>发起 · 星绒</span><span>整理 · 沈知白</span><span>2026-12-26</span></div>

      <div class="howto">${LEGEND.map((x) => `<div class="hw"><span class="tag ${x.tone}">${esc(x.badge)}</span><span>${esc(x.what)}</span></div>`).join('')}</div>

      <div class="panel">
        <div class="phead"><span class="ptitle">五条优势点</span><span class="hint">每条都标了出处</span></div>
        ${POINTS.map((p) => `<div class="point"><div class="pglyph">${esc(p.glyph)}</div><div class="pmain"><div class="ptitle3">${esc(p.title)}</div>${p.sources.map((s) => `<div class="psrc"><span class="tag ${s.tone}">${esc(s.badge)}</span><span class="srctext">${esc(s.text)}</span></div>`).join('')}</div></div>`).join('')}
      </div>

      <div class="note2">${esc(NO_PLAYER_NOTE)}</div>

      <div class="sect2">三种地形，一眼看 <span class="sen2">TERRAIN</span></div>
      ${TERRAIN.map((t) => `<div class="tcard"><div class="th"><span class="tdot"></span><span class="tname">${esc(t.name)}</span><span class="ten">${esc(t.en)}</span></div><div class="tp">${esc(t.text)}</div></div>`).join('')}

      <div class="sect2">看职业录像，只看三下 <span class="sen2">WATCH LIKE THIS</span></div>
      ${WATCH.map((w) => `<div class="watch"><span class="wn">${esc(w.n)}</span><span class="wlead">${esc(w.lead)}</span><span class="wt">${esc(w.text)}</span></div>`).join('')}
      <div class="tip2">看完写一句：<span class="amber2">他选那里，是因为 ______。</span></div>

      <div class="refnote">${esc(REF_NOTE)}</div>
      <div class="footsign"><span>发起 · 星绒　整理 · 沈知白</span><span>2026-12-26 · 优势五点 · 带出处</span></div>
      <div class="comp">左右滑动，或点上方分页 · 网页版不联网</div>
    </div>`;
  }

  function init() {
    const root = document.querySelector('[data-cards-page]');
    if (!root) return;
    const pointsRoot = root.querySelector('#points-root');
    if (pointsRoot) pointsRoot.innerHTML = pointsHtml();

    const sheets = Array.from(root.querySelectorAll('[data-sheet]'));
    const pagerBtns = Array.from(root.querySelectorAll('.pg[data-page]'));
    const prevBtn = root.querySelector('[data-page-prev]');
    const nextBtn = root.querySelector('[data-page-next]');
    const hint = root.querySelector('[data-deck-hint]');
    const deck = root.querySelector('[data-deck]');
    let page = 0;

    function setPage(next) {
      page = Math.max(0, Math.min(1, Number(next) || 0));
      sheets.forEach((s) => { s.hidden = Number(s.dataset.sheet) !== page; });
      pagerBtns.forEach((b) => {
        const on = Number(b.dataset.page) === page;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      if (prevBtn) prevBtn.disabled = page === 0;
      if (nextBtn) nextBtn.disabled = page === 1;
      if (hint) hint.textContent = page === 0 ? '1 / 2 · 右滑看优势五点' : '2 / 2 · 左滑回出发时刻';
      const target = root.querySelector('.card-pager');
      if (target && window.scrollY > target.offsetTop) window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
    }

    pagerBtns.forEach((b) => b.addEventListener('click', () => setPage(Number(b.dataset.page))));
    if (prevBtn) prevBtn.addEventListener('click', () => setPage(0));
    if (nextBtn) nextBtn.addEventListener('click', () => setPage(1));

    let swipe = null;
    if (deck) {
      deck.addEventListener('touchstart', (e) => {
        const t = e.touches && e.touches[0];
        swipe = t ? { x: t.clientX, y: t.clientY } : null;
      }, { passive: true });
      deck.addEventListener('touchend', (e) => {
        const st = swipe; swipe = null;
        const t = e.changedTouches && e.changedTouches[0];
        if (!st || !t) return;
        const dx = t.clientX - st.x, dy = t.clientY - st.y;
        if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          if (dx < 0) setPage(page + 1); else setPage(page - 1);
        }
      }, { passive: true });
      deck.addEventListener('touchcancel', () => { swipe = null; }, { passive: true });
    }

    setPage(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
