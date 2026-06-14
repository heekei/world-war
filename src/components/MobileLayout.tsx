import { useState, useCallback } from 'react';
import { Building2, Swords, Handshake, ShoppingCart, Flag, Crosshair, ScrollText, Shield, Coins, Users, Smile, Clock, X, Map } from 'lucide-react';
import type { Cell, Nation, GameEvent } from '@/types/game';
import { getTerrainLabel, getHappinessColor } from '@/utils/colors';
import { GameCanvas } from './GameCanvas';
import { EventLog } from './EventLog';
import { DiplomacyModal } from './DiplomacyModal';

interface MobileLayoutProps {
  player: Nation;
  aiNations: Nation[];
  grid: Cell[][];
  turn: number;
  selectedCell: { x: number; y: number } | null;
  events: GameEvent[];
  processingTurn: boolean;
  onCellClick: (x: number, y: number) => void;
  onBuildCity: () => boolean;
  onRecruitArmy: () => boolean;
  onBuyTerritory: () => boolean;
  onAttack: () => boolean;
  onEndTurn: () => void;
  onDiplomacyAction: (action: string, targetId: string) => void;
}

export function MobileLayout({
  player, aiNations, grid, turn, selectedCell, events,
  processingTurn, onCellClick, onBuildCity, onRecruitArmy,
  onBuyTerritory, onAttack, onEndTurn, onDiplomacyAction,
}: MobileLayoutProps) {
  const [mainTab, setMainTab] = useState<'map' | 'log'>('map');
  const [showDiplomacy, setShowDiplomacy] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'danger' | 'info' | 'warning' } | null>(null);

  const selectedCellData = selectedCell && grid.length > 0
    ? grid[selectedCell.y]?.[selectedCell.x] || null
    : null;

  const happinessColor = getHappinessColor(player.happiness);

  // Show toast helper
  const showToast = useCallback((message: string, type: 'success' | 'danger' | 'info' | 'warning' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  // ===== ALL ACTION WRAPPERS WITH TOAST =====
  const handleBuildCity = useCallback(() => {
    const ok = onBuildCity();
    showToast(ok ? '🏗️ 城市建造成功！' : '❌ 无法建造城市', ok ? 'success' : 'danger');
  }, [onBuildCity, showToast]);

  const handleRecruitArmy = useCallback(() => {
    const ok = onRecruitArmy();
    showToast(ok ? '⚔️ 招募了 50 名士兵！' : '❌ 资源不足，无法招兵', ok ? 'success' : 'danger');
  }, [onRecruitArmy, showToast]);

  const handleAttack = useCallback(() => {
    const ok = onAttack();
    // Attack has its own detailed toast in useGameState via addEvent
    if (!ok) showToast('❌ 无法发起攻击', 'danger');
  }, [onAttack, showToast]);

  const handleBuyTerritory = useCallback(() => {
    const ok = onBuyTerritory();
    showToast(ok ? '🛒 领土购买成功！' : '❌ 无法购买领土', ok ? 'success' : 'danger');
  }, [onBuyTerritory, showToast]);

  const handleEndTurn = useCallback(() => {
    onEndTurn();
    showToast('⏳ 回合结束，AI 行动中...', 'info');
  }, [onEndTurn, showToast]);

  // Determine available actions for selected cell with reason text
  // 'revealed' is from the cheat menu "map reveal" - visually neutral but owner='revealed'
  const isOwnerEmpty = (o: string | null | undefined) => o == null || o === 'revealed';

  const cellActions = selectedCellData
    ? [
        {
          id: 'build',
          label: '建城',
          icon: <Building2 size={16} />,
          color: '#5a9e6f',
          cost: '💰200 👥100',
          check: () => {
            if (selectedCellData.owner !== player.id) return { ok: false, reason: '只能在自己的领土上建城' };
            if (selectedCellData.hasCity) return { ok: false, reason: '该位置已有城市' };
            if (selectedCellData.terrain === 'water') return { ok: false, reason: '无法在水域建城' };
            if (player.gold < 200) return { ok: false, reason: `金币不足 (需要200, 现有${player.gold})` };
            if (player.population < 100) return { ok: false, reason: `人口不足 (需要100, 现有${player.population})` };
            return { ok: true, reason: '' };
          },
          onClick: handleBuildCity,
        },
        {
          id: 'buy',
          label: '买地',
          icon: <ShoppingCart size={16} />,
          color: '#c9a961',
          cost: '💰150',
          check: () => {
            if (!isOwnerEmpty(selectedCellData.owner)) return { ok: false, reason: '该领土已被占领' };
            if (player.gold < 150) return { ok: false, reason: `金币不足 (需要150, 现有${player.gold})` };
            // Adjacency check
            const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
            const adjacent = dirs.some(([dx,dy]) => {
              const nx = selectedCellData.x + dx, ny = selectedCellData.y + dy;
              return nx >= 0 && nx < 20 && ny >= 0 && ny < 20 && grid[ny]?.[nx]?.owner === player.id;
            });
            if (!adjacent) return { ok: false, reason: '需与现有领土相邻' };
            return { ok: true, reason: '' };
          },
          onClick: handleBuyTerritory,
        },
        {
          id: 'attack',
          label: '攻击',
          icon: <Crosshair size={16} />,
          color: '#c25151',
          cost: '⚔️≥10军队',
          check: () => {
            if (isOwnerEmpty(selectedCellData.owner)) return { ok: false, reason: '不能攻击无主之地' };
            if (selectedCellData.owner === player.id) return { ok: false, reason: '不能攻击自己的领土' };
            if (selectedCellData.owner === 'revealed') return { ok: false, reason: '不能攻击已探索区域' };
            if (player.army < 10) return { ok: false, reason: `军队不足 (需要10, 现有${player.army})` };
            const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
            const adjacent = dirs.some(([dx,dy]) => {
              const nx = selectedCellData.x + dx, ny = selectedCellData.y + dy;
              return nx >= 0 && nx < 20 && ny >= 0 && ny < 20 && grid[ny]?.[nx]?.owner === player.id;
            });
            if (!adjacent) return { ok: false, reason: '需与己方领土相邻' };
            return { ok: true, reason: '' };
          },
          onClick: handleAttack,
        },
        {
          id: 'recruit',
          label: '招兵',
          icon: <Swords size={16} />,
          color: '#4a80b2',
          cost: '💰100 👥50',
          check: () => {
            if (player.gold < 100) return { ok: false, reason: `金币不足 (需要100, 现有${player.gold})` };
            if (player.population < 50) return { ok: false, reason: `人口不足 (需要50, 现有${player.population})` };
            return { ok: true, reason: '' };
          },
          onClick: handleRecruitArmy,
        },
      ]
    : [];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'hidden',
    }}>
      {/* ============ TOP RESOURCE BAR ============ */}
      <div className="resource-bar" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 12px',
        flexShrink: 0,
        gap: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <Shield size={16} color={player.color} style={{ flexShrink: 0 }} />
          <span style={{
            fontFamily: '"Noto Serif SC", serif',
            fontSize: 14,
            fontWeight: 700,
            color: 'var(--accent-gold)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {player.name}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <ResourceIcon icon={<Coins size={13} color="#c9a961" />} value={player.gold} />
          <ResourceIcon icon={<Users size={13} color="#4a80b2" />} value={player.population} />
          <ResourceIcon icon={<Swords size={13} color="#c25151" />} value={player.army} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Smile size={13} color={happinessColor} />
            <span className="mono-value" style={{ fontSize: 11, color: happinessColor, fontWeight: 600 }}>
              {player.happiness}%
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, borderLeft: '1px solid #21262d', paddingLeft: 8 }}>
            <Clock size={11} color="#555b66" />
            <span style={{ fontSize: 11, color: '#8b949e', fontWeight: 600 }}>{turn}</span>
          </div>
        </div>
      </div>

      {/* ============ MAIN TAB SWITCHER ============ */}
      <div style={{
        display: 'flex',
        flexShrink: 0,
        background: 'rgba(22, 27, 34, 0.95)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}>
        <TabButton
          icon={<Map size={14} />}
          label="地图"
          active={mainTab === 'map'}
          onClick={() => setMainTab('map')}
        />
        <TabButton
          icon={<ScrollText size={14} />}
          label={`日志 ${events.length > 0 ? `(${events.length})` : ''}`}
          active={mainTab === 'log'}
          onClick={() => setMainTab('log')}
        />
      </div>

      {/* ============ MAIN CONTENT ============ */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', position: 'relative' }}>

        {/* Map View */}
        {mainTab === 'map' && (
          <>
            {/* Canvas */}
            <div style={{ flex: 1, minHeight: 0, display: 'flex', padding: 8 }}>
              <GameCanvas
                grid={grid}
                player={player}
                aiNations={aiNations}
                selectedCell={selectedCell}
                onCellClick={onCellClick}
              />
            </div>

            {/* ===== GLOBAL ACTION PANEL (no cell selected) ===== */}
            {!selectedCellData && (
              <div
                className="game-panel"
                style={{ margin: '0 8px 8px', padding: '12px 14px', flexShrink: 0 }}
              >
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <QuickActionButton
                    icon={<Swords size={14} />}
                    label="招兵"
                    cost={`💰100 👥50`}
                    color="#c25151"
                    onClick={handleRecruitArmy}
                    disabled={player.gold < 100 || player.population < 50}
                  />
                  <QuickActionButton
                    icon={<Handshake size={14} />}
                    label="外交"
                    cost="查看关系"
                    color="#4a80b2"
                    onClick={() => setShowDiplomacy(true)}
                  />
                  <QuickActionButton
                    icon={<Flag size={14} />}
                    label={processingTurn ? '处理中' : '结束回合'}
                    cost=""
                    color="#8b5cf6"
                    onClick={handleEndTurn}
                    disabled={processingTurn}
                  />
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 6, color: '#555b66',
                  fontSize: 12, marginTop: 10, paddingTop: 10, borderTop: '1px solid #21262d',
                }}>
                  <Map size={14} />
                  <span>点击地图上的格子查看详情和专属操作</span>
                </div>
              </div>
            )}

            {/* ===== CELL INFO CARD (when cell selected) ===== */}
            {selectedCellData && (
              <div
                className="game-panel"
                style={{
                  margin: '0 8px 8px',
                  padding: '12px 14px',
                  flexShrink: 0,
                  animation: 'slide-up 0.3s ease forwards',
                }}
              >
                {/* Cell Header */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  marginBottom: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: '#8b949e',
                      background: '#0d1117', padding: '2px 8px', borderRadius: 6,
                    }}>
                      ({selectedCellData.x}, {selectedCellData.y})
                    </span>
                    <span style={{ fontSize: 14, color: '#e8e8e8', fontWeight: 600 }}>
                      {getTerrainLabel(selectedCellData.terrain)}
                    </span>
                    <span style={{ fontSize: 12, color: '#555b66' }}>
                      {selectedCellData.owner === player.id
                        ? '己方领土'
                        : isOwnerEmpty(selectedCellData.owner)
                          ? '无主之地'
                          : selectedCellData.owner === 'revealed'
                            ? '已探索'
                            : (aiNations.find(n => n.id === selectedCellData.owner)?.name || '敌方')}
                    </span>
                  </div>
                  <button
                    onClick={() => onCellClick(-1, -1)}
                    style={{ background: 'transparent', border: 'none', color: '#555b66', cursor: 'pointer', padding: 4 }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Quick Info Row */}
                <div style={{ display: 'flex', gap: 16, marginBottom: 10, fontSize: 12 }}>
                  <span style={{ color: '#c9a961' }}>
                    {'★'.repeat(selectedCellData.resourceValue)}{'☆'.repeat(5 - selectedCellData.resourceValue)}
                  </span>
                  <span style={{ color: '#5a9e6f' }}>+{selectedCellData.resourceValue * 3}金币/回合</span>
                  {selectedCellData.hasCity && (
                    <span style={{ color: '#4a80b2' }}>🏙 {selectedCellData.cityName}</span>
                  )}
                  {selectedCellData.armyCount > 0 && (
                    <span style={{ color: '#c25151' }}>⚔️ {selectedCellData.armyCount}</span>
                  )}
                </div>

                {/* All Actions with availability reasons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {cellActions.map(action => {
                    const result = action.check();
                    return (
                      <button
                        key={action.id}
                        onClick={action.onClick}
                        disabled={!result.ok}
                        title={result.reason}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          padding: '10px 14px', borderRadius: 10,
                          background: result.ok ? action.color + '18' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${result.ok ? action.color + '40' : '#1a1f2e'}`,
                          color: result.ok ? action.color : '#555b66',
                          fontSize: 14, fontWeight: 600,
                          fontFamily: '"Noto Sans SC", sans-serif',
                          cursor: result.ok ? 'pointer' : 'not-allowed',
                          opacity: result.ok ? 1 : 0.6,
                          transition: 'all 0.2s ease',
                          width: '100%',
                          textAlign: 'left',
                        }}
                      >
                        {action.icon}
                        <span style={{ flex: 1 }}>{action.label}</span>
                        <span style={{ fontSize: 11, opacity: result.ok ? 0.7 : 0.5, marginRight: 8 }}>{action.cost}</span>
                        {!result.ok && (
                          <span style={{ fontSize: 11, color: '#c25151', fontWeight: 400 }}>{result.reason}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===== BOTTOM ACTION BAR ===== */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-around',
              padding: '6px 8px', background: 'rgba(22, 27, 34, 0.95)',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)', flexShrink: 0,
            }}>
              <BottomActionButton icon={<Handshake size={20} />} label="外交" color="#4a80b2" onClick={() => setShowDiplomacy(true)} />
              <BottomActionButton icon={<Swords size={20} />} label="招兵" color="#c25151" onClick={handleRecruitArmy} disabled={player.gold < 100 || player.population < 50} />
              <BottomActionButton icon={<Flag size={20} />} label={processingTurn ? '处理中' : '回合'} color="#8b5cf6" onClick={handleEndTurn} disabled={processingTurn} />
            </div>
          </>
        )}

        {/* Log View */}
        {mainTab === 'log' && (
          <div style={{ flex: 1, padding: 8, overflow: 'hidden' }}>
            <EventLog events={events} />
          </div>
        )}
      </div>

      {/* ============ DIPLOMACY MODAL ============ */}
      {showDiplomacy && (
        <DiplomacyModal
          player={player}
          aiNations={aiNations}
          onClose={() => setShowDiplomacy(false)}
          onAction={(action, targetId) => {
            onDiplomacyAction(action, targetId);
            setShowDiplomacy(false);
          }}
        />
      )}

      {/* ============ TOAST NOTIFICATION ============ */}
      {toast && (
        <div
          style={{
            position: 'fixed', top: 60, left: '50%', transform: 'translateX(-50%)',
            zIndex: 500, padding: '10px 20px', borderRadius: 12,
            fontSize: 14, fontWeight: 600, fontFamily: '"Noto Sans SC", sans-serif',
            color: '#e8e8e8',
            background: toast.type === 'success'
              ? 'rgba(90, 158, 111, 0.92)'
              : toast.type === 'danger'
                ? 'rgba(194, 81, 81, 0.92)'
                : toast.type === 'warning'
                  ? 'rgba(201, 169, 97, 0.92)'
                  : 'rgba(74, 128, 178, 0.92)',
            backdropFilter: 'blur(10px)',
            border: `1px solid ${toast.type === 'success' ? '#5a9e6f' : toast.type === 'danger' ? '#c25151' : toast.type === 'warning' ? '#c9a961' : '#4a80b2'}`,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            animation: 'slide-down 0.3s ease, fade-out 0.3s ease 2.2s forwards',
            whiteSpace: 'nowrap', pointerEvents: 'none',
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

/* ==================== Sub Components ==================== */

function ResourceIcon({ icon, value }: { icon: React.ReactNode; value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
      {icon}
      <span className="mono-value" style={{ fontSize: 11, color: '#e8e8e8', fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function TabButton({ icon, label, active, onClick }: {
  icon: React.ReactNode; label: string; active: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        padding: '10px 0', background: 'transparent', border: 'none',
        borderBottom: active ? '2px solid #c9a961' : '2px solid transparent',
        color: active ? '#c9a961' : '#555b66', fontSize: 13, fontWeight: 600,
        fontFamily: '"Noto Sans SC", sans-serif', cursor: 'pointer', transition: 'all 0.2s ease',
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function BottomActionButton({ icon, label, color, onClick, disabled }: {
  icon: React.ReactNode; label: string; color: string;
  onClick: () => void; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        background: 'transparent', border: 'none',
        color: disabled ? '#333' : color, fontSize: 10,
        fontFamily: '"Noto Sans SC", sans-serif', fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.3 : 1,
        padding: '6px 12px', borderRadius: 8, transition: 'background 0.2s', flex: 1,
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function QuickActionButton({ icon, label, cost, color, onClick, disabled }: {
  icon: React.ReactNode; label: string; cost: string; color: string;
  onClick: () => void; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
        borderRadius: 10, background: disabled ? 'rgba(255,255,255,0.02)' : color + '15',
        border: `1px solid ${disabled ? '#1a1f2e' : color + '35'}`,
        color: disabled ? '#555b66' : '#e8e8e8', fontSize: 14, fontWeight: 600,
        fontFamily: '"Noto Sans SC", sans-serif', cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1, transition: 'all 0.2s ease',
        flex: '1 1 auto', justifyContent: 'center',
      }}
    >
      <span style={{ color: disabled ? '#555b66' : color }}>{icon}</span>
      <span>{label}</span>
      {cost && <span style={{ fontSize: 11, opacity: 0.6, fontWeight: 400 }}>{cost}</span>}
    </button>
  );
}
