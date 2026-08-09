export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function applyDailyReset(state, today = localDateKey()) {
  if (state.lastResetDate === today) return false;
  Object.values(state.tasks).flat().forEach((task) => { task.done = false; });
  state.lastResetDate = today;
  return true;
}
