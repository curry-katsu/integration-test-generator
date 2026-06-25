import { useState } from 'react'
import { useProjectStore } from '../store/project'

export default function Header() {
  const { project, setName, setDescription } = useProjectStore()
  const [editingName, setEditingName] = useState(false)
  const [editingDesc, setEditingDesc] = useState(false)

  const factorCount = project.factors.length
  const tcCount = project.testCases.filter((t) => t.enabled).length

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4">
      <div className="flex-1 min-w-0">
        {editingName ? (
          <input
            autoFocus
            className="text-lg font-bold text-gray-900 outline-none border-b-2 border-blue-500 w-full max-w-md"
            value={project.name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)}
          />
        ) : (
          <h1
            className="text-lg font-bold text-gray-900 cursor-pointer hover:text-blue-600 truncate max-w-md"
            onClick={() => setEditingName(true)}
            title="クリックして編集"
          >
            {project.name}
          </h1>
        )}
        {editingDesc ? (
          <input
            autoFocus
            className="text-xs text-gray-500 outline-none border-b border-blue-400 w-full max-w-md mt-0.5"
            value={project.description}
            placeholder="説明を入力..."
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => setEditingDesc(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingDesc(false)}
          />
        ) : (
          <p
            className="text-xs text-gray-400 cursor-pointer hover:text-gray-600 truncate max-w-md mt-0.5"
            onClick={() => setEditingDesc(true)}
          >
            {project.description || 'クリックして説明を追加...'}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500 shrink-0">
        <span className="bg-gray-100 rounded px-2 py-1">{factorCount} 要因</span>
        <span className="bg-gray-100 rounded px-2 py-1">{tcCount} テストケース</span>
        <span className="text-gray-300">Integration Test Generator</span>
      </div>
    </header>
  )
}
