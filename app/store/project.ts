import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Factor, GenerationStrategy, Project, TestCase } from '../types'
import { generate } from '../lib/generators'

interface ProjectStore {
  project: Project
  setName: (name: string) => void
  setDescription: (desc: string) => void
  addFactor: () => void
  updateFactor: (id: string, patch: Partial<Pick<Factor, 'name' | 'description'>>) => void
  removeFactor: (id: string) => void
  addLevel: (factorId: string) => void
  updateLevel: (factorId: string, levelId: string, value: string) => void
  removeLevel: (factorId: string, levelId: string) => void
  setStrategy: (strategy: GenerationStrategy) => void
  generateTestCases: () => void
  updateTestCase: (
    id: string,
    patch: Partial<Pick<TestCase, 'expectedResult' | 'notes' | 'enabled'>>
  ) => void
  bulkUpdateExpectedResults: (results: Array<{ id: string; expectedResult: string }>) => void
  removeTestCase: (id: string) => void
  clearTestCases: () => void
}

const newProject = (): Project => ({
  id: crypto.randomUUID(),
  name: '新しいプロジェクト',
  description: '',
  factors: [],
  exclusionRules: [],
  testCases: [],
  generationStrategy: 'all-combinations',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const touch = (p: Project): Project => ({ ...p, updatedAt: new Date().toISOString() })

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      project: newProject(),

      setName: (name) => set((s) => ({ project: touch({ ...s.project, name }) })),
      setDescription: (description) =>
        set((s) => ({ project: touch({ ...s.project, description }) })),

      addFactor: () =>
        set((s) => ({
          project: touch({
            ...s.project,
            factors: [
              ...s.project.factors,
              {
                id: crypto.randomUUID(),
                name: `要因 ${s.project.factors.length + 1}`,
                description: '',
                levels: [
                  { id: crypto.randomUUID(), value: '水準1' },
                  { id: crypto.randomUUID(), value: '水準2' },
                ],
              },
            ],
          }),
        })),

      updateFactor: (id, patch) =>
        set((s) => ({
          project: touch({
            ...s.project,
            factors: s.project.factors.map((f) => (f.id === id ? { ...f, ...patch } : f)),
          }),
        })),

      removeFactor: (id) =>
        set((s) => ({
          project: touch({
            ...s.project,
            factors: s.project.factors.filter((f) => f.id !== id),
          }),
        })),

      addLevel: (factorId) =>
        set((s) => ({
          project: touch({
            ...s.project,
            factors: s.project.factors.map((f) =>
              f.id === factorId
                ? {
                    ...f,
                    levels: [
                      ...f.levels,
                      { id: crypto.randomUUID(), value: `水準${f.levels.length + 1}` },
                    ],
                  }
                : f
            ),
          }),
        })),

      updateLevel: (factorId, levelId, value) =>
        set((s) => ({
          project: touch({
            ...s.project,
            factors: s.project.factors.map((f) =>
              f.id === factorId
                ? { ...f, levels: f.levels.map((l) => (l.id === levelId ? { ...l, value } : l)) }
                : f
            ),
          }),
        })),

      removeLevel: (factorId, levelId) =>
        set((s) => ({
          project: touch({
            ...s.project,
            factors: s.project.factors.map((f) =>
              f.id === factorId ? { ...f, levels: f.levels.filter((l) => l.id !== levelId) } : f
            ),
          }),
        })),

      setStrategy: (strategy) =>
        set((s) => ({ project: touch({ ...s.project, generationStrategy: strategy }) })),

      generateTestCases: () => {
        const { project } = get()
        const testCases = generate(
          project.generationStrategy,
          project.factors,
          project.exclusionRules
        )
        set((s) => ({ project: touch({ ...s.project, testCases }) }))
      },

      updateTestCase: (id, patch) =>
        set((s) => ({
          project: touch({
            ...s.project,
            testCases: s.project.testCases.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)),
          }),
        })),

      bulkUpdateExpectedResults: (results) =>
        set((s) => ({
          project: touch({
            ...s.project,
            testCases: s.project.testCases.map((tc) => {
              const found = results.find((r) => r.id === tc.id)
              return found ? { ...tc, expectedResult: found.expectedResult } : tc
            }),
          }),
        })),

      removeTestCase: (id) =>
        set((s) => ({
          project: touch({
            ...s.project,
            testCases: s.project.testCases.filter((tc) => tc.id !== id),
          }),
        })),

      clearTestCases: () => set((s) => ({ project: touch({ ...s.project, testCases: [] }) })),
    }),
    { name: 'itg-project-v1' }
  )
)
