import { Zap } from 'lucide-react'
import { useProjectStore } from '../store/project'
import { STRATEGY_LABELS } from '../lib/generators'
import type { GenerationStrategy } from '../types'

const strategies: GenerationStrategy[] = ['all-combinations', 'pairwise', 'orthogonal']

export default function GenerationPanel() {
  const { project, setStrategy, generateTestCases } = useProjectStore()
  const hasFactors = project.factors.some((f) => f.levels.length > 0)

  return (
    <div className="px-4 py-3 flex items-center gap-3">
      <span className="text-xs font-medium text-gray-600 shrink-0">生成方式</span>
      <select
        className="text-xs border border-gray-300 rounded-md px-2 py-1.5 bg-white text-gray-700 outline-none focus:border-blue-400 cursor-pointer"
        value={project.generationStrategy}
        onChange={(e) => setStrategy(e.target.value as GenerationStrategy)}
      >
        {strategies.map((s) => (
          <option key={s} value={s}>
            {STRATEGY_LABELS[s]}
          </option>
        ))}
      </select>

      <button
        onClick={generateTestCases}
        disabled={!hasFactors}
        className="flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-md transition-colors font-medium"
      >
        <Zap size={13} />
        テスト項目を生成
      </button>

      {project.testCases.length > 0 && (
        <span className="text-xs text-gray-400">{project.testCases.length} 件生成済み</span>
      )}
    </div>
  )
}
