export function visitStart(count: number, last: number, draw: number) {
  if (count <= 1) return 0;
  if (last >= 0 && last < count && Number.isInteger(last))
    return (last + 1 + Math.floor(draw * (count - 1))) % count;
  return Math.floor(draw * count);
}
export function advance(index: number, direction: 1 | -1, count: number) {
  return (index + direction + count) % count;
}
