/** Plays the site music from public/. */
export function createSound() {
  const a = new Audio('/gotmusic.mp3');
  a.loop = true;
  a.volume = 0.55;
  return { play() { return a.play(); }, stop() { a.pause(); }, dispose() { a.pause(); a.src = ''; } };
}
