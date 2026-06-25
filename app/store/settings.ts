import { create } from 'zustand'
import type { AIProviderType, AISettings } from '../types'
import { AI_PROVIDER_CONFIG } from '../types'

interface SettingsStore {
  ai: AISettings
  setProvider: (provider: AIProviderType) => void
  setApiKey: (key: string) => void
  setModel: (model: string) => void
}

if (typeof window !== 'undefined') {
  localStorage.removeItem('itg-settings-v1')
}

export const useSettingsStore = create<SettingsStore>()((set) => ({
  ai: { provider: 'none', apiKey: '', model: '' },
  setProvider: (provider) =>
    set((s) => ({
      ai: { ...s.ai, provider, model: AI_PROVIDER_CONFIG[provider].defaultModel },
    })),
  setApiKey: (apiKey) => set((s) => ({ ai: { ...s.ai, apiKey } })),
  setModel: (model) => set((s) => ({ ai: { ...s.ai, model } })),
}))
