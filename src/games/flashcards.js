const escapeHtml = (text = '') => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

export function renderFlashcardPicker(decks) {
  return `<div class="game-view"><button class="back-button" data-game-back>← 返回学习乐园</button><header class="game-header"><span class="game-kicker">识字卡片</span><h1>选一组今天想认识的字</h1></header><div class="deck-grid">${decks.map((deck, index) => `<button class="deck-card" data-open-deck="${index}"><span>${deck.userCreated ? '✨' : '🀄'}</span><strong>${escapeHtml(deck.deckName)}</strong><small>${deck.cards.length} 张卡片${deck.userCreated ? ' · 我的卡组' : ''}</small></button>`).join('')}</div></div>`;
}

export function renderFlashcard(deck, index, revealed = false) {
  const card = deck.cards[index];
  const speechText = `${card.hz}。${card.py || ''}`;
  return `<div class="game-view"><button class="back-button" data-flashcard-picker>← 选择其他卡组</button><div class="game-progress"><span>${escapeHtml(deck.deckName)}</span><strong>${index + 1} / ${deck.cards.length}</strong></div>
    <div class="flashcard ${revealed ? 'revealed' : ''}" id="reveal-card" role="button" tabindex="0" aria-label="${revealed ? '字卡已翻开' : '点按查看拼音'}"><span class="card-emoji">${escapeHtml(card.emoji || '✨')}</span><strong>${escapeHtml(card.hz)}</strong><span class="pinyin">${revealed ? escapeHtml(card.py) : '点一下看看拼音'}</span><button class="voice-button" data-voice-text="${escapeHtml(speechText)}" aria-label="朗读${escapeHtml(card.hz)}">🔊 听一听</button></div>
    <div class="game-controls"><button class="secondary" data-card-nav="prev" ${index === 0 ? 'disabled' : ''}>上一张</button><button class="primary" data-card-nav="next">${index === deck.cards.length - 1 ? '再来一遍' : '下一张'}</button></div></div>`;
}
