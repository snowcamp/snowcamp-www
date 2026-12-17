/**
 * Splits `items` into balanced rows of at most `maxCols` items: 7 items with
 * at most 6 per row give rows of 4 and 3, not 6 and 1.
 */
export const toRows = (items, maxCols) => {
  const rowCount = Math.ceil(items.length / maxCols);
  const cols = Math.ceil(items.length / rowCount);
  const rows = [];
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols));
  }
  return { rows, cols };
};
