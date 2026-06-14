import type { Cell, Nation, GameEvent, GameStatus } from '@/types/game';

const SAVE_KEY = 'nation_simulator_save';

interface SerializedNation {
  id: string;
  name: string;
  capital: string;
  color: string;
  gold: number;
  population: number;
  army: number;
  happiness: number;
  territories: string[];
  cities: { x: number; y: number; name: string }[];
  relations: [string, number][];
}

interface SaveData {
  player: SerializedNation;
  aiNations: SerializedNation[];
  grid: Cell[][];
  turn: number;
  gameStatus: GameStatus;
  events: GameEvent[];
  savedAt: string;
}

function serializeNation(nation: Nation): SerializedNation {
  return {
    ...nation,
    territories: Array.from(nation.territories),
    relations: Array.from(nation.relations.entries()),
  };
}

function deserializeNation(data: SerializedNation): Nation {
  return {
    ...data,
    territories: new Set(data.territories),
    relations: new Map(data.relations),
  };
}

export function saveGame(player: Nation, aiNations: Nation[], grid: Cell[][], turn: number, gameStatus: GameStatus, events: GameEvent[]) {
  try {
    const saveData: SaveData = {
      player: serializeNation(player),
      aiNations: aiNations.map(serializeNation),
      grid,
      turn,
      gameStatus,
      events: events.slice(-50),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch (e) {
    console.error('Failed to save game:', e);
  }
}

export function loadGame(): { player: Nation; aiNations: Nation[]; grid: Cell[][]; turn: number; gameStatus: GameStatus; events: GameEvent[] } | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data: SaveData = JSON.parse(raw);
    return {
      player: deserializeNation(data.player),
      aiNations: data.aiNations.map(deserializeNation),
      grid: data.grid,
      turn: data.turn,
      gameStatus: data.gameStatus,
      events: data.events || [],
    };
  } catch (e) {
    console.error('Failed to load game:', e);
    return null;
  }
}

export function hasSavedGame(): boolean {
  return !!localStorage.getItem(SAVE_KEY);
}

export function clearSavedGame() {
  localStorage.removeItem(SAVE_KEY);
}

export function getSaveInfo(): { nationName: string; turn: number; savedAt: string } | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data: SaveData = JSON.parse(raw);
    return {
      nationName: data.player.name,
      turn: data.turn,
      savedAt: data.savedAt,
    };
  } catch {
    return null;
  }
}
