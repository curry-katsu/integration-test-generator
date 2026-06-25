import type { Project } from '../types'

export function toJSON(project: Project): string {
  return JSON.stringify(
    {
      project: project.name,
      description: project.description,
      generatedAt: new Date().toISOString(),
      generationStrategy: project.generationStrategy,
      factors: project.factors.map((f) => ({
        name: f.name,
        description: f.description,
        levels: f.levels.map((l) => l.value),
      })),
      testCases: project.testCases
        .filter((tc) => tc.enabled)
        .map((tc) => ({
          id: tc.id,
          combination: tc.combinationLabels,
          expectedResult: tc.expectedResult,
          notes: tc.notes,
        })),
    },
    null,
    2
  )
}

export function toCSV(project: Project): string {
  const rows = project.testCases.filter((tc) => tc.enabled)
  if (rows.length === 0) return ''
  const factorNames = project.factors.map((f) => f.name)
  const headers = ['ID', ...factorNames, '期待結果', 'メモ']
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`
  return [
    headers.map(esc).join(','),
    ...rows.map((tc) =>
      [tc.id, ...factorNames.map((n) => tc.combinationLabels[n] ?? ''), tc.expectedResult, tc.notes]
        .map(esc)
        .join(',')
    ),
  ].join('\n')
}

export function toMarkdown(project: Project): string {
  const rows = project.testCases.filter((tc) => tc.enabled)
  if (rows.length === 0) return ''
  const factorNames = project.factors.map((f) => f.name)
  const headers = ['ID', ...factorNames, '期待結果', 'メモ']
  const p = (s: string) => ` ${s} `
  return [
    `# ${project.name}`,
    '',
    `|${headers.map(p).join('|')}|`,
    `|${headers.map(() => ' --- ').join('|')}|`,
    ...rows.map(
      (tc) =>
        `|${[tc.id, ...factorNames.map((n) => tc.combinationLabels[n] ?? ''), tc.expectedResult, tc.notes].map(p).join('|')}|`
    ),
  ].join('\n')
}

export function toAIPrompt(project: Project): string {
  const data = {
    project: project.name,
    factors: project.factors.map((f) => ({
      name: f.name,
      description: f.description,
      levels: f.levels.map((l) => l.value),
    })),
    testCases: project.testCases
      .filter((tc) => tc.enabled)
      .map((tc) => ({ id: tc.id, combination: tc.combinationLabels })),
  }
  return `以下のインテグレーションテスト項目について、各テストケースの期待結果を考えてください。

${JSON.stringify(data, null, 2)}

各テストケースの "expectedResult" に適切な期待結果を日本語で記述した上で、以下のJSON配列形式のみで返答してください（説明文は不要）:
[{"id":"TC-001","expectedResult":"..."},{"id":"TC-002","expectedResult":"..."},...]`
}

export function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
