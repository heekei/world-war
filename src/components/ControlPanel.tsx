import { Building2, Swords, ShoppingCart, Flag, Crosshair, Info, TreePine, Mountain, Waves } from 'lucide-react';
import type { Cell } from '@/types/game';
import { getTerrainLabel } from '@/utils/colors';

interface ControlPanelProps {
  selectedCell: Cell | null;
  onBuildCity: () => boolean;
  onRecruitArmy: () => boolean;
  onBuyTerritory: () => boolean;
  onAttack: () => boolean;
  onEndTurn: () => void;
  playerGold: number;
  playerPop: number;
  playerArmy: number;
  playerId: string;
}

export function ControlPanel({
  selectedCell, onBuildCity, onRecruitArmy,
  onBuyTerritory, onAttack, onEndTurn, playerGold, playerPop, playerArmy, playerId
}: ControlPanelProps) {
  // 'revealed' is from cheat menu "map reveal" - treat as empty
  const isOwnerEmpty = (owner: string | null | undefined) => owner == null || owner === 'revealed';
  const canBuy = selectedCell && isOwnerEmpty(selectedCell.owner) && playerGold >= 150;
  const canAttack = selectedCell &&
    selectedCell.owner !== null && selectedCell.owner !== undefined &&
    selectedCell.owner !== playerId && selectedCell.owner !== 'revealed' &&
    playerArmy >= 10;

  return (
    <div className="game-panel" style={{ width: 240, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Panel Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <div style={{ width: 3, height: 18, background: 'var(--accent-gold)', borderRadius: 2 }} />
        <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>控制面板</h3>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          onClick={onBuildCity}
          className="control-button control-button--green"
          disabled={!selectedCell || selectedCell?.owner !== playerId || selectedCell?.hasCity || selectedCell?.terrain === 'water'}
        >
          <Building2 size={16} />
          建造城市
        </button>
        <span style={{ fontSize: 11, color: '#555b66', paddingLeft: 4, marginTop: -4 }}>💰200 👥100</span>

        <button
          onClick={onRecruitArmy}
          className="control-button control-button--red"
          disabled={playerGold < 100 || playerPop < 50}
        >
          <Swords size={16} />
          招募军队
        </button>
        <span style={{ fontSize: 11, color: '#555b66', paddingLeft: 4, marginTop: -4 }}>💰100 👥50 (+50军队)</span>

        <button
          onClick={onAttack}
          className="control-button"
          disabled={!canAttack}
          style={{
            height: 40, background: '#1a2230', border: '1px solid #2a3444',
            borderRadius: 12, color: '#c25151', fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 14, fontWeight: 600, cursor: canAttack ? 'pointer' : 'not-allowed',
            opacity: canAttack ? 1 : 0.4, display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 8, padding: '0 16px', transition: 'all 0.2s ease',
          }}
        >
          <Crosshair size={16} />
          发起攻击
        </button>
        <span style={{ fontSize: 11, color: '#555b66', paddingLeft: 4, marginTop: -4 }}>⚔️ 需≥10军队 (攻占领土)</span>

        {/* FIX: buy territory button uses == null check */}
        <button
          onClick={onBuyTerritory}
          className="control-button control-button--gold"
          disabled={!canBuy}
        >
          <ShoppingCart size={16} />
          购买领土
        </button>
        <span style={{ fontSize: 11, color: '#555b66', paddingLeft: 4, marginTop: -4 }}>💰150 (需与现有领土相邻)</span>

        <div style={{ height: 1, background: '#21262d', margin: '4px 0' }} />

        <button
          onClick={onEndTurn}
          className="control-button control-button--purple"
        >
          <Flag size={16} />
          结束回合
        </button>
        <span style={{ fontSize: 11, color: '#555b66', paddingLeft: 4, marginTop: -4 }}>处理所有国家行动</span>
      </div>

      {/* Selected Cell Info */}
      <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid #21262d' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Info size={14} color="#8b949e" />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#8b949e' }}>
            {selectedCell ? '选中格子信息' : '点击地图选择格子'}
          </span>
        </div>

        {selectedCell && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <InfoRow label="位置" value={`(${selectedCell.x}, ${selectedCell.y})`} />
            <InfoRow label="地形" value={getTerrainLabel(selectedCell.terrain)} icon={getTerrainIcon(selectedCell.terrain)} />
            <InfoRow label="归属" value={
              selectedCell.owner === playerId ? '己方领土' :
              isOwnerEmpty(selectedCell.owner) ? '无主之地' :
              '敌方领土'
            } />
            <InfoRow label="资源值" value={'★'.repeat(selectedCell.resourceValue) + '☆'.repeat(5 - selectedCell.resourceValue)} />
            <InfoRow label="资源收益" value={`+${selectedCell.resourceValue * 3}金币/回合`} color="#5a9e6f" />
            <InfoRow label="城市" value={selectedCell.hasCity ? selectedCell.cityName || '有' : '无'} />
            <InfoRow label="驻军" value={selectedCell.armyCount > 0 ? `${selectedCell.armyCount}` : '无'} />
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon, color }: { label: string; value: string; icon?: React.ReactNode; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
      <span style={{ color: '#555b66', fontFamily: '"JetBrains Mono", monospace' }}>{label}</span>
      <span style={{ color: color || '#8b949e', display: 'flex', alignItems: 'center', gap: 4 }}>
        {icon}
        {value}
      </span>
    </div>
  );
}

function getTerrainIcon(terrain: string) {
  switch (terrain) {
    case 'forest': return <TreePine size={12} color="#5a9e6f" />;
    case 'mountain': return <Mountain size={12} color="#c9a961" />;
    case 'water': return <Waves size={12} color="#4a80b2" />;
    default: return null;
  }
}
