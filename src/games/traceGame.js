const escapeHtml = (text = '') => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

export function renderTracePicker(config) {
  const renderTargets = (targets) => `<div class="target-grid">${targets.map((target) => {
    const index = config.targets.indexOf(target);
    return `<button data-trace-target="${index}" class="${target.type === 'number' ? 'number-target' : ''}"><strong>${escapeHtml(target.hz)}</strong><span>${escapeHtml(target.py)}</span></button>`;
  }).join('')}</div>`;
  const characters = config.targets.filter((target) => target.type !== 'number');
  const numbers = config.targets.filter((target) => target.type === 'number');
  return `<div class="game-view"><button class="back-button" data-game-back>← 返回学习乐园</button><header class="game-header"><span class="game-kicker">描红练习</span><h1>选一个字或数字，用手指描一描</h1></header><section class="target-section"><h2>汉字</h2>${renderTargets(characters)}</section>${numbers.length ? `<section class="target-section"><h2>数字</h2>${renderTargets(numbers)}</section>` : ''}</div>`;
}

export function renderTraceCanvas(target) {
  const targetName = target.type === 'number' ? '数字' : '汉字';
  return `<div class="game-view trace-view"><button class="back-button" data-trace-picker>← 换一个字或数字</button><div class="game-progress"><span>描红练习 · ${targetName}</span><strong>${escapeHtml(target.py)}</strong></div><div class="trace-board"><span aria-hidden="true">${escapeHtml(target.hz)}</span><canvas id="trace-canvas" width="640" height="640" aria-label="在这里描写${targetName}${escapeHtml(target.hz)}"></canvas></div><div class="game-controls"><button class="secondary" id="clear-trace">擦掉重写</button><button class="primary" data-trace-picker>完成啦</button></div><p class="trace-tip">沿着浅色${targetName}的笔画，用手指慢慢写。</p></div>`;
}

export function mountTraceCanvas(canvas) {
  const context = canvas.getContext('2d');
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = '#ef6b63';
  context.lineWidth = 22;
  let drawing = false;
  const position = (event) => {
    const rect = canvas.getBoundingClientRect();
    const source = event.touches?.[0] || event;
    return { x: (source.clientX - rect.left) * (canvas.width / rect.width), y: (source.clientY - rect.top) * (canvas.height / rect.height) };
  };
  const start = (event) => {
    event.preventDefault();
    drawing = true;
    const point = position(event);
    context.beginPath();
    context.moveTo(point.x, point.y);
  };
  const move = (event) => {
    if (!drawing) return;
    event.preventDefault();
    const point = position(event);
    context.lineTo(point.x, point.y);
    context.stroke();
  };
  const stop = () => { drawing = false; };
  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop, { once: false });
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', stop);
  return () => context.clearRect(0, 0, canvas.width, canvas.height);
}
