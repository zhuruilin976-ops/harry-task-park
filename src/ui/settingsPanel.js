import { renderContentManager } from '../contentManager/index.js';
import { taskGroups } from './taskCard.js';

const escapeHtml = (text = '') => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

export function renderParentLock(challenge) {
  return `<main class="screen parent-lock"><div class="lock-card"><div class="lock-icon">🔐</div><span class="eyebrow">家长模式</span><h1>请家长完成口算</h1><p>设置和内容管理需要大人帮忙。</p><div class="math-lock"><strong>${challenge.a} ${challenge.operator} ${challenge.b} = ?</strong><input id="parent-answer" type="number" inputmode="numeric" autocomplete="off" aria-label="口算答案" /><button class="primary" id="unlock-parent">进入家长模式</button></div><p class="lock-error" id="lock-error" aria-live="polite"></p></div></main>`;
}

export function renderSettings(state) {
  return `<main class="screen settings-screen"><section class="hero compact"><div><span class="eyebrow">家长模式</span><h1>一起安排成长节奏</h1><p>修改任务与奖励，管理哈利的学习内容。</p></div><button class="secondary light" id="lock-parent">退出家长模式</button></section>
    <section class="settings-section"><div class="section-title"><div><span class="eyebrow">每日任务</span><h2>任务与星星</h2></div></div>
      <div class="settings-tasks">${Object.entries(taskGroups).map(([key, group]) => `<div class="settings-group"><h3>${group.icon} ${group.title}</h3>${(state.tasks[key] || []).map((task) => `<div class="setting-task"><input data-task-field="title" data-group="${key}" data-id="${task.id}" value="${escapeHtml(task.title)}" aria-label="任务名称" maxlength="40" /><input class="points-input" data-task-field="points" data-group="${key}" data-id="${task.id}" type="number" value="${task.points}" min="1" max="20" aria-label="任务星星数" /><span>⭐</span></div>`).join('')}</div>`).join('')}</div>
    </section>
    <section class="settings-section"><div class="section-title"><div><span class="eyebrow">盲盒设置</span><h2>奖励池</h2></div></div>
      <label>每次兑换需要的星星<input id="redeem-cost" type="number" min="1" max="999" value="${state.redeemCost}" /></label>
      <div class="reward-editor">${state.rewardPool.map((reward, index) => `<div><input data-reward-index="${index}" value="${escapeHtml(reward)}" maxlength="60" aria-label="奖励内容" /><button class="icon-button" data-remove-reward="${index}" aria-label="删除奖励">×</button></div>`).join('')}</div>
      <button class="text-button" id="add-reward">＋ 添加一个奖励</button>
    </section>
    ${renderContentManager(state.userContent)}
    <section class="settings-section danger-zone"><h2>数据管理</h2><p class="muted">清除后，星星、完成记录和自建内容都会恢复初始状态。</p><button class="danger-button" id="reset-data">清除本机全部数据</button></section>
  </main>`;
}
