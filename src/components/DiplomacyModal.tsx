import { useState } from 'react';
import { X, ShieldAlert, Gift, Handshake, Swords } from 'lucide-react';
import type { Nation } from '@/types/game';
import { getRelationStatus } from '@/utils/colors';

interface DiplomacyModalProps {
  player: Nation;
  aiNations: Nation[];
  onClose: () => void;
  onAction: (action: string, targetId: string) => void;
}

export function DiplomacyModal({ player, aiNations, onClose, onAction }: DiplomacyModalProps) {
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  const target = aiNations.find(n => n.id === selectedTarget);
  const relation = target ? (player.relations.get(target.id) || 0) : 0;
  const status = getRelationStatus(relation);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ width: 520 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{
            fontFamily: '"Noto Serif SC", serif', fontSize: 24, fontWeight: 700,
            color: '#e8e8e8', margin: 0,
          }}>
            外交关系
          </h2>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Nation List */}
        <div style={{ marginBottom: 20 }}>
          {aiNations.map((nation) => {
            const rel = player.relations.get(nation.id) || 0;
            const st = getRelationStatus(rel);
            return (
              <div
                key={nation.id}
                className={`diplomacy-nation-item ${selectedTarget === nation.id ? 'selected' : ''}`}
                onClick={() => setSelectedTarget(nation.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: '50%',
                      background: nation.color, border: '2px solid rgba(255,255,255,0.2)',
                    }} />
                    <span style={{ fontSize: 15, fontWeight: 600, color: '#e8e8e8' }}>
                      {nation.name}
                    </span>
                    <span style={{ fontSize: 12, color: '#555b66' }}>
                      首都: {nation.capital}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      fontFamily: '"JetBrains Mono", monospace', fontSize: 14,
                      fontWeight: 600, color: st.color,
                    }}>
                      {rel > 0 ? '+' : ''}{rel}
                    </span>
                    <span style={{
                      fontSize: 12, fontWeight: 600, color: st.color,
                      background: st.bg, borderRadius: 6, padding: '2px 8px',
                    }}>
                      {st.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Nation Actions */}
        {target && (
          <div style={{
            padding: 16, background: '#0d1117', borderRadius: 12,
            border: '1px solid #21262d',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 12,
            }}>
              <h4 style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e8', margin: 0 }}>
                与 {target.name} 的外交
              </h4>
              <span style={{ fontSize: 13, color: '#555b66' }}>
                首都: {target.capital}
              </span>
            </div>

            {/* Relation Bar */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: '#8b949e' }}>关系值</span>
                <span style={{
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 14,
                  fontWeight: 600, color: status.color,
                }}>
                  {relation}
                </span>
              </div>
              <div style={{
                width: '100%', height: 8, background: '#21262d',
                borderRadius: 4, overflow: 'hidden', position: 'relative',
              }}>
                <div style={{
                  position: 'absolute', left: '50%', top: 0, width: 2, height: '100%',
                  background: '#555b66', transform: 'translateX(-50%)', zIndex: 1,
                }} />
                <div style={{
                  position: 'absolute', top: 0, height: '100%',
                  left: relation >= 0 ? '50%' : `${50 + relation / 2}%`,
                  width: `${Math.abs(relation) / 2}%`,
                  background: status.color,
                  borderRadius: 4,
                  transition: 'all 0.3s ease',
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: 11, color: '#c25151' }}>-100</span>
                <span style={{ fontSize: 11, color: '#555b66' }}>0</span>
                <span style={{ fontSize: 11, color: '#5a9e6f' }}>+100</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <ActionButton
                icon={<Gift size={14} />}
                label="改善关系"
                cost="💰100"
                onClick={() => onAction('improve', target.id)}
                disabled={player.gold < 100}
              />
              <ActionButton
                icon={<Handshake size={14} />}
                label="提出联盟"
                cost="💰300"
                onClick={() => onAction('alliance', target.id)}
                disabled={player.gold < 300 || relation < 50}
              />
              <ActionButton
                icon={<ShieldAlert size={14} />}
                label="赠送礼物"
                cost="💰50"
                onClick={() => onAction('gift', target.id)}
                disabled={player.gold < 50}
              />
              <ActionButton
                icon={<Swords size={14} />}
                label="宣战"
                cost=""
                onClick={() => onAction('declare_war', target.id)}
                variant="danger"
              />
            </div>
          </div>
        )}

        {!target && (
          <p style={{ textAlign: 'center', color: '#555b66', fontSize: 14, padding: '20px 0' }}>
            选择一个国家以查看外交选项
          </p>
        )}
      </div>
    </div>
  );
}

function ActionButton({
  icon, label, cost, onClick, disabled, variant = 'default'
}: {
  icon: React.ReactNode;
  label: string;
  cost: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'default' | 'danger';
}) {
  const bgColor = variant === 'danger' ? 'rgba(194, 81, 81, 0.15)' : '#1a2230';
  const borderColor = variant === 'danger' ? 'rgba(194, 81, 81, 0.3)' : '#2a3444';
  const hoverBorder = variant === 'danger' ? '#c25151' : '#4a80b2';
  const textColor = variant === 'danger' ? '#e06666' : '#e8e8e8';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 4, padding: '10px 8px', borderRadius: 10,
        background: bgColor, border: `1px solid ${borderColor}`,
        color: textColor, cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1, transition: 'all 0.2s ease',
        fontSize: 13, fontWeight: 600, fontFamily: '"Noto Sans SC", sans-serif',
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.borderColor = hoverBorder;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = borderColor;
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {icon}
        {label}
      </div>
      {cost && <span style={{ fontSize: 11, color: '#555b66' }}>{cost}</span>}
    </button>
  );
}
