import { useRef, useEffect } from 'react';
import { ScrollText } from 'lucide-react';
import type { GameEvent } from '@/types/game';

interface EventLogProps {
  events: GameEvent[];
}

const EVENT_COLORS: Record<string, { color: string }> = {
  info: { color: '#8b949e' },
  warning: { color: '#c9a961' },
  success: { color: '#5a9e6f' },
  danger: { color: '#c25151' },
};

export function EventLog({ events }: EventLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div className="game-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column' }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div style={{ width: 3, height: 18, background: 'var(--accent-gold)', borderRadius: 2 }} />
        <ScrollText size={16} color="#8b949e" />
        <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
          事件日志
        </h3>
      </div>

      {/* Events */}
      <div
        ref={scrollRef}
        className="event-log-container"
        id="event-log"
        style={{ flex: 1 }}
      >
        <div id="event-log-content" ref={contentRef}>
          {events.length === 0 && (
            <p style={{ fontSize: 13, color: '#555b66', textAlign: 'center', padding: '20px 0' }}>
              暂无事件
            </p>
          )}
          {events.map((event) => {
            const style = EVENT_COLORS[event.type] || EVENT_COLORS.info;
            return (
              <div
                key={event.id}
                id={`event-${event.id}`}
                style={{
                  padding: '8px 0',
                  borderBottom: '1px solid #21262d',
                  animation: 'slide-right 0.4s ease forwards',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span style={{
                    fontFamily: '"JetBrains Mono", monospace', fontSize: 11,
                    color: '#555b66', whiteSpace: 'nowrap',
                  }}>
                    [{event.timestamp}]
                  </span>
                  <span style={{ fontSize: 11, color: '#555b66' }}>
                    第{event.turn}回合
                  </span>
                </div>
                <p style={{
                  fontSize: 13, lineHeight: 1.5, color: style.color,
                  margin: 0, wordBreak: 'break-word',
                }}>
                  {event.message}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
