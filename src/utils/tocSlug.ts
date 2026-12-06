export const generateHierarchicalSlug = (
  level: keyof typeof headingLevels,
  headingLevels: Record<string, number>,
): string => {
  headingLevels[level] += 1

  // resetLowerLevels logic
  const levels = Object.keys(headingLevels)
  const startIndex = levels.indexOf(level) + 1
  for (const key of levels.slice(startIndex)) {
    headingLevels[key] = 0
  }

  return Object.values(headingLevels)
    .slice(0, startIndex)
    .join('-')
}
