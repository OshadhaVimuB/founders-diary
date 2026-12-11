// Streaming pace like a chat assistant, shared by the meeting UI and the server
export const WPS = 10;

export const wordsOf = (text: string) =>
  text.split(/(\s+)/).filter((w) => w.trim());

// Pause before a seat starts typing, longer for longer messages
export const thinkMs = (text: string) =>
  Math.round(Math.min(900, 400 + wordsOf(text).length * 5));

const pauseAfter = (word: string) =>
  /[.?!]$/.test(word) ? 120 : /[,;:]$/.test(word) ? 50 : 0;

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
  return Math.max(40, base + jitter + pauseAfter(word));
}
