import { X, Plus, Grip } from 'lucide-react'
import { useProjectStore } from '../store/project'
import { countCombinations } from '../lib/generators'

export default function FactorEditor() {
  const { project, addFactor, updateFactor, removeFactor, addLevel, updateLevel, removeLevel } =
    useProjectStore()
  const { factors } = project

  const totalCombinations = countCombinations(factors)

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">要因分析表</h2>
          {factors.length > 0 && (
            <p className="text-xs text-gray-400 mt-0.5">
              全組み合わせ: {totalCombinations.toLocaleString()} 件
            </p>
          )}
        </div>
        <button
          onClick={addFactor}
          className="flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md transition-colors"
        >
          <Plus size={13} />
          要因を追加
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {factors.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-sm font-medium">要因がありません</p>
            <p className="text-xs mt-1">「要因を追加」ボタンで開始してください</p>
          </div>
        ) : (
          factors.map((factor, idx) => (
            <div
              key={factor.id}
              className="bg-white border border-gray-200 rounded-lg p-3 shadow-xs"
            >
              {/* Factor header */}
              <div className="flex items-center gap-2 mb-2">
                <Grip size={14} className="text-gray-300 shrink-0" />
                <span className="text-xs text-gray-400 shrink-0 w-5">{idx + 1}</span>
                <input
                  className="flex-1 text-sm font-medium text-gray-800 outline-none border-b border-transparent focus:border-blue-400 bg-transparent px-1 py-0.5 transition-colors"
                  value={factor.name}
                  onChange={(e) => updateFactor(factor.id, { name: e.target.value })}
                  placeholder="要因名"
                />
                <button
                  onClick={() => removeFactor(factor.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors ml-1 shrink-0"
                  title="要因を削除"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Description */}
              <input
                className="w-full text-xs text-gray-400 outline-none bg-transparent px-1 py-0.5 mb-2 border-b border-transparent focus:border-gray-300 transition-colors placeholder-gray-300"
                value={factor.description}
                onChange={(e) => updateFactor(factor.id, { description: e.target.value })}
                placeholder="説明（任意）"
              />

              {/* Levels */}
              <div className="flex flex-wrap gap-1.5 mt-1">
                {factor.levels.map((level) => (
                  <div
                    key={level.id}
                    className="flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-full px-2 py-0.5 group"
                  >
                    <input
                      className="text-xs text-blue-800 bg-transparent outline-none min-w-0"
                      style={{ width: `${Math.max(3, level.value.length + 0.5)}ch` }}
                      value={level.value}
                      onChange={(e) => updateLevel(factor.id, level.id, e.target.value)}
                    />
                    {factor.levels.length > 1 && (
                      <button
                        onClick={() => removeLevel(factor.id, level.id)}
                        className="text-blue-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addLevel(factor.id)}
                  className="text-xs text-gray-400 hover:text-blue-600 border border-dashed border-gray-300 hover:border-blue-300 rounded-full px-2 py-0.5 transition-colors"
                >
                  + 水準
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
