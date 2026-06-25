import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import Home from './home'
import { useProjectStore } from '../store/project'
import { useSettingsStore } from '../store/settings'
import type { Project } from '../types'

function blankProject(): Project {
  return {
    id: 'project-test',
    name: '新しいプロジェクト',
    description: '',
    factors: [],
    exclusionRules: [],
    testCases: [],
    generationStrategy: 'all-combinations',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('Home GUI', () => {
  beforeEach(() => {
    localStorage.clear()
    useProjectStore.setState({ project: blankProject() })
    useSettingsStore.setState({ ai: { provider: 'none', apiKey: '', model: '' } })
  })

  it('初期状態で要因とテスト項目の空状態を表示する', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { name: '新しいプロジェクト' })).toBeInTheDocument()
    expect(screen.getByText('要因がありません')).toBeInTheDocument()
    expect(screen.getByText('テスト項目がありません')).toBeInTheDocument()
    expect(screen.getByText('0 要因')).toBeInTheDocument()
    expect(screen.getByText('0 テストケース')).toBeInTheDocument()
  })

  it('要因と水準を編集してテスト項目を生成できる', async () => {
    const user = userEvent.setup()
    render(<Home />)

    await user.click(screen.getByRole('button', { name: /要因を追加/ }))

    const factorName = screen.getByDisplayValue('要因 1')
    const firstLevel = screen.getByDisplayValue('水準1')
    const secondLevel = screen.getByDisplayValue('水準2')

    await user.clear(factorName)
    await user.type(factorName, '認証方式')
    await user.clear(firstLevel)
    await user.type(firstLevel, 'パスワード')
    await user.clear(secondLevel)
    await user.type(secondLevel, 'SSO')

    expect(screen.getByText('全組み合わせ: 2 件')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /テスト項目を生成/ }))

    expect(screen.getByText('2 件生成済み')).toBeInTheDocument()
    expect(screen.getByText('2 / 2 件有効')).toBeInTheDocument()
    expect(screen.getByText('TC-001')).toBeInTheDocument()
    expect(screen.getByText('TC-002')).toBeInTheDocument()
    expect(screen.getByText('認証方式')).toBeInTheDocument()
    expect(screen.getByText('パスワード')).toBeInTheDocument()
    expect(screen.getByText('SSO')).toBeInTheDocument()

    const expectedResults = screen.getAllByPlaceholderText('期待結果を入力...')
    await user.type(expectedResults[0], 'ログインに成功する')
    expect(expectedResults[0]).toHaveValue('ログインに成功する')

    const firstRow = screen.getByText('TC-001').closest('tr')
    expect(firstRow).not.toBeNull()
    await user.click(within(firstRow as HTMLTableRowElement).getByRole('checkbox'))
    expect(screen.getByText('1 / 2 件有効')).toBeInTheDocument()
  })

  it('AIアシスタントの設定を入力できる', async () => {
    const user = userEvent.setup()
    render(<Home />)

    await user.click(screen.getByRole('button', { name: /AIアシスタント/ }))
    await user.selectOptions(screen.getByDisplayValue('使用しない'), 'openai')

    expect(screen.getByDisplayValue('gpt-4o')).toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('sk-...'), 'sk-test-key')
    expect(screen.getByPlaceholderText('sk-...')).toHaveValue('sk-test-key')
    expect(screen.getByText('（保存されず、再読み込みで削除）')).toBeInTheDocument()
    expect(localStorage.getItem('itg-settings-v1')).toBeNull()
  })
})
