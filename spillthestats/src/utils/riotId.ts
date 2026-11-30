export function normalizeRiotId(value: string): string | null {
  const riotId = value.trim();
  const separator = riotId.lastIndexOf("#");
  if (separator <= 0 || separator === riotId.length - 1) return null;

  const gameName = riotId.slice(0, separator).trim();
  const tagLine = riotId.slice(separator + 1).trim();
  if (gameName.length < 1 || gameName.length > 16 || tagLine.length < 1 || tagLine.length > 5) {
    return null;
  }

  return `${gameName}#${tagLine}`;
}
