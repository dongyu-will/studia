/**
 * Resolves the next enabled tab index for horizontal WAI-ARIA `tablist` navigation.
 * Returns `null` when the key does not navigate tabs or no enabled tab exists.
 */
export function resolveNextTabIndex(
  items: readonly { disabled?: boolean }[],
  currentIndex: number,
  key: string,
): number | null {
  const count = items.length;
  if (count === 0 || items.every((item) => item.disabled)) {
    return null;
  }

  const findEnabledFrom = (start: number, step: 1 | -1): number | null => {
    for (let offset = 0; offset < count; offset += 1) {
      const idx = (((start + offset * step) % count) + count) % count;
      if (!items[idx]?.disabled) {
        return idx;
      }
    }
    return null;
  };

  if (key === "ArrowRight") {
    const start = currentIndex >= 0 ? currentIndex + 1 : 0;
    return findEnabledFrom(start, 1);
  }
  if (key === "ArrowLeft") {
    const start = currentIndex >= 0 ? currentIndex - 1 : count - 1;
    return findEnabledFrom(start, -1);
  }
  if (key === "Home") {
    return findEnabledFrom(0, 1);
  }
  if (key === "End") {
    return findEnabledFrom(count - 1, -1);
  }
  return null;
}
