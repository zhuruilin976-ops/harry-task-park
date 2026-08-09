import { get, set } from 'idb-keyval';

const STORE_KEY = 'harry-task-park-state-v1';

export const defaultState = {
  points: 0,
  lastResetDate: '',
  tasks: {
    learning: [
      { id: 'reading', title: '阅读 20 分钟', emoji: '📖', points: 3, done: false },
      { id: 'practice', title: '完成今日练习', emoji: '✏️', points: 3, done: false }
    ],
    life: [
      { id: 'tidy', title: '整理自己的物品', emoji: '🧺', points: 2, done: false },
      { id: 'chores', title: '帮家里做一件事', emoji: '🧹', points: 2, done: false }
    ],
    health: [
      { id: 'exercise', title: '运动 30 分钟', emoji: '🏃', points: 3, done: false },
      { id: 'brush', title: '早晚认真刷牙', emoji: '🪥', points: 2, done: false }
    ]
  },
  redeemCost: 30,
  rewardPool: ['周末选一部电影', '和爸爸妈妈玩桌游', '自选一份小点心', '多听一个睡前故事', '获得一枚神秘贴纸'],
  redemptionLog: [],
  userContent: { flashcardDecks: [], stories: [] }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function mergeState(saved = {}) {
  const base = clone(defaultState);
  return {
    ...base,
    ...saved,
    tasks: saved.tasks || base.tasks,
    userContent: {
      flashcardDecks: saved.userContent?.flashcardDecks || [],
      stories: saved.userContent?.stories || []
    }
  };
}

export async function loadState() {
  return mergeState(await get(STORE_KEY));
}

export async function saveState(state) {
  await set(STORE_KEY, state);
  return state;
}

export async function resetAllData() {
  const state = clone(defaultState);
  await saveState(state);
  return state;
}
