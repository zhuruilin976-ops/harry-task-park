export const taskGroups = {
  learning: { title: '学习成长', icon: '📚', color: 'violet' },
  life: { title: '生活本领', icon: '🏠', color: 'orange' },
  health: { title: '健康能量', icon: '🌱', color: 'green' }
};

export function renderTaskGroups(tasks) {
  return Object.entries(taskGroups).map(([key, group]) => {
    const items = tasks[key] || [];
    const count = items.filter((task) => task.done).length;
    return `<section class="task-group ${group.color}">
      <header><div><span class="group-icon">${group.icon}</span><h2>${group.title}</h2></div><span class="progress-pill">${count}/${items.length}</span></header>
      <div class="task-list">${items.map((task) => `
        <button class="task-card ${task.done ? 'done' : ''}" data-task-group="${key}" data-task-id="${task.id}" aria-pressed="${task.done}">
          <span class="task-emoji">${task.emoji}</span>
          <span class="task-title">${task.title}</span>
          <span class="task-points">${task.done ? '已完成' : `+${task.points} ⭐`}</span>
          <span class="check">${task.done ? '✓' : ''}</span>
        </button>`).join('')}</div>
    </section>`;
  }).join('');
}
