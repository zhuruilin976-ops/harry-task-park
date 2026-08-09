import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { loadState, saveState, resetAllData } from './store.js';
import { applyDailyReset } from './dailyReset.js';
import { renderTabs } from './ui/tabs.js';
import { renderTaskGroups } from './ui/taskCard.js';
import { renderShop } from './ui/shop.js';
import { renderParentLock, renderSettings } from './ui/settingsPanel.js';
import { renderContentManager, deckEditor, storyEditor, cardRow, pageRow } from './contentManager/index.js';
import { exportUserContent, readContentFile } from './contentManager/importExport.js';
import { renderFlashcardPicker, renderFlashcard } from './games/flashcards.js';
import { createRound, renderMathLevels, renderMathRound } from './games/mathGame.js';
import { renderStoryShelf, renderStoryPage } from './games/storyReader.js';
import { renderTracePicker, renderTraceCanvas, mountTraceCanvas } from './games/traceGame.js';
import { speak, stopSpeaking } from './speech.js';

const app = document.querySelector('#app');
let state;
let activeTab = 'tasks';
let parentUnlocked = false;
let parentChallenge = makeChallenge();
let game = null;
let contentManifest;
const contentCache = new Map();

const escapeHtml = (text = '') => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

function makeChallenge() {
  const a = 12 + Math.floor(Math.random() * 28);
  const b = 4 + Math.floor(Math.random() * 16);
  return Math.random() > .5
    ? { a, b, operator: '+', answer: a + b }
    : { a: a + b, b, operator: '−', answer: a };
}

function contentUrl(path) {
  return `${import.meta.env.BASE_URL}content/${path}`;
}

async function loadJson(path) {
  if (contentCache.has(path)) return contentCache.get(path);
  const response = await fetch(contentUrl(path));
  if (!response.ok) throw new Error(`无法加载内容：${path}`);
  const data = await response.json();
  contentCache.set(path, data);
  return data;
}

async function getManifest() {
  if (!contentManifest) contentManifest = await loadJson('manifest.json');
  return contentManifest;
}

async function getDecks() {
  const manifest = await getManifest();
  const builtIn = await Promise.all(manifest.flashcardDecks.map((id) => loadJson(`flashcards/${id}.json`)));
  return [...builtIn, ...state.userContent.flashcardDecks.map((deck) => ({ ...deck, userCreated: true }))];
}

async function getStories() {
  const manifest = await getManifest();
  const builtIn = await Promise.all(manifest.stories.map((id) => loadJson(`stories/${id}.json`)));
  return [...builtIn, ...state.userContent.stories.map((story) => ({ ...story, userCreated: true }))];
}

function totalTasks() {
  return Object.values(state.tasks).flat();
}

function header() {
  const tasks = totalTasks();
  const completed = tasks.filter((task) => task.done).length;
  return `<header class="app-header"><a class="brand" href="#" data-tab="tasks" aria-label="回到任务首页"><span>H</span><div><strong>哈利的任务乐园</strong><small>今天也向前一小步</small></div></a><div class="star-counter" aria-label="当前星星数"><span>⭐</span><strong>${state.points}</strong></div></header><div class="daily-strip"><span>今日进度</span><div><i style="width:${tasks.length ? (completed / tasks.length) * 100 : 0}%"></i></div><strong>${completed}/${tasks.length}</strong></div>`;
}

function renderTasks() {
  const hour = new Date().getHours();
  const greeting = hour < 11 ? '早上好' : hour < 18 ? '今天好' : '晚上好';
  const tasks = totalTasks();
  const completed = tasks.filter((task) => task.done).length;
  return `<main class="screen task-screen"><section class="hero"><div><span class="eyebrow">${greeting}，哈利</span><h1>${completed === tasks.length ? '今天的任务全部完成！' : '把今天变成闪闪发光的一天'}</h1><p>${completed === tasks.length ? '你的坚持已经装进星星罐啦。' : '完成一个小目标，就收下一颗成长的星星。'}</p></div><div class="hero-orbit"><div>🚀</div><i></i><b>⭐</b><em>✦</em></div></section><div class="section-title task-title"><div><span class="eyebrow">今日清单</span><h2>从喜欢的任务开始</h2></div><span>${completed} 项完成</span></div>${renderTaskGroups(state.tasks)}</main>`;
}

function renderGamesHome() {
  return `<main class="screen games-screen"><section class="hero compact games-hero"><div><span class="eyebrow">学习乐园</span><h1>玩一玩，今天又会新本领</h1><p>每个小游戏都不计时，慢慢想、开心学。</p></div><div class="hero-badge">🧠</div></section><div class="game-menu"><button data-game="flashcards" class="game-menu-card coral"><span>人</span><div><small>看图认字</small><strong>识字卡片</strong><p>翻一翻，认识新的汉字朋友</p></div><i>→</i></button><button data-game="math" class="game-menu-card blue"><span>8</span><div><small>数字挑战</small><strong>数学练习</strong><p>随机题目，难度跟着你成长</p></div><i>→</i></button><button data-game="stories" class="game-menu-card gold"><span>📕</span><div><small>原创故事</small><strong>绘本时光</strong><p>一页一页读完温暖的小故事</p></div><i>→</i></button><button data-game="trace" class="game-menu-card green"><span>✍</span><div><small>动手写字</small><strong>描红练习</strong><p>用手指沿着笔画慢慢写</p></div><i>→</i></button></div></main>`;
}

function renderGameLoading() {
  return `<main class="screen"><div class="loading-card"><span>✦</span><p>正在打开学习乐园…</p></div></main>`;
}

function renderShell(body) {
  app.innerHTML = `<div class="app-shell">${header()}<div id="screen-content">${body}</div>${renderTabs(activeTab)}</div><div id="toast" role="status" aria-live="polite"></div><div id="modal-root"></div>`;
}

function render() {
  if (game) {
    renderShell(`<main class="screen game-screen">${game.html}</main>`);
    if (game.kind === 'trace-canvas') {
      const clear = mountTraceCanvas(document.querySelector('#trace-canvas'));
      document.querySelector('#clear-trace')?.addEventListener('click', clear);
    }
    return;
  }
  if (activeTab === 'tasks') renderShell(renderTasks());
  else if (activeTab === 'games') renderShell(renderGamesHome());
  else if (activeTab === 'shop') renderShell(renderShop(state));
  else if (parentUnlocked) renderShell(renderSettings(state));
  else renderShell(renderParentLock(parentChallenge));
}

async function persist() {
  await saveState(state);
}

function toast(message, tone = '') {
  const element = document.querySelector('#toast');
  if (!element) return;
  element.className = `show ${tone}`;
  element.textContent = message;
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => { element.className = ''; }, 2600);
}

function openModal(title, body) {
  document.querySelector('#modal-root').innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="${title}"><header><h2>${title}</h2><button class="icon-button" data-close-modal aria-label="关闭">×</button></header>${body}</section></div>`;
  document.querySelector('.modal input')?.focus();
}

function closeModal() {
  document.querySelector('#modal-root').innerHTML = '';
}

async function openFlashcards() {
  renderShell(renderGameLoading());
  try {
    const decks = await getDecks();
    game = { kind: 'flashcard-picker', decks, html: renderFlashcardPicker(decks) };
    render();
  } catch (error) { game = null; render(); toast(error.message, 'error'); }
}

function showCard(deckIndex, cardIndex, revealed = false) {
  const deck = game.decks[deckIndex];
  game = { ...game, kind: 'flashcard', deckIndex, cardIndex, revealed, html: renderFlashcard(deck, cardIndex, revealed) };
  render();
}

async function openMath() {
  renderShell(renderGameLoading());
  try {
    const manifest = await getManifest();
    const config = await loadJson(`math/${manifest.mathLevelSet}.json`);
    game = { kind: 'math-levels', config, html: renderMathLevels(config) };
    render();
  } catch (error) { game = null; render(); toast(error.message, 'error'); }
}

function showMathRound(round) {
  game = { ...game, kind: 'math-round', round, html: renderMathRound(round) };
  render();
}

async function openStories() {
  renderShell(renderGameLoading());
  try {
    const stories = await getStories();
    game = { kind: 'story-shelf', stories, html: renderStoryShelf(stories) };
    render();
  } catch (error) { game = null; render(); toast(error.message, 'error'); }
}

function showStory(storyIndex, pageIndex) {
  game = { ...game, kind: 'story-page', storyIndex, pageIndex, html: renderStoryPage(game.stories[storyIndex], pageIndex) };
  render();
}

async function openTrace() {
  renderShell(renderGameLoading());
  try {
    const manifest = await getManifest();
    const config = await loadJson(`trace/${manifest.traceTargetSet === 'default' ? 'targets' : manifest.traceTargetSet}.json`);
    game = { kind: 'trace-picker', config, html: renderTracePicker(config) };
    render();
  } catch (error) { game = null; render(); toast(error.message, 'error'); }
}

function managerSectionRefresh() {
  const current = document.querySelector('.settings-section:has([data-manager-action])');
  if (current) current.outerHTML = renderContentManager(state.userContent);
}

function slug(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

app.addEventListener('click', async (event) => {
  const tab = event.target.closest('[data-tab]')?.dataset.tab;
  if (tab) { event.preventDefault(); activeTab = tab; game = null; render(); return; }
  if (event.target.closest('[data-game-back]')) { game = null; render(); return; }

  const voiceButton = event.target.closest('[data-voice-text]');
  if (voiceButton) {
    event.preventDefault();
    event.stopPropagation();
    if (speak(voiceButton.dataset.voiceText)) {
      voiceButton.classList.add('speaking');
      window.setTimeout(() => voiceButton.classList.remove('speaking'), 900);
    } else toast('当前设备的浏览器不支持语音朗读', 'error');
    return;
  }

  const taskButton = event.target.closest('[data-task-id]');
  if (taskButton) {
    const task = state.tasks[taskButton.dataset.taskGroup].find((item) => item.id === taskButton.dataset.taskId);
    task.done = !task.done;
    state.points = Math.max(0, state.points + (task.done ? task.points : -task.points));
    await persist(); render(); toast(task.done ? `完成！收下 ${task.points} 颗星 ⭐` : '任务已取消完成'); return;
  }

  if (event.target.closest('#redeem-button')) {
    if (state.points < state.redeemCost || !state.rewardPool.length) return;
    const reward = state.rewardPool[Math.floor(Math.random() * state.rewardPool.length)];
    state.points -= state.redeemCost;
    state.redemptionLog.unshift({ reward, at: new Date().toISOString() });
    await persist(); render();
    openModal('盲盒打开啦！', `<div class="reward-reveal"><span>🎊</span><p>这次抽到的是</p><strong>${escapeHtml(reward)}</strong><button class="primary wide" data-close-modal>收下惊喜</button></div>`);
    return;
  }

  if (event.target.closest('#unlock-parent')) {
    const value = Number(document.querySelector('#parent-answer').value);
    if (value === parentChallenge.answer) { parentUnlocked = true; render(); toast('家长模式已解锁'); }
    else { document.querySelector('#lock-error').textContent = '答案不对，请再算一次。'; document.querySelector('#parent-answer').select(); }
    return;
  }
  if (event.target.closest('#lock-parent')) { parentUnlocked = false; parentChallenge = makeChallenge(); render(); return; }
  if (event.target.closest('[data-close-modal]') || (event.target.classList.contains('modal-backdrop'))) { closeModal(); return; }

  const managerAction = event.target.closest('[data-manager-action]')?.dataset.managerAction;
  if (managerAction === 'new-deck') { openModal('新建字卡组', deckEditor()); return; }
  if (managerAction === 'new-story') { openModal('新建绘本故事', storyEditor()); return; }
  if (managerAction === 'export') { exportUserContent(state.userContent); toast('内容备份已导出'); return; }
  if (event.target.closest('[data-add-row="card"]')) { document.querySelector('#card-rows').insertAdjacentHTML('beforeend', cardRow()); return; }
  if (event.target.closest('[data-add-row="page"]')) { document.querySelector('#page-rows').insertAdjacentHTML('beforeend', pageRow()); return; }
  if (event.target.closest('[data-remove-row]')) { event.target.closest('.editor-row').remove(); return; }

  if (event.target.closest('[data-save-editor="deck"]')) {
    const editor = event.target.closest('.editor');
    const deckName = editor.querySelector('[name="deckName"]').value.trim();
    const cards = [...editor.querySelectorAll('.card-row')].map((row) => ({ hz: row.querySelector('[name="hz"]').value.trim(), py: row.querySelector('[name="py"]').value.trim(), emoji: row.querySelector('[name="emoji"]').value.trim() || '✨' })).filter((card) => card.hz && card.py);
    if (!deckName || !cards.length) { toast('请填写卡组名称和至少一张完整字卡', 'error'); return; }
    state.userContent.flashcardDecks.push({ deckId: slug('my-deck'), deckName, cards });
    await persist(); closeModal(); managerSectionRefresh(); contentCache.clear(); toast('新字卡组保存好啦'); return;
  }
  if (event.target.closest('[data-save-editor="story"]')) {
    const editor = event.target.closest('.editor');
    const name = editor.querySelector('[name="storyName"]').value.trim();
    const emoji = editor.querySelector('[name="storyEmoji"]').value.trim() || '📕';
    const subtitle = editor.querySelector('[name="storySubtitle"]').value.trim();
    const pages = [...editor.querySelectorAll('.page-row')].map((row) => ({ emoji: row.querySelector('[name="pageEmoji"]').value.trim() || emoji, pinyin: row.querySelector('[name="pinyin"]').value.trim(), hanzi: row.querySelector('[name="hanzi"]').value.trim() })).filter((page) => page.hanzi);
    if (!name || !pages.length) { toast('请填写绘本名称和至少一页故事', 'error'); return; }
    state.userContent.stories.push({ storyId: slug('my-story'), name, emoji, subtitle, pages });
    await persist(); closeModal(); managerSectionRefresh(); contentCache.clear(); toast('新绘本保存好啦'); return;
  }

  const deleteButton = event.target.closest('[data-delete-content]');
  if (deleteButton) {
    const type = deleteButton.dataset.deleteContent;
    const key = type === 'deck' ? 'flashcardDecks' : 'stories';
    const idKey = type === 'deck' ? 'deckId' : 'storyId';
    if (window.confirm('确定删除这项自建内容吗？')) {
      state.userContent[key] = state.userContent[key].filter((item) => item[idKey] !== deleteButton.dataset.contentId);
      await persist(); managerSectionRefresh(); contentCache.clear(); toast('内容已删除');
    }
    return;
  }

  if (event.target.closest('#add-reward')) { state.rewardPool.push('新的惊喜奖励'); await persist(); render(); return; }
  const removeReward = event.target.closest('[data-remove-reward]');
  if (removeReward) { state.rewardPool.splice(Number(removeReward.dataset.removeReward), 1); await persist(); render(); return; }
  if (event.target.closest('#reset-data')) {
    if (window.confirm('确定清除所有星星、任务记录和自建内容吗？此操作不能撤销。')) { state = await resetAllData(); applyDailyReset(state); await persist(); parentUnlocked = false; activeTab = 'tasks'; contentCache.clear(); render(); toast('本机数据已恢复初始状态'); }
    return;
  }

  const gameChoice = event.target.closest('[data-game]')?.dataset.game;
  if (gameChoice === 'flashcards') return openFlashcards();
  if (gameChoice === 'math') return openMath();
  if (gameChoice === 'stories') return openStories();
  if (gameChoice === 'trace') return openTrace();

  const deckIndex = event.target.closest('[data-open-deck]')?.dataset.openDeck;
  if (deckIndex !== undefined) { showCard(Number(deckIndex), 0); return; }
  if (event.target.closest('#reveal-card')) { showCard(game.deckIndex, game.cardIndex, true); return; }
  if (event.target.closest('[data-flashcard-picker]')) { game = { ...game, kind: 'flashcard-picker', html: renderFlashcardPicker(game.decks) }; render(); return; }
  const cardDirection = event.target.closest('[data-card-nav]')?.dataset.cardNav;
  if (cardDirection) {
    const deck = game.decks[game.deckIndex];
    const next = cardDirection === 'prev' ? Math.max(0, game.cardIndex - 1) : (game.cardIndex + 1) % deck.cards.length;
    showCard(game.deckIndex, next); return;
  }

  const mathLevel = event.target.closest('[data-math-level]')?.dataset.mathLevel;
  if (mathLevel !== undefined) { showMathRound(createRound(game.config.levels[Number(mathLevel)], game.config.questionsPerRound)); return; }
  if (event.target.closest('[data-math-levels]')) { game = { ...game, kind: 'math-levels', html: renderMathLevels(game.config) }; render(); return; }
  const mathAnswer = event.target.closest('[data-math-answer]')?.dataset.mathAnswer;
  if (mathAnswer !== undefined && !game.round.answered) {
    const round = game.round; round.selected = Number(mathAnswer); round.answered = true;
    if (round.selected === round.questions[round.current].answer) round.score += 1;
    showMathRound(round); return;
  }
  if (event.target.closest('[data-math-next]')) { game.round.current += 1; game.round.answered = false; game.round.selected = null; game.round.options = null; showMathRound(game.round); return; }
  if (event.target.closest('[data-math-again]')) { showMathRound(createRound(game.round.level, game.config.questionsPerRound)); return; }

  const storyIndex = event.target.closest('[data-open-story]')?.dataset.openStory;
  if (storyIndex !== undefined) { showStory(Number(storyIndex), 0); return; }
  if (event.target.closest('[data-story-shelf]')) { game = { ...game, kind: 'story-shelf', html: renderStoryShelf(game.stories) }; render(); return; }
  const storyDirection = event.target.closest('[data-story-nav]')?.dataset.storyNav;
  if (storyDirection) {
    const story = game.stories[game.storyIndex];
    if (storyDirection === 'next' && game.pageIndex === story.pages.length - 1) { game = { ...game, kind: 'story-shelf', html: renderStoryShelf(game.stories) }; render(); toast('一本绘本读完啦！📚'); }
    else showStory(game.storyIndex, storyDirection === 'prev' ? game.pageIndex - 1 : game.pageIndex + 1);
    return;
  }

  if (event.target.closest('[data-trace-picker]')) { game = { ...game, kind: 'trace-picker', html: renderTracePicker(game.config) }; render(); return; }
  const traceTarget = event.target.closest('[data-trace-target]')?.dataset.traceTarget;
  if (traceTarget !== undefined) { const target = game.config.targets[Number(traceTarget)]; game = { ...game, kind: 'trace-canvas', target, html: renderTraceCanvas(target) }; render(); }
});

app.addEventListener('change', async (event) => {
  if (event.target.matches('[data-task-field]')) {
    const task = state.tasks[event.target.dataset.group].find((item) => item.id === event.target.dataset.id);
    if (event.target.dataset.taskField === 'title') task.title = event.target.value.trim() || task.title;
    else task.points = Math.max(1, Math.min(20, Number(event.target.value) || task.points));
    await persist(); toast('任务设置已保存');
  } else if (event.target.matches('#redeem-cost')) {
    state.redeemCost = Math.max(1, Number(event.target.value) || 30); await persist(); toast('兑换星星数已保存');
  } else if (event.target.matches('[data-reward-index]')) {
    state.rewardPool[Number(event.target.dataset.rewardIndex)] = event.target.value.trim() || '神秘奖励'; await persist(); toast('奖励已保存');
  } else if (event.target.matches('#content-import')) {
    try {
      const imported = await readContentFile(event.target.files[0]);
      const merge = (current, incoming, key) => [...new Map([...current, ...incoming].map((item) => [item[key], item])).values()];
      state.userContent.flashcardDecks = merge(state.userContent.flashcardDecks, imported.flashcardDecks, 'deckId');
      state.userContent.stories = merge(state.userContent.stories, imported.stories, 'storyId');
      await persist(); managerSectionRefresh(); contentCache.clear(); toast('内容包导入成功');
    } catch (error) { toast(`导入失败：${error.message}`, 'error'); }
  }
});

app.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.target.matches('#parent-answer')) document.querySelector('#unlock-parent')?.click();
  if (event.key === 'Enter' && event.target.matches('#reveal-card')) showCard(game.deckIndex, game.cardIndex, true);
  if (event.key === 'Escape') closeModal();
});

window.addEventListener('pagehide', stopSpeaking);

async function init() {
  state = await loadState();
  if (applyDailyReset(state)) await persist();
  render();
  registerSW({
    immediate: true,
    onOfflineReady() { toast('离线模式已准备好'); },
    onNeedRefresh() { toast('发现新版本，下次打开自动更新'); }
  });
}

init().catch((error) => {
  app.innerHTML = `<div class="fatal"><span>🛠️</span><h1>乐园暂时没打开</h1><p>${error.message}</p><button onclick="location.reload()">重新试试</button></div>`;
});
