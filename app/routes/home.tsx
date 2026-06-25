import Header from '../components/Header'
import FactorEditor from '../components/FactorEditor'
import GenerationPanel from '../components/GenerationPanel'
import AIPanel from '../components/AIPanel'
import TestCaseList from '../components/TestCaseList'

export function meta() {
  return [
    { title: 'Integration Test Generator' },
    { name: 'description', content: 'インテグレーションテスト項目作成を支援するGUIツール' },
  ]
}

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Factor Analysis Table */}
        <div className="w-[42%] min-w-80 border-r border-gray-200 bg-white flex flex-col overflow-hidden">
          <FactorEditor />
        </div>

        {/* Right: Generation + Test Cases */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Top: Generation options + AI panel */}
          <div className="border-b border-gray-200 bg-white shrink-0">
            <GenerationPanel />
            <AIPanel />
          </div>

          {/* Bottom: Test case list */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <TestCaseList />
          </div>
        </div>
      </div>
    </div>
  )
}
