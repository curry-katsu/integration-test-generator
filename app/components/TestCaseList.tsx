import { Trash2 } from 'lucide-react'
import { useProjectStore } from '../store/project'
import ExportMenu from './ExportMenu'

export default function TestCaseList() {
  const { project, updateTestCase, removeTestCase } = useProjectStore()
  const { testCases, factors } = project

  const enabledCount = testCases.filter((tc) => tc.enabled).length

  if (testCases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400 p-8">
        <div className="text-4xl mb-3">🧪</div>
        <p className="text-sm font-medium">テスト項目がありません</p>
        <p className="text-xs mt-1">要因を追加して「テスト項目を生成」ボタンを押してください</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Sub-header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-700">テスト項目一覧</span>
          <span className="text-xs text-gray-400">
            {enabledCount} / {testCases.length} 件有効
          </span>
        </div>
        <ExportMenu />
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="min-w-full text-xs border-separate border-spacing-0">
          <thead className="sticky top-0 z-10">
            <tr className="bg-gray-50">
              <th className="px-2 py-2 border-b border-gray-200 text-gray-500 font-medium w-8 text-center">
                有効
              </th>
              <th className="px-3 py-2 border-b border-gray-200 text-left text-gray-500 font-medium whitespace-nowrap">
                ID
              </th>
              {factors.map((f) => (
                <th
                  key={f.id}
                  className="px-3 py-2 border-b border-gray-200 text-left text-gray-500 font-medium whitespace-nowrap"
                >
                  {f.name}
                </th>
              ))}
              <th className="px-3 py-2 border-b border-gray-200 text-left text-gray-500 font-medium min-w-48">
                期待結果
              </th>
              <th className="px-3 py-2 border-b border-gray-200 text-left text-gray-500 font-medium min-w-32">
                メモ
              </th>
              <th className="px-2 py-2 border-b border-gray-200 w-8" />
            </tr>
          </thead>
          <tbody>
            {testCases.map((tc, idx) => (
              <tr
                key={tc.id}
                className={`group ${!tc.enabled ? 'opacity-40' : ''} ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-blue-50/30 transition-colors`}
              >
                {/* Enabled toggle */}
                <td className="px-2 py-1.5 border-b border-gray-100 text-center">
                  <input
                    type="checkbox"
                    checked={tc.enabled}
                    onChange={(e) => updateTestCase(tc.id, { enabled: e.target.checked })}
                    className="cursor-pointer accent-blue-600"
                  />
                </td>

                {/* ID */}
                <td className="px-3 py-1.5 border-b border-gray-100 font-mono text-gray-500 whitespace-nowrap">
                  {tc.id}
                </td>

                {/* Factor values */}
                {factors.map((f) => (
                  <td key={f.id} className="px-3 py-1.5 border-b border-gray-100 whitespace-nowrap">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-[11px]">
                      {tc.combinationLabels[f.name] ?? '-'}
                    </span>
                  </td>
                ))}

                {/* Expected result */}
                <td className="px-2 py-1.5 border-b border-gray-100">
                  <textarea
                    rows={1}
                    className="w-full text-xs outline-none bg-transparent resize-none focus:bg-white focus:ring-1 focus:ring-blue-300 rounded px-1 py-0.5 min-w-48 placeholder-gray-300"
                    value={tc.expectedResult}
                    placeholder="期待結果を入力..."
                    onChange={(e) => updateTestCase(tc.id, { expectedResult: e.target.value })}
                    onInput={(e) => {
                      const el = e.currentTarget
                      el.style.height = 'auto'
                      el.style.height = `${el.scrollHeight}px`
                    }}
                  />
                </td>

                {/* Notes */}
                <td className="px-2 py-1.5 border-b border-gray-100">
                  <textarea
                    rows={1}
                    className="w-full text-xs outline-none bg-transparent resize-none focus:bg-white focus:ring-1 focus:ring-gray-300 rounded px-1 py-0.5 min-w-32 placeholder-gray-300"
                    value={tc.notes}
                    placeholder="メモ..."
                    onChange={(e) => updateTestCase(tc.id, { notes: e.target.value })}
                    onInput={(e) => {
                      const el = e.currentTarget
                      el.style.height = 'auto'
                      el.style.height = `${el.scrollHeight}px`
                    }}
                  />
                </td>

                {/* Delete */}
                <td className="px-2 py-1.5 border-b border-gray-100 text-center">
                  <button
                    onClick={() => removeTestCase(tc.id)}
                    className="text-gray-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    title="削除"
                  >
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
