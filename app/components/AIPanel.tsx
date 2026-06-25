import { useState } from 'react'
import { ChevronDown, ChevronRight, Sparkles, Eye, EyeOff } from 'lucide-react'
import { useProjectStore } from '../store/project'
import { useSettingsStore } from '../store/settings'
import { generateExpectedResults } from '../lib/ai'
import { AI_PROVIDER_CONFIG } from '../types'
import type { AIProviderType } from '../types'

const providers: AIProviderType[] = ['none', 'claude', 'openai', 'gemini']

export default function AIPanel() {
  const [open, setOpen] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successCount, setSuccessCount] = useState<number | null>(null)

  const { project, bulkUpdateExpectedResults } = useProjectStore()
  const { ai, setProvider, setApiKey, setModel } = useSettingsStore()

  const config = AI_PROVIDER_CONFIG[ai.provider]
  const canGenerate = ai.provider !== 'none' && ai.apiKey && project.testCases.length > 0

  async function handleGenerate() {
    setError(null)
    setSuccessCount(null)
    setLoading(true)
    try {
      const results = await generateExpectedResults(project.testCases, project.factors, ai)
      bulkUpdateExpectedResults(results)
      setSuccessCount(results.length)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="border-t border-gray-100">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"
      >
        {open ? (
          <ChevronDown size={14} className="text-gray-400" />
        ) : (
          <ChevronRight size={14} className="text-gray-400" />
        )}
        <Sparkles size={13} className="text-purple-500" />
        <span className="text-xs font-medium text-gray-700">
          AIアシスタント（期待結果の自動生成）
        </span>
        {ai.provider !== 'none' && (
          <span className="ml-auto text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
            {AI_PROVIDER_CONFIG[ai.provider].name}
          </span>
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {/* Provider */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">プロバイダー</label>
              <select
                className="w-full text-xs border border-gray-300 rounded-md px-2 py-1.5 bg-white outline-none focus:border-purple-400"
                value={ai.provider}
                onChange={(e) => setProvider(e.target.value as AIProviderType)}
              >
                {providers.map((p) => (
                  <option key={p} value={p}>
                    {AI_PROVIDER_CONFIG[p].name}
                  </option>
                ))}
              </select>
            </div>

            {/* Model */}
            {ai.provider !== 'none' && (
              <div>
                <label className="block text-xs text-gray-500 mb-1">モデル</label>
                <select
                  className="w-full text-xs border border-gray-300 rounded-md px-2 py-1.5 bg-white outline-none focus:border-purple-400"
                  value={ai.model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {config.models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* API Key */}
          {ai.provider !== 'none' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                APIキー
                <span className="ml-1 text-gray-400">（保存されず、再読み込みで削除）</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  className="w-full text-xs border border-gray-300 rounded-md px-2 py-1.5 pr-8 outline-none focus:border-purple-400 font-mono"
                  value={ai.apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>
          )}

          {/* Generate button */}
          {ai.provider !== 'none' && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleGenerate}
                disabled={!canGenerate || loading}
                className="flex items-center gap-1.5 text-xs bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-md transition-colors font-medium"
              >
                <Sparkles size={13} />
                {loading ? '生成中...' : '期待結果を自動生成'}
              </button>
              {successCount !== null && (
                <span className="text-xs text-green-600">✓ {successCount} 件更新しました</span>
              )}
            </div>
          )}

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
