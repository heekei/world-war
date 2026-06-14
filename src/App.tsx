import { useState, useCallback, useEffect } from 'react';
import { AmbientFogParticles } from '@/components/AmbientFogParticles';
import { StartModal } from '@/components/StartModal';
import { ResourceBar } from '@/components/ResourceBar';
import { GameCanvas } from '@/components/GameCanvas';
import { ControlPanel } from '@/components/ControlPanel';
import { EventLog } from '@/components/EventLog';
import { DiplomacyModal } from '@/components/DiplomacyModal';
import { CheatMenu } from '@/components/CheatMenu';
import { TurnTransition } from '@/components/TurnTransition';
import { MobileLayout } from '@/components/MobileLayout';
import { useGameState } from '@/hooks/useGameState';
import { hasSavedGame, clearSavedGame } from '@/utils/storage';

const MOBILE_BREAKPOINT = 1024;

function App() {
  const game = useGameState();
  const [showTransition, setShowTransition] = useState(false);
  const [enteredGame, setEnteredGame] = useState(false);
  const [hasSave, setHasSave] = useState(hasSavedGame);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < MOBILE_BREAKPOINT);

  // Responsive detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleStart = useCallback((name: string, capital: string, color: string) => {
    game.startGame(name, capital, color);
    setHasSave(true);
    setTimeout(() => setEnteredGame(true), 100);
  }, [game]);

  const handleContinue = useCallback(() => {
    game.loadSavedGame();
    setHasSave(true);
    setTimeout(() => setEnteredGame(true), 100);
  }, [game]);

  const handleDeleteSave = useCallback(() => {
    clearSavedGame();
    setHasSave(false);
  }, []);

  const handleEndTurn = useCallback(() => {
    setShowTransition(true);
    setTimeout(() => {
      game.endTurn();
    }, 600);
  }, [game]);

  const handleTransitionComplete = useCallback(() => {
    setShowTransition(false);
  }, []);

  const handleCellClick = useCallback((x: number, y: number) => {
    game.setSelectedCell({ x, y });
  }, [game]);

  // Update game status CSS attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-game-state', game.gameStatus);
  }, [game.gameStatus]);

  const selectedCellData = game.selectedCell && game.grid.length > 0
    ? game.grid[game.selectedCell.y]?.[game.selectedCell.x] || null
    : null;

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: `
        radial-gradient(ellipse 80% 60% at 50% 40%, rgba(10, 36, 99, 0.08) 0%, transparent 60%),
        radial-gradient(ellipse 60% 80% at 80% 20%, rgba(201, 169, 97, 0.04) 0%, transparent 50%),
        #0d1117
      `,
      overflow: 'hidden',
    }}>
      {/* Background Effects */}
      <AmbientFogParticles />

      {/* Start Modal */}
      {!game.gameStarted && (
        <StartModal
          hasSave={hasSave}
          onStart={handleStart}
          onContinue={handleContinue}
          onDeleteSave={handleDeleteSave}
        />
      )}

      {/* ========== MOBILE LAYOUT ========== */}
      {game.gameStarted && isMobile && (
        <MobileLayout
          player={game.player}
          aiNations={game.aiNations}
          grid={game.grid}
          turn={game.turn}
          selectedCell={game.selectedCell}
          events={game.events}
          processingTurn={game.processingTurn}
          onCellClick={handleCellClick}
          onBuildCity={game.buildCity}
          onRecruitArmy={game.recruitArmy}
          onBuyTerritory={game.buyTerritory}
          onAttack={game.attackCell}
          onEndTurn={handleEndTurn}
          onDiplomacyAction={game.handleDiplomacyAction}
        />
      )}

      {/* ========== DESKTOP LAYOUT ========== */}
      {game.gameStarted && !isMobile && (
        <div style={{
          position: 'relative', zIndex: 10,
          display: 'flex', flexDirection: 'column',
          height: '100vh', padding: '72px 16px 16px 16px',
          gap: 16,
          opacity: enteredGame ? 1 : 0,
          transition: 'opacity 0.5s ease',
        }}>
          {/* Resource Bar - Fixed at top */}
          <div
            className="animate-slide-down"
            style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100 }}
          >
            <ResourceBar
              player={game.player}
              turn={game.turn}
              onOpenDiplomacy={() => game.setShowDiplomacy(true)}
              onEndTurn={handleEndTurn}
              processingTurn={game.processingTurn}
            />
          </div>

          {/* Main Content */}
          <div style={{
            display: 'flex', gap: 16, flex: 1, minHeight: 0,
          }}>
            {/* Left: Control Panel */}
            <div className="animate-slide-left">
              <ControlPanel
                selectedCell={selectedCellData}
                onBuildCity={game.buildCity}
                onRecruitArmy={game.recruitArmy}
                onBuyTerritory={game.buyTerritory}
                onAttack={game.attackCell}
                onEndTurn={handleEndTurn}
                playerGold={game.player.gold}
                playerPop={game.player.population}
                playerArmy={game.player.army}
                playerId={game.player.id}
              />
            </div>

            {/* Center: Game Canvas */}
            <div className="animate-scale-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                <GameCanvas
                  grid={game.grid}
                  player={game.player}
                  aiNations={game.aiNations}
                  selectedCell={game.selectedCell}
                  onCellClick={handleCellClick}
                />
              </div>

              {/* Bottom Action Buttons */}
              <div
                className="game-panel animate-slide-up"
                style={{
                  padding: '12px 20px', display: 'flex',
                  justifyContent: 'center', gap: 8,
                }}
              >
                {[
                  { label: '建造城市', action: game.buildCity, accent: '#5a9e6f', disabled: !selectedCellData || selectedCellData.owner !== game.player.id || selectedCellData.hasCity || selectedCellData.terrain === 'water' },
                  { label: '招募军队', action: game.recruitArmy, accent: '#c25151', disabled: game.player.gold < 100 || game.player.population < 50 },
                  { label: '发起攻击', action: game.attackCell, accent: '#c25151', disabled: !selectedCellData || selectedCellData.owner == null || selectedCellData.owner === 'revealed' || selectedCellData.owner === game.player.id || game.player.army < 10 },
                  { label: '外交', action: () => game.setShowDiplomacy(true), accent: '#4a80b2', disabled: false },
                  { label: '购买领土', action: game.buyTerritory, accent: '#c9a961', disabled: !selectedCellData || selectedCellData.owner != null || game.player.gold < 150 },
                  { label: '结束回合', action: handleEndTurn, accent: '#8b5cf6', disabled: game.processingTurn },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    onClick={btn.action}
                    disabled={btn.disabled}
                    style={{
                      height: 36, padding: '0 16px', borderRadius: 12,
                      background: '#1a2230', border: '1px solid #2a3444',
                      color: '#e8e8e8', fontFamily: '"Noto Sans SC", sans-serif',
                      fontSize: 13, fontWeight: 600, cursor: btn.disabled ? 'not-allowed' : 'pointer',
                      opacity: btn.disabled ? 0.4 : 1,
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!btn.disabled) {
                        e.currentTarget.style.borderColor = btn.accent;
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#2a3444';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Event Log */}
            <div
              className="animate-slide-right"
              style={{ width: 320, display: 'flex', flexDirection: 'column' }}
            >
              <EventLog events={game.events} />
            </div>
          </div>
        </div>
      )}

      {/* Diplomacy Modal - Shared */}
      {game.showDiplomacy && (
        <DiplomacyModal
          player={game.player}
          aiNations={game.aiNations}
          onClose={() => game.setShowDiplomacy(false)}
          onAction={game.handleDiplomacyAction}
        />
      )}

      {/* Cheat Menu - Shared */}
      {game.gameStarted && <CheatMenu onCheat={game.handleCheat} />}

      {/* Turn Transition - Shared */}
      {showTransition && (
        <TurnTransition
          turn={game.turn}
          onComplete={handleTransitionComplete}
        />
      )}
    </div>
  );
}

export default App;
