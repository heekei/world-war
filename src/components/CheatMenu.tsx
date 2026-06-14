import { useState } from 'react';
import { Zap, Plus, RotateCcw, Eye, Heart } from 'lucide-react';

interface CheatMenuProps {
  onCheat: (action: string) => void;
}

export function CheatMenu({ onCheat }: CheatMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Toggle Button */}
      <button
        className="cheat-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="开发者菜单"
      >
        <Zap size={18} />
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="cheat-panel">
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            marginBottom: 12, paddingBottom: 10,
            borderBottom: '1px solid rgba(124, 58, 237, 0.2)',
          }}>
            <Zap size={16} color="#7c3aed" />
            <h3 style={{
              fontFamily: '"JetBrains Mono", monospace', fontSize: 16,
              fontWeight: 700, color: '#7c3aed', margin: 0,
            }}>
              开发者菜单
            </h3>
          </div>

          <CheatButton
            icon={<Plus size={14} />}
            label="+1000 金币"
            onClick={() => onCheat('gold')}
          />
          <CheatButton
            icon={<Plus size={14} />}
            label="+1000 人口"
            onClick={() => onCheat('population')}
          />
          <CheatButton
            icon={<Plus size={14} />}
            label="+1000 军队"
            onClick={() => onCheat('army')}
          />
          <CheatButton
            icon={<Heart size={14} />}
            label="幸福度 100%"
            onClick={() => onCheat('happiness')}
          />
          <CheatButton
            icon={<Eye size={14} />}
            label="显示全部地图"
            onClick={() => onCheat('reveal')}
          />
          <CheatButton
            icon={<Heart size={14} />}
            label="强制外交和平"
            onClick={() => onCheat('peace')}
          />
          <div style={{ height: 1, background: 'rgba(124, 58, 237, 0.2)', margin: '8px 0' }} />
          <CheatButton
            icon={<RotateCcw size={14} />}
            label="重置游戏"
            onClick={() => { onCheat('reset'); setIsOpen(false); }}
          />
        </div>
      )}
    </>
  );
}

function CheatButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      className="cheat-button"
      onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px' }}
    >
      {icon}
      {label}
    </button>
  );
}
