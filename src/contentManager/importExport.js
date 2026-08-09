export function validateUserContent(data) {
  if (!data || typeof data !== 'object') throw new Error('内容包不是有效对象');
  const source = data.userContent || data;
  if (!Array.isArray(source.flashcardDecks) || !Array.isArray(source.stories)) throw new Error('内容包缺少 flashcardDecks 或 stories 数组');
  source.flashcardDecks.forEach((deck) => {
    if (!deck.deckId || !deck.deckName || !Array.isArray(deck.cards)) throw new Error('发现格式不完整的字卡组');
  });
  source.stories.forEach((story) => {
    if (!story.storyId || !story.name || !Array.isArray(story.pages)) throw new Error('发现格式不完整的故事');
  });
  return source;
}

export function exportUserContent(userContent) {
  const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), userContent }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `哈利任务乐园-内容备份-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function readContentFile(file) {
  return validateUserContent(JSON.parse(await file.text()));
}
