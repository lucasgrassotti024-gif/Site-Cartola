export type QualityLevel = 'low' | 'medium' | 'high';

export type NavigationMode = 'free' | 'guided';

export type EnvironmentId =
  | 'mangueira'
  | 'biography'
  | 'songs'
  | 'discography'
  | 'legacy';

export type InteractiveKind =
  | 'photo'
  | 'vinyl'
  | 'vitrola'
  | 'rose'
  | 'windmill'
  | 'guitar'
  | 'mural'
  | 'portal';

export interface InteractiveItem {
  id: string;
  kind: InteractiveKind;
  title: string;
  subtitle?: string;
  date?: string;
  description: string;
  source?: string;
  imageUrl?: string;
  audioUrl?: string;
  environment: EnvironmentId;
}

export interface BoundingBox2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}
