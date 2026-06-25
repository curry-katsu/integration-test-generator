import type { TestCase, Factor, AISettings } from '../types'

export interface AIResult {
  id: string
  expectedResult: string
}

function buildPrompt(testCases: TestCase[], factors: Factor[]): string {
  const data = {
    factors: factors.map((f) => ({
      name: f.name,
      description: f.description,
      levels: f.levels.map((l) => l.value),
    })),
    testCases: testCases.map((tc) => ({ id: tc.id, combination: tc.combinationLabels })),
  }
  return `以下のインテグレーションテスト項目について、各テストケースの期待結果を日本語で考えてください。

${JSON.stringify(data, null, 2)}

以下のJSON配列形式のみで返答してください（前後の説明文は不要）:
[{"id":"TC-001","expectedResult":"..."},...]`
}

function parseResponse(text: string): AIResult[] {
  const match = text.match(/\[[\s\S]*\]/)
  if (match) {
    const parsed = JSON.parse(match[0])
    if (Array.isArray(parsed)) return parsed
  }
  // OpenAI JSON mode returns an object
  const obj = JSON.parse(text)
  const arr = obj.results ?? obj.testCases ?? obj
  if (Array.isArray(arr)) return arr
  throw new Error('AIの応答からJSON配列を解析できませんでした')
}

async function callClaude(
  testCases: TestCase[],
  factors: Factor[],
  settings: AISettings
): Promise<AIResult[]> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 4096,
      messages: [{ role: 'user', content: buildPrompt(testCases, factors) }],
    }),
  })
  if (!res.ok) throw new Error(`Claude API error ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return parseResponse(data.content?.[0]?.text ?? '')
}

async function callOpenAI(
  testCases: TestCase[],
  factors: Factor[],
  settings: AISettings
): Promise<AIResult[]> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [
        {
          role: 'system',
          content:
            'あなたはソフトウェアテストの専門家です。テストケースの期待結果を適切に定義します。',
        },
        { role: 'user', content: buildPrompt(testCases, factors) },
      ],
    }),
  })
  if (!res.ok) throw new Error(`OpenAI API error ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return parseResponse(data.choices?.[0]?.message?.content ?? '')
}

async function callGemini(
  testCases: TestCase[],
  factors: Factor[],
  settings: AISettings
): Promise<AIResult[]> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:generateContent?key=${settings.apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(testCases, factors) }] }],
      }),
    }
  )
  if (!res.ok) throw new Error(`Gemini API error ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return parseResponse(data.candidates?.[0]?.content?.parts?.[0]?.text ?? '')
}

export async function generateExpectedResults(
  testCases: TestCase[],
  factors: Factor[],
  settings: AISettings
): Promise<AIResult[]> {
  const targets = testCases.filter((tc) => tc.enabled && !tc.expectedResult)
  if (targets.length === 0)
    throw new Error('生成対象がありません（有効かつ期待結果が未入力のケースが必要です）')

  switch (settings.provider) {
    case 'claude':
      return callClaude(targets, factors, settings)
    case 'openai':
      return callOpenAI(targets, factors, settings)
    case 'gemini':
      return callGemini(targets, factors, settings)
    default:
      throw new Error('AIプロバイダーが設定されていません')
  }
}
