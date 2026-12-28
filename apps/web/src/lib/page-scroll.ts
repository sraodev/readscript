/**
 * Where a script should be once the page has moved from one part of its track to another (both 0 to 1).
 * Scrolling down brings the end closer and scrolling up the beginning. So the last line is reached together
 * with the end of the track, however far the script had already played by itself.
 */
export function moveWithPage(position: number, end: number, from: number, to: number): number {
  if (to === from) return position;
  return to > from ? end - ((end - position) * (1 - to)) / (1 - from) : (position * to) / from;
}
