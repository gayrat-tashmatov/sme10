'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Lang, Role } from './types';

/** Results from any of the 4 assessments (digital/finlit/export/finance). */
export interface AssessmentResult {
  type: 'digital' | 'finlit' | 'export' | 'finance';
  scorePct: number;
  level: 'low' | 'medium' | 'high';
  completedAt: number; // timestamp
}

interface YarpState {
  lang: Lang;
  role: Role;
  assistantOpen: boolean;

  // 7.1 — assessment results across modules
  assessments: Partial<Record<AssessmentResult['type'], AssessmentResult>>;

  // 7.2 — cross-module context for region-aware recommendations
  selectedRegion: string | null;

  setLang: (l: Lang) => void;
  setRole: (r: Role) => void;
  toggleAssistant: () => void;
  closeAssistant: () => void;

  recordAssessment: (result: AssessmentResult) => void;
  setSelectedRegion: (regionId: string | null) => void;
}

export const useStore = create<YarpState>()(
  persist(
    (set) => ({
      lang: 'ru',
      role: 'guest',
      assistantOpen: false,
      assessments: {},
      selectedRegion: null,

      setLang: (lang) => set({ lang }),
      setRole: (role) => set({ role }),
      toggleAssistant: () => set((s) => ({ assistantOpen: !s.assistantOpen })),
      closeAssistant: () => set({ assistantOpen: false }),

      recordAssessment: (result) =>
        set((s) => ({ assessments: { ...s.assessments, [result.type]: result } })),
      setSelectedRegion: (regionId) => set({ selectedRegion: regionId }),
    }),
    {
      name: 'yarp.preferences',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        lang: s.lang,
        role: s.role,
        assessments: s.assessments,
        selectedRegion: s.selectedRegion,
      }),
      // Legacy role 'admin' from earlier versions → 'mef'.
      migrate: (persisted: any) => {
        if (persisted && persisted.role === 'admin') persisted.role = 'mef';
        return persisted;
      },
      version: 3,
    },
  ),
);
