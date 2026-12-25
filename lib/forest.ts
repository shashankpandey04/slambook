export function chunkEntriesToForest<T>(entries: T[], perTree = 4): T[][] {
  const trees: T[][] = [];
  for (let i = 0; i < entries.length; i += perTree) {
    trees.push(entries.slice(i, i + perTree));
  }
  return trees;
}