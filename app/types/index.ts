export interface Level {
  id: string
  value: string
}

export interface Factor {
  id: string
  name: string
  description: string
  levels: Level[]
}

export interface ExclusionRule {
  id: string
  conditions: Array<{ factorId: string; levelId: string }>
}

export type GenerationStrategy = 'all-combinations' | 'pairwise' | 'orthogonal'

export interface TestCase {
  id: string
  combination: Record<string, string> // factorId -> levelId
  combinationLabels: Record<string, string> // factorName -> levelValue
  expectedResult: string
  notes: string
  enabled: boolean
}

export interface Project {
  id: string
  name: string
  description: string
  factors: Factor[]
  exclusionRules: ExclusionRule[]
  testCases: TestCase[]
  generationStrategy: GenerationStrategy
  createdAt: string
  updatedAt: string
}

export type AIProviderType = 'none' | 'claude' | 'openai' | 'gemini'

export interface AISettings {
  provider: AIProviderType
  apiKey: string
  model: string
}

export const AI_PROVIDER_CONFIG: Record<
  AIProviderType,
  { name: string; models: string[]; defaultModel: string }
> = {
  none: { name: '使用しない', models: [], defaultModel: '' },
  claude: {
    name: 'Claude (Anthropic)',
    models: ['claude-sonnet-4-6', 'claude-haiku-4-5-20251001', 'claude-opus-4-8'],
    defaultModel: 'claude-sonnet-4-6',
  },
  openai: {
    name: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'],
    defaultModel: 'gpt-4o',
  },
  gemini: {
    name: 'Google Gemini',
    models: ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    defaultModel: 'gemini-2.0-flash',
  },
}
