export type Terrain = 'plains' | 'mountain' | 'water' | 'forest';

export interface Cell {
  x: number;
  y: number;
  owner: string | null;
  terrain: Terrain;
  hasCity: boolean;
  cityName?: string;
  armyCount: number;
  resourceValue: number;
}

export interface City {
  x: number;
  y: number;
  name: string;
}

export interface Nation {
  id: string;
  name: string;
  capital: string;
  color: string;
  gold: number;
  population: number;
  army: number;
  happiness: number;
  territories: Set<string>;
  cities: City[];
  relations: Map<string, number>;
}

export type EventType = 'info' | 'warning' | 'success' | 'danger';

export interface GameEvent {
  id: number;
  turn: number;
  timestamp: string;
  type: EventType;
  message: string;
}

export type GameStatus = 'peace' | 'war' | 'crisis';

export interface GameState {
  player: Nation;
  aiNations: Nation[];
  grid: Cell[][];
  turn: number;
  gameStarted: boolean;
  selectedCell: { x: number; y: number } | null;
  showDiplomacy: boolean;
  showCheats: boolean;
  gameStatus: GameStatus;
  selectedDiplomacyTarget: string | null;
  events: GameEvent[];
  processingTurn: boolean;
}

export const AI_NATION_CONFIGS = [
  { id: 'ai1', name: '北方帝国', capital: '冰封城', color: '#3b82f6' },
  { id: 'ai2', name: '翡翠王国', capital: '绿叶城', color: '#ef4444' },
  { id: 'ai3', name: '沙海联邦', capital: '金砂城', color: '#10b981' },
  { id: 'ai4', name: '雪峰帝国', capital: '白顶峰', color: '#8b5cf6' },
];

export const TERRAIN_TYPES: Terrain[] = ['plains', 'mountain', 'water', 'forest'];
export const TERRAIN_WEIGHTS = [0.5, 0.15, 0.15, 0.2];

export const CITY_COST_GOLD = 200;
export const CITY_COST_POP = 100;
export const ARMY_COST_GOLD = 100;
export const ARMY_COST_POP = 50;
export const TERRITORY_COST_GOLD = 150;
export const BASE_INCOME = 30;
export const CITY_INCOME = 50;
export const CITY_POP_GROWTH = 20;
