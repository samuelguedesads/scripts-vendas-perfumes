export interface Scenario {
  situation: string;
  adaptation: string;
}

export enum StrategyType {
  SOCIAL_MEDIA = 'Redes Sociais',
  WHATSAPP_DIRECT = 'WhatsApp Direto',
  STATUS_STORY = 'Status & Stories',
  PRESENTIAL = 'Abordagem Presencial'
}

export type ScriptLength = 'curto' | 'medio' | 'longo';

export interface SalesStrategy {
  id: string;
  isFavorite: boolean;
  title: string;
  hook: string;
  script: string;
  actionSteps: string[];
  targetAudience: string;
  perfumeFocus: string; // e.g., "Empire", "Grace", "Spotlight"
  scenarios: Scenario[];
  type?: StrategyType; // Optional field to store which channel was selected
}

export interface GeneratedContentResponse {
  strategies: SalesStrategy[];
}