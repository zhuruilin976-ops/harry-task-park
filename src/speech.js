const DEFAULT_OPTIONS = {
  lang: 'zh-CN',
  rate: 0.82,
  pitch: 1.05,
  volume: 1
};

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function speak(text, options = {}) {
  if (!speechSupported()) return false;
  const value = String(text || '').trim();
  if (!value) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(value);
  Object.assign(utterance, { ...DEFAULT_OPTIONS, ...options });
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}
