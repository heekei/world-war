import { useEffect, useState } from 'react';

interface TurnTransitionProps {
  turn: number;
  onComplete: () => void;
}

export function TurnTransition({ turn, onComplete }: TurnTransitionProps) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 500);
    const t2 = setTimeout(() => setPhase('out'), 1300);
    const t3 = setTimeout(() => onComplete(), 1800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  const opacity = phase === 'in' ? 1 : phase === 'hold' ? 1 : 0;

  return (
    <div
      className="turn-transition-overlay"
      style={{
        opacity,
        transition: 'opacity 0.5s ease',
        pointerEvents: phase === 'out' ? 'none' : 'auto',
      }}
    >
      <div style={{
        fontFamily: '"Noto Serif SC", serif',
        fontSize: 48,
        fontWeight: 700,
        color: 'var(--accent-gold)',
        letterSpacing: '0.1em',
        textAlign: 'center',
      }}>
        第 {turn} 回合
      </div>
      <div style={{
        fontFamily: '"Noto Sans SC", sans-serif',
        fontSize: 16,
        color: '#8b949e',
        marginTop: 12,
        letterSpacing: '0.05em',
      }}>
        处理国家行动中...
      </div>
    </div>
  );
}
