function buildQuestion(level) {
  const operations = ['+'];
  if (level.allowSubtract) operations.push('-');
  if (level.allowMultiply) operations.push('×');
  const operator = operations[Math.floor(Math.random() * operations.length)];
  let a;
  let b;
  let answer;
  if (operator === '×') {
    const maxFactor = Math.max(2, level.maxFactor || 9);
    a = 2 + Math.floor(Math.random() * (maxFactor - 1));
    b = 2 + Math.floor(Math.random() * (maxFactor - 1));
    answer = a * b;
  } else if (operator === '-') {
    a = 2 + Math.floor(Math.random() * Math.max(2, level.maxSum - 1));
    b = Math.floor(Math.random() * (a + 1));
    answer = a - b;
  } else {
    a = Math.floor(Math.random() * (level.maxSum + 1));
    b = Math.floor(Math.random() * (level.maxSum - a + 1));
    answer = a + b;
  }
  return { a, b, operator, answer };
}

export function createRound(level, count) {
  return { level, questions: Array.from({ length: count }, () => buildQuestion(level)), current: 0, score: 0, answered: false, selected: null };
}

export function renderMathLevels(config) {
  return `<div class="game-view"><button class="back-button" data-game-back>← 返回学习乐园</button><header class="game-header"><span class="game-kicker">数学挑战</span><h1>今天挑战哪一级？</h1></header><div class="level-list">${config.levels.map((level, index) => `<button class="level-card" data-math-level="${index}"><span>${['🌱','⚡','🚀','🏆'][index % 4]}</span><div><strong>${level.name}</strong><small>${level.allowMultiply ? '加减乘法' : level.allowSubtract ? `加减法 · ${level.maxSum} 以内` : `加法 · ${level.maxSum} 以内`}</small></div><i>开始</i></button>`).join('')}</div></div>`;
}

function optionsFor(answer) {
  const options = new Set([answer]);
  while (options.size < 4) {
    const offset = 1 + Math.floor(Math.random() * 5);
    options.add(Math.max(0, answer + (Math.random() > .5 ? offset : -offset)));
  }
  return [...options].sort(() => Math.random() - .5);
}

export function prepareOptions(round) {
  if (!round.options) round.options = optionsFor(round.questions[round.current].answer);
}

export function renderMathRound(round) {
  if (round.current >= round.questions.length) {
    const perfect = round.score === round.questions.length;
    return `<div class="game-view result-view"><div class="result-icon">${perfect ? '🏆' : '🌟'}</div><span class="game-kicker">挑战完成</span><h1>${round.score} / ${round.questions.length} 题答对</h1><p>${perfect ? '全部答对，太厉害了！' : '每一次练习，都让大脑更有力量。'}</p><button class="primary" data-math-again>再挑战一次</button><button class="secondary" data-game-back>返回学习乐园</button></div>`;
  }
  prepareOptions(round);
  const question = round.questions[round.current];
  return `<div class="game-view math-round"><button class="back-button" data-math-levels>← 选择其他难度</button><div class="game-progress"><span>${round.level.name}</span><strong>${round.current + 1} / ${round.questions.length}</strong></div><div class="progress-track"><i style="width:${(round.current / round.questions.length) * 100}%"></i></div>
    <div class="equation"><span>${question.a}</span><i>${question.operator}</i><span>${question.b}</span><i>=</i><strong>?</strong></div>
    <div class="answer-grid">${round.options.map((option) => `<button data-math-answer="${option}" class="${round.answered ? (option === question.answer ? 'correct' : option === round.selected ? 'wrong' : '') : ''}" ${round.answered ? 'disabled' : ''}>${option}</button>`).join('')}</div>
    <div class="answer-message" aria-live="polite">${round.answered ? (round.selected === question.answer ? '答对啦！🎉' : `正确答案是 ${question.answer}，继续加油！`) : '选出正确答案'}</div>
    ${round.answered ? '<button class="primary wide" data-math-next>下一题</button>' : ''}</div>`;
}
