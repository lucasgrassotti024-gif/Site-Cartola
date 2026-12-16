import { create } from 'zustand';
import { EnvironmentId, InteractiveItem, NavigationMode, QualityLevel } from './types';

interface MuseumState {
  // Experiência & Introdução
  hasStarted: boolean;
  introSkipped: boolean;
  isPaused: boolean;
  isPointerLocked: boolean;

  // Navegação
  currentEnvironment: EnvironmentId;
  navigationMode: NavigationMode;
  guidedStepIndex: number;

  // Interação
  hoveredItem: InteractiveItem | null;
  selectedItem: InteractiveItem | null;

  // Configurações & Acessibilidade
  quality: QualityLevel;
  reducedEffects: boolean;
  audioEnabled: boolean;
  audioVolume: number;

  // Ações
  startExperience: () => void;
  skipIntro: () => void;
  setPaused: (paused: boolean) => void;
  setPointerLocked: (locked: boolean) => void;
  setCurrentEnvironment: (env: EnvironmentId) => void;
  setNavigationMode: (mode: NavigationMode) => void;
  setGuidedStepIndex: (index: number) => void;
  setHoveredItem: (item: InteractiveItem | null) => void;
  setSelectedItem: (item: InteractiveItem | null) => void;
  setQuality: (quality: QualityLevel) => void;
  setReducedEffects: (reduced: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setAudioVolume: (volume: number) => void;
}

export const useMuseumStore = create<MuseumState>((set) => ({
  hasStarted: false,
  introSkipped: false,
  isPaused: false,
  isPointerLocked: false,

  currentEnvironment: 'mangueira',
  navigationMode: 'free',
  guidedStepIndex: 0,

  hoveredItem: null,
  selectedItem: null,

  quality: 'medium',
  reducedEffects: false,
  audioEnabled: true,
  audioVolume: 0.7,

  startExperience: () => set({ hasStarted: true }),
  skipIntro: () => set({ hasStarted: true, introSkipped: true }),
  setPaused: (isPaused) => set({ isPaused }),
  setPointerLocked: (isPointerLocked) => set({ isPointerLocked }),
  setCurrentEnvironment: (currentEnvironment) => set({ currentEnvironment }),
  setNavigationMode: (navigationMode) => set({ navigationMode }),
  setGuidedStepIndex: (guidedStepIndex) => set({ guidedStepIndex }),
  setHoveredItem: (hoveredItem) => set({ hoveredItem }),
  setSelectedItem: (selectedItem) => set({ selectedItem }),
  setQuality: (quality) => set({ quality }),
  setReducedEffects: (reducedEffects) => set({ reducedEffects }),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  setAudioVolume: (audioVolume) => set({ audioVolume }),
}));
