const escapeHtml = (text = '') => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

export function renderContentManager(userContent) {
  return `<section class="settings-section">
    <div class="section-title"><div><span class="eyebrow">内容管理器</span><h2>哈利的专属内容</h2></div></div>
    <p class="muted">这里添加的内容只保存在当前设备，可以随时导出备份。</p>
    <div class="manager-actions">
      <button class="secondary" data-manager-action="new-deck">＋ 新建字卡组</button>
      <button class="secondary" data-manager-action="new-story">＋ 新建绘本</button>
      <button class="secondary" data-manager-action="export">导出内容包</button>
      <label class="secondary file-button">导入内容包<input id="content-import" type="file" accept="application/json,.json" /></label>
    </div>
    <div class="content-list">
      ${userContent.flashcardDecks.map((deck) => `<article><span>🀄</span><div><strong>${escapeHtml(deck.deckName)}</strong><small>${deck.cards.length} 张字卡</small></div><button class="icon-button danger" data-delete-content="deck" data-content-id="${escapeHtml(deck.deckId)}" aria-label="删除${escapeHtml(deck.deckName)}">×</button></article>`).join('')}
      ${userContent.stories.map((story) => `<article><span>${escapeHtml(story.emoji || '📕')}</span><div><strong>${escapeHtml(story.name)}</strong><small>${story.pages.length} 页绘本</small></div><button class="icon-button danger" data-delete-content="story" data-content-id="${escapeHtml(story.storyId)}" aria-label="删除${escapeHtml(story.name)}">×</button></article>`).join('')}
      ${!userContent.flashcardDecks.length && !userContent.stories.length ? '<div class="empty small">还没有自建内容，试着添加一组本周新学的字吧。</div>' : ''}
    </div>
  </section>`;
}

export function deckEditor() {
  return `<div class="editor" data-editor="deck"><label>卡组名称<input name="deckName" placeholder="例如：动物主题字卡" maxlength="30" /></label>
    <div class="editor-heading"><h3>字卡</h3><button class="text-button" data-add-row="card">＋ 添加一张</button></div>
    <div class="editor-rows" id="card-rows">${cardRow()}${cardRow()}</div>
    <button class="primary wide" data-save-editor="deck">保存字卡组</button></div>`;
}

export function cardRow() {
  return `<div class="editor-row card-row"><input aria-label="汉字" name="hz" placeholder="汉字" maxlength="4" /><input aria-label="拼音" name="py" placeholder="拼音" maxlength="20" /><input aria-label="图标" name="emoji" placeholder="emoji" maxlength="4" /><button class="icon-button" data-remove-row aria-label="删除这一行">×</button></div>`;
}

export function storyEditor() {
  return `<div class="editor" data-editor="story"><label>绘本名称<input name="storyName" placeholder="例如：小熊看星星" maxlength="40" /></label>
    <div class="two-fields"><label>封面 emoji<input name="storyEmoji" placeholder="🐻" maxlength="4" /></label><label>一句话介绍<input name="storySubtitle" placeholder="一个温暖的小故事" maxlength="80" /></label></div>
    <div class="editor-heading"><h3>故事页面</h3><button class="text-button" data-add-row="page">＋ 添加一页</button></div>
    <div class="editor-rows" id="page-rows">${pageRow()}${pageRow()}</div>
    <button class="primary wide" data-save-editor="story">保存绘本</button></div>`;
}

export function pageRow() {
  return `<div class="editor-row page-row"><input aria-label="页面图标" name="pageEmoji" placeholder="🌟" maxlength="4" /><input aria-label="拼音" name="pinyin" placeholder="拼音（可选）" maxlength="160" /><textarea aria-label="故事文字" name="hanzi" placeholder="这一页的故事文字" maxlength="220"></textarea><button class="icon-button" data-remove-row aria-label="删除这一页">×</button></div>`;
}
