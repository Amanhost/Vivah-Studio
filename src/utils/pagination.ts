export function packSections(
  heights: number[],
  gap: number,
  maxHeightForPage: (pageIndex: number) => number,
): number[][] {
  const pages: number[][] = [];
  if (!heights.length) return [[]];
  let pageIndex = 0;
  let used = 0;
  let current: number[] = [];

  heights.forEach((height, index) => {
    const needed = current.length === 0 ? height : height + gap;
    const limit = Math.max(120, maxHeightForPage(pageIndex));
    if (current.length > 0 && used + needed > limit) {
      pages.push(current);
      pageIndex += 1;
      current = [index];
      used = height;
      return;
    }
    current.push(index);
    used += needed;
  });

  if (current.length) pages.push(current);
  return pages.length ? pages : [[]];
}
