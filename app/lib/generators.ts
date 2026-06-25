import type { Factor, ExclusionRule, TestCase, GenerationStrategy } from '../types'

export const STRATEGY_LABELS: Record<GenerationStrategy, string> = {
  'all-combinations': '全組み合わせ',
  pairwise: 'ペアワイズ（準備中）',
  orthogonal: '直交表（準備中）',
}

function cartesianProduct<T>(arrays: T[][]): T[][] {
  return arrays.reduce<T[][]>(
    (acc, arr) => acc.flatMap((combo) => arr.map((item) => [...combo, item])),
    [[]]
  )
}

function allCombinations(factors: Factor[], exclusionRules: ExclusionRule[]): TestCase[] {
  const active = factors.filter((f) => f.levels.length > 0)
  if (active.length === 0) return []

  const levelSets = active.map((f) => f.levels.map((l) => ({ factor: f, level: l })))
  const combos = cartesianProduct(levelSets)

  const filtered = combos.filter(
    (combo) =>
      !exclusionRules.some((rule) =>
        rule.conditions.every((cond) =>
          combo.some((c) => c.factor.id === cond.factorId && c.level.id === cond.levelId)
        )
      )
  )

  return filtered.map((combo, i) => {
    const combination: Record<string, string> = {}
    const combinationLabels: Record<string, string> = {}
    for (const { factor, level } of combo) {
      combination[factor.id] = level.id
      combinationLabels[factor.name] = level.value
    }
    return {
      id: `TC-${String(i + 1).padStart(3, '0')}`,
      combination,
      combinationLabels,
      expectedResult: '',
      notes: '',
      enabled: true,
    }
  })
}

export function generate(
  strategy: GenerationStrategy,
  factors: Factor[],
  exclusionRules: ExclusionRule[]
): TestCase[] {
  // Strategy Pattern: add new strategies here without changing the interface
  switch (strategy) {
    case 'all-combinations':
    case 'pairwise':
    case 'orthogonal':
    default:
      return allCombinations(factors, exclusionRules)
  }
}

export function countCombinations(factors: Factor[]): number {
  return factors.filter((f) => f.levels.length > 0).reduce((acc, f) => acc * f.levels.length, 1)
}
