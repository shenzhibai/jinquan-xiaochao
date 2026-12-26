/* 最晚出发时刻 · 网页版共用计算卡（秒数版 / 距离版） */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', api.mountAll);
    else api.mountAll();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TIME_STEPS = [
    { n: '01', title: '蓝边压到我', text: '看小地图，蓝圈扫到你脚下还要几秒。不是「整圈缩完」的倒计时。' },
    { n: '02', title: '路线耗时', text: '按你能走的路线估：绕掩体、走安全的一侧。直线距离不算数。跑步、载具、技能分开算。' },
    { n: '03', title: '余量', text: '留给被打断、绕路，还有到了之后占位置。默认 10 秒是沈知白给的经验值，可以改。' }
  ];
  const DIST_STEPS = [
    { n: '01', title: '蓝边离我', text: '看小地图，蓝边到你脚下还有多少米。不是白圈到你的距离，也不是整圈缩完的倒计时。' },
    { n: '02', title: '路线距离', text: '按你要走的路线量：绕掩体、走安全的一侧。直线距离不算数。' },
    { n: '03', title: '只当参考线', text: '这个版本只比距离，不换算秒。蓝边速度和你跑速不同，真正出发以当局读秒为准。' }
  ];
  const WAIT_LIST = ['离白圈近，几步就到', '身边有掩体，也有退路', '这一段不用过桥、山口、开阔地'];
  const EARLY_LIST = ['离白圈远，或蓝边快扫到了', '路要过桥、山口、开阔地', '没车、缺掩体、护甲血量不满', '白圈刷在远处，路线正对你'];
  const PRO_MOVES = [
    { k: 'STEP 01 / LANDING', title: '算落点，不只算进圈', text: '先到的队已经把高点和房区占好了。你要算的是：到了以后站哪里、从哪边看。' },
    { k: 'STEP 02 / RECALC', title: '白圈一刷就重算', text: '人少了、枪响了、队友倒了，答案也要跟着变。上一圈的答案不能留到这一圈。' }
  ];

  function fmt(n) {
    const r = Math.round(n * 10) / 10;
    return (Number.isInteger(r) ? String(r) : r.toFixed(1)).replace('-', '−');
  }

  function timeResult(zoneRaw, travelRaw, bufferRaw) {
    const a = String(zoneRaw == null ? '' : zoneRaw).trim();
    const b = String(travelRaw == null ? '' : travelRaw).trim();
    const c = String(bufferRaw == null ? '' : bufferRaw).trim();
    const zone = a === '' ? null : Number(a);
    const travel = b === '' ? null : Number(b);
    const buffer = c === '' ? null : Number(c);
    const ok = [zone, travel, buffer].every((n) => n !== null && Number.isFinite(n) && n >= 0);
    if (!ok) {
      return {
        rState: 'empty', rLabel: '填上三个数，沈知白帮你算', rMode: 'STANDBY', rNum: '待命', rUnit: '',
        rSub: '单位都是「秒」，可以点右上角「填示例」。', rWide: false, slack: null
      };
    }
    const slack = zone - travel - buffer;
    if (slack <= 0) {
      return {
        rState: 'fired', rLabel: '最晚出发时刻到了', rMode: 'GO NOW', rNum: '现在就走', rUnit: '',
        rSub: fmt(zone) + ' − ' + fmt(travel) + ' − ' + fmt(buffer) + ' = ' + fmt(slack) + ' 秒 → 别等，按路线进圈',
        rWide: true, slack: slack
      };
    }
    const calm = slack > 10;
    return {
      rState: calm ? 'ok' : 'hurry', rLabel: calm ? '现在起，还能等' : '快动身了，还能等',
      rMode: calm ? 'ON SCHEDULE' : 'HURRY UP', rNum: fmt(slack), rUnit: '秒',
      rSub: fmt(zone) + ' − ' + fmt(travel) + ' − ' + fmt(buffer) + ' = ' + fmt(slack) + ' 秒',
      rWide: false, slack: slack
    };
  }

  function distResult(edgeRaw, routeRaw) {
    const a = String(edgeRaw == null ? '' : edgeRaw).trim();
    const b = String(routeRaw == null ? '' : routeRaw).trim();
    if (a === '' || b === '') {
      return {
        rState: 'empty', rLabel: '填上两个距离，沈知白帮你比', rMode: 'STANDBY', rNum: '待命', rUnit: '',
        rSub: '只看距离差，不换算秒数。可以点右上角「填示例」。', rWide: false
      };
    }
    const edge = Number(a), route = Number(b);
    if (!Number.isFinite(edge) || !Number.isFinite(route) || edge < 0 || route < 0) {
      return { rState: 'empty', rLabel: '填上两个距离，沈知白帮你比', rMode: 'STANDBY', rNum: '待命', rUnit: '', rSub: '只看距离差，不换算秒数。可以点右上角「填示例」。', rWide: false };
    }
    const margin = edge - route;
    const expr = fmt(edge) + ' − ' + fmt(route) + ' = ' + fmt(margin) + ' 米';
    if (margin <= 0) {
      return { rState: 'fired', rLabel: '距离已经不够', rMode: 'MOVE NOW', rNum: '现在就走', rUnit: '', rSub: expr + ' → 别等，按路线进圈。', rWide: true };
    }
    return { rState: 'ok', rLabel: '纸面上的距离余量', rMode: 'DISTANCE LEFT', rNum: fmt(margin), rUnit: '米', rSub: expr + '。只是距离差，不是秒数。', rWide: false };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function stepsHtml(steps) {
    return steps.map((s) => `<div class="step"><div class="sn">${escapeHtml(s.n)}</div><div class="st">${escapeHtml(s.title)}</div><div class="sp">${escapeHtml(s.text)}</div></div>`).join('');
  }

  function template() {
    return `
    <div class="tc">
      <div class="eyebrow"><span class="eyedot"></span><span>CODM · 使命战场 · FIELD CARD 01</span></div>
      <h1>最晚出发时刻</h1>
      <p class="tagline">先算最晚什么时候动身，再决定怎么进圈。</p>

      <div class="seg" role="tablist" aria-label="计算方式">
        <button type="button" class="segbtn on" data-mode="time" role="tab" aria-selected="true">秒数版</button>
        <button type="button" class="segbtn" data-mode="dist" role="tab" aria-selected="false">距离版</button>
      </div>

      <div class="modeblock" data-mode-panel="time">
        <div class="panel">
          <div class="phead"><span class="ptitle">核心公式</span><span class="pen">ROTATION DEADLINE</span></div>
          <div class="formula"><span class="fg">还能等多久</span><span class="fop"> = </span><span>蓝边压到我</span><span class="fop"> − </span><span>路线耗时</span><span class="fop"> − </span><span>余量</span></div>
          <div class="fnote">算出来 ≤ 0 秒 → <span class="amber">现在就走</span></div>
        </div>

        <div class="panel">
          <div class="phead">
            <span class="ptitle">算一下</span>
            <button type="button" class="link" data-action="example-time">填示例 60 / 35 / 10</button>
          </div>
          <div class="inputs">
            <label class="field"><span class="fl">蓝边压到我</span><span class="box"><input class="inp" type="number" inputmode="decimal" min="0" step="any" value="" placeholder="例 60" data-field="zone" aria-label="蓝边压到我，秒"><span class="u">秒</span></span></label>
            <label class="field"><span class="fl">路线耗时</span><span class="box"><input class="inp" type="number" inputmode="decimal" min="0" step="any" value="" placeholder="例 35" data-field="travel" aria-label="路线耗时，秒"><span class="u">秒</span></span></label>
            <label class="field"><span class="fl">余量</span><span class="box"><input class="inp" type="number" inputmode="decimal" min="0" step="any" value="10" placeholder="例 10" data-field="buffer" aria-label="余量，秒"><span class="u">秒</span></span></label>
          </div>
          <div class="result state-empty" data-result="time" role="status" aria-live="polite">
            <div class="rhead"><span class="rlabel"></span><span class="rmode"></span></div>
            <div class="rmain"><span class="rnum"></span><span class="runit" hidden></span></div>
            <div class="rsub"></div>
          </div>
          <div class="actions">
            <button type="button" class="btn primary" data-action="timer" disabled>开始倒计时</button>
            <button type="button" class="btn ghost" data-action="reset">重置</button>
          </div>
        </div>

        <div class="sect">三个数怎么估 <span class="sen">READ THE CLOCK</span></div>
        ${stepsHtml(TIME_STEPS)}

        <div class="sect">什么时候能晚，什么时候必须早 <span class="sen">CALL IT</span></div>
        <div class="dbox wait">
          <div class="dh"><span class="dtag green">能缓一缓</span><span class="dtitle">贴着圈边再等一会儿</span></div>
          ${WAIT_LIST.map((x) => `<div class="dli">• ${escapeHtml(x)}</div>`).join('')}
        </div>
        <div class="dbox early">
          <div class="dh"><span class="dtag amber">别省时间</span><span class="dtitle">现在就走</span></div>
          ${EARLY_LIST.map((x) => `<div class="dli">• ${escapeHtml(x)}</div>`).join('')}
        </div>

        <div class="sect">职业队多算的两步 <span class="sen">PRO LAYER</span></div>
        ${PRO_MOVES.map((m) => `<div class="move"><div class="mk">${escapeHtml(m.k)}</div><div class="mt">${escapeHtml(m.title)}</div><div class="mp">${escapeHtml(m.text)}</div></div>`).join('')}

        <div class="footnote">
          <div>白圈随机刷新，没人能预测下一圈。这张卡只算一件事：从你现在的位置，最晚什么时候动身。</div>
          <div>不同地图、不同版本的缩圈速度不一样，以当局游戏内提示为准。据官方机制与公开攻略整理，不是官方数据。</div>
        </div>
        <div class="tc-byline"><span>发起 · 星绒</span><span>整理 · 沈知白</span><span>2026-12-26</span></div>
      </div>

      <div class="modeblock" data-mode-panel="dist" hidden>
        <div class="panel">
          <div class="phead"><span class="ptitle">核心公式</span><span class="pen">DISTANCE MARGIN</span></div>
          <div class="formula"><span class="fg">距离余量</span><span class="fop"> = </span><span>蓝边离我</span><span class="fop"> − </span><span>路线距离</span></div>
          <div class="fnote">算出来 ≤ 0 米 → <span class="amber">现在就走</span></div>
          <div class="warn"><span class="warnb">这不是秒数。</span>只比较两段距离。蓝边推进和你跑得不一样快，真正动身还要看当局读秒。</div>
        </div>

        <div class="panel">
          <div class="phead">
            <span class="ptitle">比一下</span>
            <button type="button" class="link" data-action="example-dist">填示例 120 / 80</button>
          </div>
          <div class="inputs">
            <label class="field"><span class="fl">蓝边离我</span><span class="box"><input class="inp" type="number" inputmode="decimal" min="0" step="any" value="" placeholder="例 120" data-field="dEdge" aria-label="蓝边离我，米"><span class="u">米</span></span></label>
            <label class="field"><span class="fl">路线距离</span><span class="box"><input class="inp" type="number" inputmode="decimal" min="0" step="any" value="" placeholder="例 80" data-field="dRoute" aria-label="路线距离，米"><span class="u">米</span></span></label>
          </div>
          <div class="result state-empty" data-result="dist" role="status" aria-live="polite">
            <div class="rhead"><span class="rlabel"></span><span class="rmode"></span></div>
            <div class="rmain"><span class="rnum"></span><span class="runit" hidden></span></div>
            <div class="rsub"></div>
          </div>
          <div class="actions">
            <button type="button" class="btn ghost wide" data-action="clear-dist">清空两个数</button>
          </div>
        </div>

        <div class="sect">两个数怎么量 <span class="sen">READ THE MAP</span></div>
        ${stepsHtml(DIST_STEPS)}

        <div class="footnote">
          <div>距离版只算一件事：蓝边离我 − 路线距离。它是两段距离的差，不是秒数，也不是「还能等多久」。</div>
          <div>蓝边推进速度和你跑得不一样快，距离余量 &gt; 0 不代表一定跑得赢。真正动身，以当局读秒和脚下距离为准。</div>
          <div>白圈随机刷新，没人能预测下一圈。门槛来自公开机制与攻略整理，不是官方数据。</div>
        </div>
        <div class="tc-byline"><span>发起 · 星绒</span><span>整理 · 沈知白</span><span>2026-12-26</span></div>
      </div>
    </div>`;
  }

  function setResult(el, r) {
    el.className = 'result state-' + r.rState;
    el.querySelector('.rlabel').textContent = r.rLabel;
    el.querySelector('.rmode').textContent = r.rMode;
    const main = el.querySelector('.rmain');
    main.classList.toggle('wide', !!r.rWide);
    el.querySelector('.rnum').textContent = r.rNum;
    const unit = el.querySelector('.runit');
    unit.textContent = r.rUnit || '';
    unit.hidden = !r.rUnit;
    el.querySelector('.rsub').textContent = r.rSub;
  }

  function mount(container) {
    if (!container) return null;
    if (container.querySelector(':scope > .tc')) return null;
    container.innerHTML = template();

    const state = { mode: 'time', zone: '', travel: '', buffer: '10', dEdge: '', dRoute: '', timerState: 'idle', timerBtn: '开始倒计时' };
    const timePanel = container.querySelector('[data-mode-panel="time"]');
    const distPanel = container.querySelector('[data-mode-panel="dist"]');
    const timeResultEl = container.querySelector('[data-result="time"]');
    const distResultEl = container.querySelector('[data-result="dist"]');
    const timerBtn = container.querySelector('[data-action="timer"]');
    let timerId = null;
    let endAt = 0;
    let remainingMs = 0;

    const input = (field) => container.querySelector('[data-field="' + field + '"]');

    function clearTimer() {
      if (timerId !== null) { clearInterval(timerId); timerId = null; }
    }

    function refreshTimerButton() {
      const r = timeResult(state.zone, state.travel, state.buffer);
      timerBtn.textContent = state.timerBtn;
      timerBtn.disabled = state.timerState === 'fired' || r.rState === 'empty';
    }

    function refreshTimeStatic() {
      setResult(timeResultEl, timeResult(state.zone, state.travel, state.buffer));
      refreshTimerButton();
    }

    function refreshDistStatic() {
      setResult(distResultEl, distResult(state.dEdge, state.dRoute));
    }

    function stopToIdle() {
      clearTimer();
      state.timerState = 'idle';
      state.timerBtn = '开始倒计时';
    }

    function updateMode() {
      timePanel.hidden = state.mode !== 'time';
      distPanel.hidden = state.mode !== 'dist';
      container.querySelectorAll('.segbtn').forEach((btn) => {
        const on = btn.dataset.mode === state.mode;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    function renderCountdown(leftMs, paused) {
      const secs = Math.max(0, Math.ceil(leftMs / 1000));
      if (secs <= 0) {
        clearTimer();
        state.timerState = 'fired';
        state.timerBtn = '到点了';
        setResult(timeResultEl, {
          rState: 'fired', rLabel: '最晚出发时刻到了', rMode: 'GO NOW', rNum: '现在就走', rUnit: '', rWide: true,
          rSub: '别恋战，按路线进圈。'
        });
        refreshTimerButton();
        return;
      }
      setResult(timeResultEl, {
        rState: secs > 10 ? 'ok' : 'hurry',
        rLabel: paused ? '已暂停 · 距最晚出发还有' : '距最晚出发还有',
        rMode: paused ? 'PAUSED' : 'COUNTDOWN',
        rNum: String(secs), rUnit: '秒',
        rSub: paused ? '按「继续倒计时」接着走。' : '到点就走，别恋战。',
        rWide: false
      });
      state.timerBtn = paused ? '继续倒计时' : '暂停';
      timerBtn.textContent = state.timerBtn;
      timerBtn.disabled = false;
    }

    function tick() {
      const left = Math.max(0, endAt - Date.now());
      remainingMs = left;
      renderCountdown(left, false);
      if (left <= 0) {
        clearTimer();
        state.timerState = 'fired';
        state.timerBtn = '到点了';
        refreshTimerButton();
      }
    }

    container.querySelectorAll('.segbtn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.mode === 'dist' ? 'dist' : 'time';
        if (next === state.mode) return;
        clearTimer();
        state.mode = next;
        state.timerState = 'idle';
        state.timerBtn = '开始倒计时';
        updateMode();
        refreshTimeStatic();
        refreshDistStatic();
      });
    });

    container.querySelectorAll('input[data-field]').forEach((el) => {
      el.addEventListener('input', () => {
        const field = el.dataset.field;
        if (!(field in state)) return;
        state[field] = el.value;
        if (state.mode === 'time') stopToIdle();
        refreshTimeStatic();
        refreshDistStatic();
      });
    });

    const exampleTime = container.querySelector('[data-action="example-time"]');
    exampleTime.addEventListener('click', () => {
      clearTimer();
      state.zone = '60'; state.travel = '35'; state.buffer = '10';
      input('zone').value = '60'; input('travel').value = '35'; input('buffer').value = '10';
      state.timerState = 'idle'; state.timerBtn = '开始倒计时';
      refreshTimeStatic();
    });

    const exampleDist = container.querySelector('[data-action="example-dist"]');
    exampleDist.addEventListener('click', () => {
      state.dEdge = '120'; state.dRoute = '80';
      input('dEdge').value = '120'; input('dRoute').value = '80';
      refreshDistStatic();
    });

    const clearDist = container.querySelector('[data-action="clear-dist"]');
    clearDist.addEventListener('click', () => {
      state.dEdge = ''; state.dRoute = '';
      input('dEdge').value = ''; input('dRoute').value = '';
      refreshDistStatic();
    });

    timerBtn.addEventListener('click', () => {
      if (state.timerState === 'fired') return;
      if (state.timerState === 'idle') {
        const r = timeResult(state.zone, state.travel, state.buffer);
        if (r.rState === 'empty' || r.rState === 'fired') return;
        remainingMs = Math.max(0, Math.round(r.slack * 1000));
        endAt = Date.now() + remainingMs;
        clearTimer();
        state.timerState = 'running'; state.timerBtn = '暂停';
        tick();
        if (state.timerState === 'running' && timerId === null) timerId = setInterval(tick, 200);
      } else if (state.timerState === 'running') {
        remainingMs = Math.max(0, endAt - Date.now());
        clearTimer();
        state.timerState = 'paused'; state.timerBtn = '继续倒计时';
        renderCountdown(remainingMs, true);
      } else if (state.timerState === 'paused') {
        endAt = Date.now() + remainingMs;
        state.timerState = 'running'; state.timerBtn = '暂停';
        clearTimer();
        tick();
        if (state.timerState === 'running' && timerId === null) timerId = setInterval(tick, 200);
      }
    });

    container.querySelector('[data-action="reset"]').addEventListener('click', () => {
      clearTimer();
      state.timerState = 'idle'; state.timerBtn = '开始倒计时';
      refreshTimeStatic();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.timerState === 'running') {
        remainingMs = Math.max(0, endAt - Date.now());
        clearTimer();
        state.timerState = 'paused'; state.timerBtn = '继续倒计时';
        renderCountdown(remainingMs, true);
      }
    });
    window.addEventListener('pagehide', clearTimer);

    updateMode();
    refreshTimeStatic();
    refreshDistStatic();
    return state;
  }

  function mountAll() {
    document.querySelectorAll('[data-timecard]').forEach((el) => mount(el));
  }

  return { TIME_STEPS, DIST_STEPS, WAIT_LIST, EARLY_LIST, PRO_MOVES, fmt, timeResult, distResult, mountAll, mount };
});
