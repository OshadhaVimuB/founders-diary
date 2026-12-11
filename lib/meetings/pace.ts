// Human typing pace, shared by the meeting UI and the orchestrator
export const WPS = 4;

export const wordsOf = (text: string) =>
  text.split(/(\s+)/).filter((w) => w.trim());

// Pause before a seat starts typing, longer for longer messages
export const thinkMs = (text: string) =>
  Math.round(Math.min(1800, 700 + wordsOf(text).length * 15));

const pauseAfter = (word: string) =>
  /[.?!]$/.test(word) ? 260 : /[,;:]$/.test(word) ? 120 : 0;

// Average typing time without jitter, used by the server to stay in step
export const typeMs = (text: string) =>
  Math.round(
    wordsOf(text).reduce((ms, w) => ms + 1000 / WPS + pauseAfter(w), 0),
  );

// Time the client takes to show one message from start to finish
export const revealMs = (text: string) => thinkMs(text) + typeMs(text) + 200;

// Delay before showing the next word, with pauses after punctuation
export function wordDelay(word: string) {
  const base = 1000 / WPS;
  const jitter = (Math.random() - 0.5) * base * 0.5;
  return Math.max(60, base + jitter + pauseAfter(word));
}
