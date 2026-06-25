import { useState, useRef, useEffect } from 'react'
import { Download, ChevronDown, Copy, Check } from 'lucide-react'
import { useProjectStore } from '../store/project'
import { toJSON, toCSV, toMarkdown, toAIPrompt, downloadText } from '../lib/exporters'

type Format = 'json' | 'csv' | 'markdown' | 'ai-prompt'

const FORMAT_LABELS: Record<Format, string> = {
  json: 'JSON',
  csv: 'CSV',
  markdown: 'Markdown',
  'ai-prompt': 'AIプロンプト',
}

export default function ExportMenu() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<Format | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const { project } = useProjectStore()

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function getContent(format: Format): string {
    switch (format) {
      case 'json':
        return toJSON(project)
      case 'csv':
        return toCSV(project)
      case 'markdown':
        return toMarkdown(project)
      case 'ai-prompt':
        return toAIPrompt(project)
    }
  }

  async function handleCopy(format: Format) {
    await navigator.clipboard.writeText(getContent(format))
    setCopied(format)
    setTimeout(() => setCopied(null), 2000)
    setOpen(false)
  }

  function handleDownload(format: Format) {
    const extMap: Record<Format, string> = {
      json: 'json',
      csv: 'csv',
      markdown: 'md',
      'ai-prompt': 'txt',
    }
    const mimeMap: Record<Format, string> = {
      json: 'application/json',
      csv: 'text/csv',
      markdown: 'text/markdown',
      'ai-prompt': 'text/plain',
    }
    downloadText(`${project.name}.${extMap[format]}`, getContent(format), mimeMap[format])
    setOpen(false)
  }

  const hasData = project.testCases.some((tc) => tc.enabled)

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={!hasData}
        className="flex items-center gap-1.5 text-xs border border-gray-300 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed bg-white text-gray-700 px-3 py-1.5 rounded-md transition-colors"
      >
        <Download size={13} />
        エクスポート
        <ChevronDown size={12} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 w-52 overflow-hidden">
          {(['json', 'csv', 'markdown', 'ai-prompt'] as Format[]).map((fmt) => (
            <div key={fmt} className="flex items-center border-b border-gray-100 last:border-0">
              <button
                onClick={() => handleCopy(fmt)}
                className="flex-1 flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {copied === fmt ? (
                  <Check size={13} className="text-green-500" />
                ) : (
                  <Copy size={13} className="text-gray-400" />
                )}
                {FORMAT_LABELS[fmt]}
                <span className="ml-auto text-gray-400 text-[10px]">コピー</span>
              </button>
              <button
                onClick={() => handleDownload(fmt)}
                className="px-2 py-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 border-l border-gray-100 transition-colors"
                title="ダウンロード"
              >
                <Download size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
