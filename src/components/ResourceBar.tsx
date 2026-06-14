import { Coins, Users, Swords, Smile, Clock, Shield } from 'lucide-react';
import { getHappinessColor } from '@/utils/colors';
import type { Nation } from '@/types/game';

interface ResourceBarProps {
  player: Nation;
  turn: number;
  onOpenDiplomacy: () => void;
  onEndTurn: () => void;
  processingTurn: boolean;
}

export function ResourceBar({ player, turn, onOpenDiplomacy, onEndTurn, processingTurn }: ResourceBarProps) {
  const happinessColor = getHappinessColor(player.happiness);

  return (
    <div
      className="resource-bar"
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 56,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', zIndex: 100, borderRadius: '0 0 18px 18px',
      }}
    >
      {/* Left: Nation Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Shield size={20} color={player.color} />
        <span style={{
          fontFamily: '"Noto Serif SC", serif', fontSize: 20, fontWeight: 700,
          color: 'var(--accent-gold)', letterSpacing: '0.02em',
        }}>
          {player.name || '未命名国家'}
        </span>
        <span style={{ fontSize: 12, color: '#555b66', marginLeft: 4 }}>
          首都: {player.capital || '未命名'}
        </span>
      </div>

      {/* Right: Resources */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        {/* Gold */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Coins size={16} color="#c9a961" />
          <span style={{ fontSize: 12, color: '#8b949e' }}>金币</span>
          <span className="mono-value" style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e8' }}>
            {player.gold}
          </span>
        </div>

        {/* Population */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={16} color="#4a80b2" />
          <span style={{ fontSize: 12, color: '#8b949e' }}>人口</span>
          <span className="mono-value" style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e8' }}>
            {player.population}
          </span>
        </div>

        {/* Army */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Swords size={16} color="#c25151" />
          <span style={{ fontSize: 12, color: '#8b949e' }}>军队</span>
          <span className="mono-value" style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e8' }}>
            {player.army}
          </span>
        </div>

        {/* Happiness with tooltip */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'help', position: 'relative' }}
          title={`幸福度影响收入倍率：
≥80%: 收入 +20%
50-79%: 正常收入
≤30%: 收入 -20%
当前: ${player.happiness >= 80 ? '+20% 加成' : player.happiness <= 30 ? '-20% 惩罚' : '正常'}`}
        >
          <Smile size={16} color="#5a9e6f" />
          <span style={{ fontSize: 12, color: '#8b949e' }}>幸福度</span>
          <div style={{ position: 'relative', width: 80, height: 6, background: '#21262d', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{
              position: 'absolute', left: 0, top: 0, height: '100%',
              width: `${player.happiness}%`, background: happinessColor,
              borderRadius: 3, transition: 'width 0.5s ease',
            }} />
          </div>
          <span className="mono-value" style={{ fontSize: 14, fontWeight: 600, color: happinessColor }}>
            {player.happiness}%
          </span>
        </div>

        {/* Turn */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', borderLeft: '1px solid #21262d' }}>
          <Clock size={14} color="#555b66" />
          <span style={{ fontSize: 14, fontWeight: 600, color: '#8b949e' }}>
            第 {turn} 回合
          </span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onOpenDiplomacy}
            className="control-button"
            style={{ height: 36, fontSize: 13, padding: '0 14px' }}
          >
            外交
          </button>
          <button
            onClick={onEndTurn}
            disabled={processingTurn}
            className="control-button control-button--purple"
            style={{ height: 36, fontSize: 13, padding: '0 14px' }}
          >
            {processingTurn ? '处理中...' : '结束回合'}
          </button>
        </div>
      </div>
    </div>
  );
}
