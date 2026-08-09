const escapeHtml = (text = '') => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

export function renderStoryShelf(stories) {
  return `<div class="game-view"><button class="back-button" data-game-back>← 返回学习乐园</button><header class="game-header"><span class="game-kicker">绘本时光</span><h1>今晚想走进哪个故事？</h1></header><div class="story-grid">${stories.map((story, index) => `<button class="story-cover" data-open-story="${index}"><span>${escapeHtml(story.emoji || '📕')}</span><strong>${escapeHtml(story.name)}</strong><small>${escapeHtml(story.subtitle || `${story.pages.length} 页原创故事`)}</small>${story.userCreated ? '<i>我的绘本</i>' : ''}</button>`).join('')}</div></div>`;
}

export function renderStoryPage(story, index) {
  const page = story.pages[index];
  const speechText = `${page.hanzi}。`;
  return `<div class="game-view reader"><button class="back-button" data-story-shelf>← 回到绘本架</button><div class="game-progress"><span>${escapeHtml(story.name)}</span><strong>${index + 1} / ${story.pages.length}</strong></div>
    <article class="story-page"><div class="story-scene">${escapeHtml(page.emoji || story.emoji || '✨')}</div><p class="story-pinyin">${escapeHtml(page.pinyin || '')}</p><p class="story-hanzi">${escapeHtml(page.hanzi)}</p><button class="voice-button" data-voice-text="${escapeHtml(speechText)}" aria-label="朗读这一页">🔊 朗读这一页</button></article>
    <div class="game-controls"><button class="secondary" data-story-nav="prev" ${index === 0 ? 'disabled' : ''}>上一页</button><button class="primary" data-story-nav="next">${index === story.pages.length - 1 ? '读完啦' : '下一页'}</button></div></div>`;
}
