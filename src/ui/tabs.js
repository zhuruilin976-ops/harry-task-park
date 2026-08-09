const tabs = [
  { id: 'tasks', label: '任务', icon: '✓' },
  { id: 'games', label: '学习', icon: '✦' },
  { id: 'shop', label: '盲盒', icon: '◈' },
  { id: 'settings', label: '家长', icon: '⚙' }
];

export function renderTabs(active) {
  return `<nav class="tabbar" aria-label="主导航">${tabs.map((tab) => `
    <button class="tab ${active === tab.id ? 'active' : ''}" data-tab="${tab.id}" aria-current="${active === tab.id ? 'page' : 'false'}">
      <span class="tab-icon">${tab.icon}</span><span>${tab.label}</span>
    </button>`).join('')}</nav>`;
}
