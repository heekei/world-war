import { useState, useCallback, useRef, useEffect } from 'react';
import type { Cell, Nation, GameEvent, GameStatus } from '@/types/game';
import { AI_NATION_CONFIGS, TERRAIN_TYPES, TERRAIN_WEIGHTS, BASE_INCOME, CITY_INCOME, CITY_POP_GROWTH } from '@/types/game';
import { saveGame, loadGame, clearSavedGame } from '@/utils/storage';

const GRID_SIZE = 20;

function generateMap(): Cell[][] {
  const grid: Cell[][] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    grid[y] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      const rand = Math.random();
      let terrain = 'plains' as Cell['terrain'];
      let cumulative = 0;
      for (let i = 0; i < TERRAIN_TYPES.length; i++) {
        cumulative += TERRAIN_WEIGHTS[i];
        if (rand < cumulative) {
          terrain = TERRAIN_TYPES[i];
          break;
        }
      }
      grid[y][x] = {
        x, y,
        owner: null,
        terrain,
        hasCity: false,
        armyCount: 0,
        resourceValue: Math.floor(Math.random() * 5) + 1,
      };
    }
  }
  return grid;
}

function createNation(id: string, name: string, capital: string, color: string): Nation {
  return {
    id, name, capital, color,
    gold: 500,
    population: 200,
    army: 50,
    happiness: 70,
    territories: new Set(),
    cities: [],
    relations: new Map(),
  };
}

function generateCityName(nation: Nation): string {
  return `${nation.capital} ${nation.cities.length + 1}号城`;
}

function isOwnerEmpty(owner: string | null): boolean {
  // 'revealed' is set by cheat menu "map reveal" - visually neutral
  return owner === null || owner === undefined || owner === 'revealed';
}

function checkAdjacent(grid: Cell[][], x: number, y: number, playerId: string): boolean {
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  for (const [dx, dy] of dirs) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
      if (grid[ny]?.[nx]?.owner === playerId) return true;
    }
  }
  return false;
}

export function useGameState() {
  const [player, setPlayer] = useState<Nation>(createNation('player', '', '', '#c9a961'));
  const [aiNations, setAiNations] = useState<Nation[]>([]);
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [turn, setTurn] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null);
  const [showDiplomacy, setShowDiplomacy] = useState(false);
  const [showCheats, setShowCheats] = useState(false);
  const [gameStatus, setGameStatus] = useState<GameStatus>('peace');
  const [selectedDiplomacyTarget, setSelectedDiplomacyTarget] = useState<string | null>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [processingTurn, setProcessingTurn] = useState(false);
  const eventIdRef = useRef(0);

  const addEvent = useCallback((message: string, type: GameEvent['type'] = 'info') => {
    eventIdRef.current += 1;
    const event: GameEvent = {
      id: eventIdRef.current,
      turn,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      type,
      message,
    };
    setEvents(prev => {
      const updated = [...prev, event];
      if (updated.length > 50) return updated.slice(1);
      return updated;
    });
  }, [turn]);

  const startGame = useCallback((nationName: string, capitalName: string, color: string) => {
    clearSavedGame();
    const newGrid = generateMap();
    const newPlayer = createNation('player', nationName, capitalName, color);
    const newAiNations = AI_NATION_CONFIGS.map(c => createNation(c.id, c.name, c.capital, c.color));

    const allNations = [newPlayer, ...newAiNations];
    const startPositions = [
      { id: 'player', x: 1, y: 1, size: 4 },
      { id: 'ai1', x: 15, y: 1, size: 3 },
      { id: 'ai2', x: 1, y: 15, size: 3 },
      { id: 'ai3', x: 15, y: 15, size: 3 },
      { id: 'ai4', x: 8, y: 8, size: 3 },
    ];

    startPositions.forEach(pos => {
      const nation = allNations.find(n => n.id === pos.id)!;
      for (let dy = 0; dy < pos.size; dy++) {
        for (let dx = 0; dx < pos.size; dx++) {
          const cell = newGrid[pos.y + dy][pos.x + dx];
          cell.owner = pos.id;
          nation.territories.add(`${pos.x + dx},${pos.y + dy}`);
        }
      }
      const centerCell = newGrid[pos.y + 1][pos.x + 1];
      centerCell.hasCity = true;
      centerCell.cityName = nation.capital;
      centerCell.armyCount = 20;
      nation.cities.push({ x: pos.x + 1, y: pos.y + 1, name: nation.capital });
    });

    for (let i = 0; i < allNations.length; i++) {
      for (let j = i + 1; j < allNations.length; j++) {
        const relation = Math.floor(Math.random() * 60) - 20;
        allNations[i].relations.set(allNations[j].id, relation);
        allNations[j].relations.set(allNations[i].id, relation);
      }
    }

    setPlayer(newPlayer);
    setAiNations(newAiNations);
    setGrid(newGrid);
    setTurn(1);
    setGameStarted(true);
    setGameStatus('peace');
    setEvents([]);
    setSelectedCell(null);
    eventIdRef.current = 0;
    addEvent(`欢迎，${nationName} 的领袖！你的国家已建立。`, 'success');
  }, [addEvent]);

  const buildCity = useCallback(() => {
    if (!selectedCell) {
      addEvent('请先选择一个格子', 'warning');
      return false;
    }
    const cell = grid[selectedCell.y]?.[selectedCell.x];
    if (!cell) return false;
    if (cell.owner !== player.id) {
      addEvent('只能在自己的领土上建造城市', 'warning');
      return false;
    }
    if (cell.hasCity) {
      addEvent('该位置已有城市', 'warning');
      return false;
    }
    if (cell.terrain === 'water') {
      addEvent('无法在水域上建造城市', 'warning');
      return false;
    }
    if (player.gold < 200) {
      addEvent('金币不足（需要 200）', 'warning');
      return false;
    }
    if (player.population < 100) {
      addEvent('人口不足（需要 100）', 'warning');
      return false;
    }
    const newPlayer = { ...player, gold: player.gold - 200, population: player.population - 100 };
    const cityName = generateCityName(player);
    newPlayer.cities = [...player.cities, { x: selectedCell.x, y: selectedCell.y, name: cityName }];
    const newGrid = grid.map(row => row.map(c => ({ ...c })));
    newGrid[selectedCell.y][selectedCell.x] = { ...cell, hasCity: true, cityName };
    setPlayer(newPlayer);
    setGrid(newGrid);
    addEvent(`在 (${selectedCell.x}, ${selectedCell.y}) 建立了城市 ${cityName}！`, 'success');
    return true;
  }, [selectedCell, grid, player, addEvent]);

  const recruitArmy = useCallback(() => {
    if (player.gold < 100) {
      addEvent('金币不足（需要 100）', 'warning');
      return false;
    }
    if (player.population < 50) {
      addEvent('人口不足（需要 50）', 'warning');
      return false;
    }
    setPlayer(prev => ({ ...prev, gold: prev.gold - 100, population: prev.population - 50, army: prev.army + 50 }));
    addEvent('招募了 50 名士兵！军队 +50', 'success');
    return true;
  }, [player, addEvent]);

  // ===== BUY TERRITORY (FIXED) =====
  const buyTerritory = useCallback(() => {
    if (!selectedCell) {
      addEvent('请先选择一个相邻的中立领土', 'warning');
      return false;
    }
    const cell = grid[selectedCell.y]?.[selectedCell.x];
    if (!cell) return false;
    // 'revealed' is from cheat menu "map reveal" - treat as empty
    if (!isOwnerEmpty(cell.owner)) {
      addEvent('该领土已被占领', 'warning');
      return false;
    }
    if (player.gold < 150) {
      addEvent('金币不足（需要 150）', 'warning');
      return false;
    }
    // FIX: safe adjacency check
    if (!checkAdjacent(grid, selectedCell.x, selectedCell.y, player.id)) {
      addEvent('只能选择与现有领土相邻的格子', 'warning');
      return false;
    }

    const newGrid = grid.map(row => row.map(c => ({ ...c })));
    newGrid[selectedCell.y][selectedCell.x] = { ...cell, owner: player.id };
    const newPlayer = { ...player, gold: player.gold - 150 };
    newPlayer.territories = new Set(player.territories);
    newPlayer.territories.add(`${selectedCell.x},${selectedCell.y}`);

    setPlayer(newPlayer);
    setGrid(newGrid);
    addEvent(`购买了领土 (${selectedCell.x}, ${selectedCell.y})！`, 'success');
    return true;
  }, [selectedCell, grid, player, addEvent]);

  // ===== COMBAT SYSTEM =====
  const resolveCombat = useCallback((
    attackerArmy: number, defenderArmy: number, terrain: string
  ): { attackerLoss: number; defenderLoss: number; victory: boolean } => {
    let terrainBonus = 1;
    if (terrain === 'mountain') terrainBonus = 1.3;
    else if (terrain === 'forest') terrainBonus = 1.15;
    else if (terrain === 'water') terrainBonus = 1.4;

    const effectiveDefender = Math.floor(defenderArmy * terrainBonus);
    const totalPower = attackerArmy + effectiveDefender;
    if (totalPower === 0) return { attackerLoss: 0, defenderLoss: 0, victory: true };

    const winChance = attackerArmy / totalPower;
    const roll = Math.random();
    const victory = roll < (winChance + 0.1);

    const baseCasualtyRate = 0.2 + Math.random() * 0.3;
    let attackerLoss: number;
    let defenderLoss: number;

    if (victory) {
      attackerLoss = Math.floor(attackerArmy * baseCasualtyRate * 0.6);
      defenderLoss = defenderArmy;
    } else {
      attackerLoss = Math.floor(attackerArmy * baseCasualtyRate);
      defenderLoss = Math.floor(defenderArmy * baseCasualtyRate * 0.5);
    }

    return { attackerLoss, defenderLoss, victory };
  }, []);

  const attackCell = useCallback(() => {
    if (!selectedCell) {
      addEvent('请先选择一个敌方领土', 'warning');
      return false;
    }
    const cell = grid[selectedCell.y]?.[selectedCell.x];
    if (!cell) return false;
    if (isOwnerEmpty(cell.owner)) {
      addEvent('不能攻击无主之地，请使用"购买领土"', 'warning');
      return false;
    }
    if (cell.owner === player.id) {
      addEvent('不能攻击自己的领土', 'warning');
      return false;
    }
    if (cell.owner === 'revealed') {
      addEvent('不能攻击未占领的领土', 'warning');
      return false;
    }
    if (!checkAdjacent(grid, selectedCell.x, selectedCell.y, player.id)) {
      addEvent('只能选择与己方领土相邻的敌方格子发起攻击', 'warning');
      return false;
    }
    if (player.army < 10) {
      addEvent(`军队不足（需要至少 10 军队才能发起攻击）`, 'warning');
      return false;
    }

    const targetNation = aiNations.find(n => n.id === cell.owner);
    const defenderName = targetNation?.name || '未知势力';
    const defenderArmy = cell.armyCount;
    const attackPower = Math.min(player.army, Math.max(10, Math.floor(player.army * 0.3)));

    const result = resolveCombat(attackPower, defenderArmy, cell.terrain);

    const newPlayer = { ...player, army: Math.max(0, player.army - result.attackerLoss) };
    const newGrid = grid.map(row => row.map(c => ({ ...c })));
    const newAiNations = aiNations.map(n => ({ ...n, territories: new Set(n.territories), cities: [...n.cities], relations: new Map(n.relations) }));

    if (result.victory) {
      newGrid[selectedCell.y][selectedCell.x] = {
        ...cell,
        owner: player.id,
        armyCount: Math.max(0, attackPower - result.attackerLoss),
      };
      newPlayer.territories = new Set(player.territories);
      newPlayer.territories.add(`${selectedCell.x},${selectedCell.y}`);

      const defenderIdx = newAiNations.findIndex(n => n.id === cell.owner);
      if (defenderIdx >= 0) {
        newAiNations[defenderIdx].territories.delete(`${selectedCell.x},${selectedCell.y}`);
        newAiNations[defenderIdx].army = Math.max(0, (aiNations[defenderIdx]?.army || 0) - defenderArmy);
      }

      if (targetNation) {
        newPlayer.relations = new Map(player.relations);
        const currentRel = newPlayer.relations.get(targetNation.id) || 0;
        newPlayer.relations.set(targetNation.id, Math.min(currentRel, -30));
        newAiNations[defenderIdx].relations.set(player.id, Math.min(
          newAiNations[defenderIdx].relations.get(player.id) || 0, -30
        ));
      }

      // Nation destruction check
      let destroyedNations: string[] = [];
      for (let i = newAiNations.length - 1; i >= 0; i--) {
        if (newAiNations[i].territories.size === 0) {
          destroyedNations.push(newAiNations[i].name);
          newAiNations[i].cities.forEach(city => {
            if (newGrid[city.y] && newGrid[city.y][city.x]) {
              newGrid[city.y][city.x] = {
                ...newGrid[city.y][city.x],
                hasCity: false,
                cityName: undefined,
                armyCount: 0,
                owner: player.id,
              };
              newPlayer.territories.add(`${city.x},${city.y}`);
            }
          });
          newAiNations.splice(i, 1);
        }
      }

      setPlayer(newPlayer);
      setAiNations(newAiNations);
      setGrid(newGrid);
      setGameStatus('war');

      addEvent(
        `攻占了 ${defenderName} 的领土 (${selectedCell.x}, ${selectedCell.y})！` +
        ` 我方损失 ${result.attackerLoss} 军队，歼灭守军 ${defenderArmy} 人。`,
        'success'
      );
      destroyedNations.forEach(name => {
        addEvent(`${name} 的领土已全部沦陷！${name} 灭亡了！`, 'danger');
      });
      if (newAiNations.length === 0) {
        addEvent(`恭喜！你统一了整片大陆！${newPlayer.name} 成为唯一的霸主！`, 'success');
        setGameStatus('peace');
      }
    } else {
      newGrid[selectedCell.y][selectedCell.x] = {
        ...cell,
        armyCount: Math.max(0, defenderArmy - result.defenderLoss),
      };
      if (targetNation) {
        const defenderIdx = newAiNations.findIndex(n => n.id === cell.owner);
        if (defenderIdx >= 0) {
          newAiNations[defenderIdx].army = Math.max(0, (aiNations[defenderIdx]?.army || 0) - result.defenderLoss);
        }
      }
      setPlayer(newPlayer);
      setAiNations(newAiNations);
      setGrid(newGrid);
      addEvent(
        `攻击 ${defenderName} 的领土 (${selectedCell.x}, ${selectedCell.y}) 失败！` +
        ` 我方损失 ${result.attackerLoss} 军队，敌方损失 ${result.defenderLoss} 军队。`,
        'danger'
      );
    }
    return true;
  }, [selectedCell, grid, player, aiNations, addEvent, resolveCombat]);

  const handleDiplomacyAction = useCallback((action: string, targetId: string) => {
    const target = aiNations.find(n => n.id === targetId);
    if (!target) return;
    const currentRelation = player.relations.get(targetId) || 0;

    switch (action) {
      case 'improve': {
        if (player.gold >= 100) {
          const newPlayer = { ...player, gold: player.gold - 100 };
          newPlayer.relations = new Map(player.relations);
          const newRelation = Math.min(100, currentRelation + 15);
          newPlayer.relations.set(targetId, newRelation);
          setPlayer(newPlayer);
          addEvent(`向 ${target.name} 赠送礼物，关系改善至 ${newRelation}`, 'success');
        } else {
          addEvent('金币不足，无法改善关系', 'warning');
        }
        break;
      }
      case 'alliance': {
        if (player.gold >= 300 && currentRelation >= 50) {
          const newPlayer = { ...player, gold: player.gold - 300 };
          newPlayer.relations = new Map(player.relations);
          newPlayer.relations.set(targetId, 80);
          setPlayer(newPlayer);
          addEvent(`与 ${target.name} 结成联盟！`, 'success');
        } else {
          addEvent(currentRelation < 50
            ? `与 ${target.name} 的关系不够友好，无法结盟`
            : '金币不足，无法结盟',
            'warning'
          );
        }
        break;
      }
      case 'declare_war': {
        const newPlayer = { ...player };
        newPlayer.relations = new Map(player.relations);
        newPlayer.relations.set(targetId, -80);
        setPlayer(newPlayer);
        setAiNations(prev => prev.map(n => {
          if (n.id === targetId) {
            const newN = { ...n };
            newN.relations = new Map(n.relations);
            newN.relations.set(player.id, -80);
            return newN;
          }
          return n;
        }));
        addEvent(`向 ${target.name} 宣战！战争爆发了！`, 'danger');
        setGameStatus('war');
        break;
      }
      case 'gift': {
        if (player.gold >= 50) {
          const newPlayer = { ...player, gold: player.gold - 50 };
          newPlayer.relations = new Map(player.relations);
          const newRelation = Math.min(100, currentRelation + 8);
          newPlayer.relations.set(targetId, newRelation);
          setPlayer(newPlayer);
          addEvent(`向 ${target.name} 赠送了 50 金币，关系改善至 ${newRelation}`, 'success');
        } else {
          addEvent('金币不足，无法赠送礼物', 'warning');
        }
        break;
      }
    }
    setShowDiplomacy(false);
  }, [player, aiNations, addEvent]);

  const handleCheat = useCallback((action: string) => {
    switch (action) {
      case 'gold':
        setPlayer(prev => ({ ...prev, gold: prev.gold + 1000 }));
        addEvent('[破解] 金币 +1000', 'warning');
        break;
      case 'population':
        setPlayer(prev => ({ ...prev, population: prev.population + 1000 }));
        addEvent('[破解] 人口 +1000', 'warning');
        break;
      case 'army':
        setPlayer(prev => ({ ...prev, army: prev.army + 1000 }));
        addEvent('[破解] 军队 +1000', 'warning');
        break;
      case 'happiness':
        setPlayer(prev => ({ ...prev, happiness: 100 }));
        addEvent('[破解] 幸福度设为 100%', 'warning');
        break;
      case 'reset':
        setGameStarted(false);
        setShowCheats(false);
        setTurn(1);
        setEvents([]);
        setPlayer(createNation('player', '', '', '#c9a961'));
        setAiNations([]);
        setGrid([]);
        setSelectedCell(null);
        addEvent('[破解] 游戏已重置', 'warning');
        break;
      case 'reveal': {
        const newGrid = grid.map(row => row.map(c => ({ ...c, owner: c.owner || 'revealed' })));
        setGrid(newGrid);
        addEvent('[破解] 地图全开', 'warning');
        break;
      }
      case 'peace': {
        const newPlayer = { ...player };
        newPlayer.relations = new Map(player.relations);
        aiNations.forEach(n => {
          newPlayer.relations.set(n.id, 50);
        });
        setPlayer(newPlayer);
        setAiNations(prev => prev.map(n => {
          const newN = { ...n };
          newN.relations = new Map(n.relations);
          newN.relations.set(player.id, 50);
          return newN;
        }));
        setGameStatus('peace');
        addEvent('[破解] 所有国家关系设为和平', 'warning');
        break;
      }
    }
  }, [player, aiNations, grid, addEvent]);

  // Load saved game
  const loadSavedGame = useCallback(() => {
    const saved = loadGame();
    if (saved) {
      setPlayer(saved.player);
      setAiNations(saved.aiNations);
      setGrid(saved.grid);
      setTurn(saved.turn);
      setGameStatus(saved.gameStatus);
      setEvents(saved.events);
      setGameStarted(true);
      setShowCheats(false);
      setShowDiplomacy(false);
      setSelectedCell(null);
      setSelectedDiplomacyTarget(null);
      setProcessingTurn(false);
      addEvent(`欢迎回来，${saved.player.name} 的领袖！已恢复第 ${saved.turn} 回合的进度。`, 'success');
    }
  }, [addEvent]);

  // Auto-save
  useEffect(() => {
    if (gameStarted && grid.length > 0) {
      const timeoutId = setTimeout(() => {
        saveGame(player, aiNations, grid, turn, gameStatus, events);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [player, aiNations, grid, turn, gameStatus, events, gameStarted]);

  // ===== END TURN (OPTIMIZED AI + ENHANCED EVENTS) =====
  const endTurn = useCallback(() => {
    if (processingTurn) return;
    setProcessingTurn(true);

    setTimeout(() => {
      try {
        let newPlayer = { ...player };
        newPlayer.relations = new Map(player.relations);
        newPlayer.territories = new Set(player.territories);
        newPlayer.cities = [...player.cities];

        // Resource value bonus calculation
        let territoryResourceBonus = 0;
        newPlayer.territories.forEach(key => {
          const [x, y] = key.split(',').map(Number);
          const cell = grid[y]?.[x];
          if (cell) territoryResourceBonus += cell.resourceValue * 3;
        });
        let cityResourceBonus = 0;
        newPlayer.cities.forEach(city => {
          const cell = grid[city.y]?.[city.x];
          if (cell) cityResourceBonus += cell.resourceValue * 8;
        });

        const income = BASE_INCOME + newPlayer.cities.length * CITY_INCOME + territoryResourceBonus + cityResourceBonus;
        const popGrowth = newPlayer.cities.length * CITY_POP_GROWTH + Math.floor(territoryResourceBonus / 5);
        let incomeMultiplier = 1;
        if (newPlayer.happiness >= 80) incomeMultiplier = 1.2;
        else if (newPlayer.happiness <= 30) incomeMultiplier = 0.8;

        newPlayer.gold += Math.floor(income * incomeMultiplier);
        newPlayer.population += popGrowth;

        // ===== AI TURN =====
        const newAiNations = aiNations.map(n => {
          const nation = { ...n };
          nation.relations = new Map(n.relations);
          nation.territories = new Set(n.territories);
          nation.cities = [...n.cities];
          return nation;
        });

        // CRITICAL FIX: Rebuild territories from grid (grid is the single source of truth)
        // This ensures territories are always in sync with the actual grid ownership
        newAiNations.forEach(nation => {
          const realTerritories = new Set<string>();
          for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
              if (grid[y][x].owner === nation.id) {
                realTerritories.add(`${x},${y}`);
              }
            }
          }
          nation.territories = realTerritories;
        });

        // Now process each AI's turn with synced territories
        newAiNations.forEach(nation => {
          // AI resource income
          let aiTerritoryBonus = 0;
          nation.territories.forEach(key => {
            const [x, y] = key.split(',').map(Number);
            const cell = grid[y]?.[x];
            if (cell) aiTerritoryBonus += cell.resourceValue * 3;
          });
          let aiCityBonus = 0;
          nation.cities.forEach(city => {
            const cell = grid[city.y]?.[city.x];
            if (cell) aiCityBonus += cell.resourceValue * 8;
          });
          const nationIncome = BASE_INCOME + nation.cities.length * CITY_INCOME + aiTerritoryBonus + aiCityBonus;
          nation.gold += nationIncome;

          // AI Build City (BALANCED: 25%)
          if (nation.gold >= 200 && nation.population >= 100 && Math.random() < 0.25) {
            const borderCells: { x: number; y: number }[] = [];
            nation.territories.forEach(key => {
              const [tx, ty] = key.split(',').map(Number);
              const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
              dirs.forEach(([dx, dy]) => {
                const nx = tx + dx, ny = ty + dy;
                if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                  const c = grid[ny]?.[nx];
                  if (c && !c.hasCity && c.terrain !== 'water' && c.owner === nation.id && !borderCells.find(b => b.x === nx && b.y === ny)) {
                    borderCells.push({ x: nx, y: ny });
                  }
                }
              });
            });
            if (borderCells.length > 0) {
              const cell = borderCells[Math.floor(Math.random() * borderCells.length)];
              nation.gold -= 200;
              nation.population -= 100;
              const cityName = generateCityName(nation);
              nation.cities.push({ x: cell.x, y: cell.y, name: cityName });
            }
          }

          // AI Recruit (BALANCED: 35%)
          if (nation.gold >= 100 && nation.population >= 50 && Math.random() < 0.35) {
            const recruitCount = Math.min(50, Math.floor(nation.population * 0.2));
            nation.gold -= 100;
            nation.population -= recruitCount;
            nation.army += recruitCount;
          }

          // AI Expand Territory (BALANCED: 25%)
          if (nation.gold >= 150 && Math.random() < 0.25) {
            const borderCells: { x: number; y: number }[] = [];
            nation.territories.forEach(key => {
              const [tx, ty] = key.split(',').map(Number);
              const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
              dirs.forEach(([dx, dy]) => {
                const nx = tx + dx, ny = ty + dy;
                if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                  const c = grid[ny]?.[nx];
                  if (c && isOwnerEmpty(c.owner) && !borderCells.find(b => b.x === nx && b.y === ny)) {
                    borderCells.push({ x: nx, y: ny });
                  }
                }
              });
            });
            if (borderCells.length > 0) {
              const cell = borderCells[Math.floor(Math.random() * borderCells.length)];
              nation.gold -= 150;
              nation.territories.add(`${cell.x},${cell.y}`);
            }
          }

          // AI Attack Player (BALANCED: 25%)
          const relationToPlayer = nation.relations.get(player.id) || 0;
          if (relationToPlayer <= -30 && nation.army >= 20 && Math.random() < 0.25) {
            const enemyBorderCells: { x: number; y: number }[] = [];
            nation.territories.forEach(key => {
              const [tx, ty] = key.split(',').map(Number);
              const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
              dirs.forEach(([dx, dy]) => {
                const nx = tx + dx, ny = ty + dy;
                if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                  const c = grid[ny]?.[nx];
                  if (c && c.owner === player.id && !enemyBorderCells.find(b => b.x === nx && b.y === ny)) {
                    enemyBorderCells.push({ x: nx, y: ny });
                  }
                }
              });
            });
            if (enemyBorderCells.length > 0) {
              const targetCell = enemyBorderCells[Math.floor(Math.random() * enemyBorderCells.length)];
              const cell = grid[targetCell.y]?.[targetCell.x];
              if (cell) {
                const attackPower = Math.min(nation.army, Math.max(10, Math.floor(nation.army * 0.25)));
                const result = resolveCombat(attackPower, cell.armyCount, cell.terrain);
                nation.army = Math.max(0, nation.army - result.attackerLoss);
                if (result.victory) {
                  nation.territories.add(`${targetCell.x},${targetCell.y}`);
                  newPlayer.territories.delete(`${targetCell.x},${targetCell.y}`);
                }
              }
            }
          }

          // AI Attack AI (BALANCED: 15%)
          aiNations.forEach(other => {
            if (other.id === nation.id) return;
            const rel = nation.relations.get(other.id) || 0;
            if (rel <= -30 && nation.army >= 30 && Math.random() < 0.15) {
              const enemyBorderCells: { x: number; y: number }[] = [];
              nation.territories.forEach(key => {
                const [tx, ty] = key.split(',').map(Number);
                const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                dirs.forEach(([dx, dy]) => {
                  const nx = tx + dx, ny = ty + dy;
                  if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                    const c = grid[ny]?.[nx];
                    if (c && c.owner === other.id && !enemyBorderCells.find(b => b.x === nx && b.y === ny)) {
                      enemyBorderCells.push({ x: nx, y: ny });
                    }
                  }
                });
              });
              if (enemyBorderCells.length > 0) {
                const targetCell = enemyBorderCells[Math.floor(Math.random() * enemyBorderCells.length)];
                const cell = grid[targetCell.y]?.[targetCell.x];
                if (cell) {
                  const attackPower = Math.min(nation.army, Math.max(10, Math.floor(nation.army * 0.2)));
                  const result = resolveCombat(attackPower, cell.armyCount, cell.terrain);
                  nation.army = Math.max(0, nation.army - result.attackerLoss);
                  if (result.victory) {
                    nation.territories.add(`${targetCell.x},${targetCell.y}`);
                    const defenderIdx = newAiNations.findIndex(n => n.id === other.id);
                    if (defenderIdx >= 0) {
                      newAiNations[defenderIdx].territories.delete(`${targetCell.x},${targetCell.y}`);
                    }
                  }
                }
              }
            }
          });

          // AI diplomatic change (15% -> was 10%)
          if (Math.random() < 0.15) {
            const relationChange = Math.random() < 0.5 ? 10 : -10;
            const currentRelation = nation.relations.get(player.id) || 0;
            nation.relations.set(player.id, Math.max(-100, Math.min(100, currentRelation + relationChange)));
          }

          return nation;
        });

        // Apply AI changes to grid
        const newGrid = grid.map(row => row.map(c => ({ ...c })));
        newAiNations.forEach(nation => {
          nation.territories.forEach(key => {
            const [x, y] = key.split(',').map(Number);
            if (newGrid[y] && newGrid[y][x] && isOwnerEmpty(newGrid[y][x].owner)) {
              newGrid[y][x] = { ...newGrid[y][x], owner: nation.id };
            }
          });
          nation.cities.forEach(city => {
            if (newGrid[city.y] && newGrid[city.y][city.x]) {
              newGrid[city.y][city.x] = {
                ...newGrid[city.y][city.x],
                hasCity: true,
                cityName: city.name,
              };
            }
          });
        });

        // ===== ENHANCED RANDOM EVENTS (30% -> was 20%) =====
        let eventMessages: string[] = [];
        if (Math.random() < 0.3) {
          const randomEvents = [
            { name: '地震', effect: (p: Nation) => { p.happiness = Math.max(0, p.happiness - 12); p.population = Math.max(0, p.population - 60); }, message: (n: string) => `${n} 发生了强烈地震！房屋倒塌，幸福度 -12，人口 -60`, type: 'danger' as const },
            { name: '金矿', effect: (p: Nation) => { p.gold += 250; }, message: (n: string) => `${n} 的探矿队发现了大型金矿！金币 +250`, type: 'success' as const },
            { name: '瘟疫', effect: (p: Nation) => { p.population = Math.max(0, p.population - 120); p.happiness = Math.max(0, p.happiness - 18); }, message: (n: string) => `瘟疫在 ${n} 蔓延！大量人口病倒，人口 -120，幸福度 -18`, type: 'danger' as const },
            { name: '商队', effect: (p: Nation) => { p.gold += 120; p.population += 20; }, message: (n: string) => `来自远方的商队抵达了 ${n} 的首都！贸易繁荣，金币 +120，人口 +20`, type: 'success' as const },
            { name: '叛乱', effect: (p: Nation) => { p.army = Math.max(0, p.army - 25); p.happiness = Math.max(0, p.happiness - 25); }, message: (n: string) => `${n} 的边境地区爆发了武装叛乱！军队 -25，幸福度 -25`, type: 'danger' as const },
            { name: '丰收', effect: (p: Nation) => { p.population += 100; p.happiness = Math.min(100, p.happiness + 15); }, message: (n: string) => `${n} 今年风调雨顺，粮食大丰收！人口 +100，幸福度 +15`, type: 'success' as const },
            { name: '洪水', effect: (p: Nation) => { p.gold = Math.max(0, p.gold - 80); p.happiness = Math.max(0, p.happiness - 8); }, message: (n: string) => `暴雨引发洪水，${n} 遭受损失！金币 -80，幸福度 -8`, type: 'danger' as const },
            { name: '贤者', effect: (p: Nation) => { p.happiness = Math.min(100, p.happiness + 20); p.gold += 50; }, message: (n: string) => `一位贤者来到 ${n} 传播智慧，民心大悦！幸福度 +20，金币 +50`, type: 'success' as const },
            { name: '战争难民', effect: (p: Nation) => { p.population += 60; p.happiness = Math.max(0, p.happiness - 5); }, message: (n: string) => `邻国战乱，大量难民涌入 ${n}！人口 +60，幸福度 -5`, type: 'warning' as const },
            { name: '盗匪', effect: (p: Nation) => { p.gold = Math.max(0, p.gold - 60); }, message: (n: string) => `盗匪袭击了 ${n} 的运金车队！金币 -60`, type: 'danger' as const },
            { name: '科技突破', effect: (p: Nation) => { p.gold += 80; p.happiness = Math.min(100, p.happiness + 8); }, message: (n: string) => `${n} 的工匠发明了新农具，生产力提升！金币 +80，幸福度 +8`, type: 'success' as const },
            { name: '节日', effect: (p: Nation) => { p.happiness = Math.min(100, p.happiness + 12); p.population += 30; }, message: (n: string) => `${n} 举办盛大庆典！幸福度 +12，人口 +30`, type: 'success' as const },
          ];
          const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
          event.effect(newPlayer);
          eventMessages.push(event.message(newPlayer.name));
          if (event.type === 'danger') setGameStatus('crisis');
        }

        // ===== NATION DESTRUCTION CHECK =====
        let destroyedNations: string[] = [];
        for (let i = newAiNations.length - 1; i >= 0; i--) {
          if (newAiNations[i].territories.size === 0) {
            destroyedNations.push(newAiNations[i].name);
            newAiNations[i].cities.forEach(city => {
              if (newGrid[city.y] && newGrid[city.y][city.x]) {
                newGrid[city.y][city.x] = {
                  ...newGrid[city.y][city.x],
                  hasCity: false,
                  cityName: undefined,
                  armyCount: 0,
                  owner: null,
                };
              }
            });
            newAiNations.splice(i, 1);
          }
        }
        if (newPlayer.territories.size === 0) {
          destroyedNations.push(newPlayer.name);
          eventMessages.push(`你的国家 ${newPlayer.name} 的领土已全部沦陷！你被灭亡了！`);
        }

        // Commit all state changes
        setPlayer(newPlayer);
        setAiNations(newAiNations);
        setGrid(newGrid);
        setTurn(prev => prev + 1);

        destroyedNations.forEach(name => {
          eventMessages.push(`${name} 的领土已全部沦陷！${name} 灭亡了！`);
        });

        // Log events
        eventIdRef.current += 1;
        setEvents(prev => {
          const newEvents = [...prev];
          newAiNations.forEach(nation => {
            if (Math.random() < 0.5 && nation.gold >= 200) {
              newEvents.push({ id: ++eventIdRef.current, turn: turn + 1, timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), type: 'info', message: `${nation.name} 建立了新的城市` });
            }
            if (Math.random() < 0.6 && nation.gold >= 100) {
              newEvents.push({ id: ++eventIdRef.current, turn: turn + 1, timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), type: 'info', message: `${nation.name} 招募了新的军队` });
            }
            if (Math.random() < 0.4 && nation.gold >= 150) {
              newEvents.push({ id: ++eventIdRef.current, turn: turn + 1, timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), type: 'info', message: `${nation.name} 扩张了领土` });
            }
          });
          eventMessages.forEach(msg => {
            newEvents.push({ id: ++eventIdRef.current, turn: turn + 1, timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), type: 'info', message: msg });
          });
          newEvents.push({ id: ++eventIdRef.current, turn: turn + 1, timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), type: 'info', message: `第 ${turn} 回合结束，进入第 ${turn + 1} 回合` });
          if (newEvents.length > 50) return newEvents.slice(-50);
          return newEvents;
        });
      } catch (err: any) {
        console.error('End turn error:', err);
      } finally {
        setProcessingTurn(false);
      }
    }, 100);
  }, [player, aiNations, grid, turn, processingTurn, resolveCombat]);

  return {
    player,
    aiNations,
    grid,
    turn,
    gameStarted,
    selectedCell,
    showDiplomacy,
    showCheats,
    gameStatus,
    selectedDiplomacyTarget,
    events,
    processingTurn,
    setSelectedCell,
    setShowDiplomacy,
    setShowCheats,
    setSelectedDiplomacyTarget,
    startGame,
    loadSavedGame,
    buildCity,
    recruitArmy,
    buyTerritory,
    attackCell,
    handleDiplomacyAction,
    handleCheat,
    endTurn,
    addEvent,
  };
}
