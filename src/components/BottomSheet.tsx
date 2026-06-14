import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ isOpen, onClose, title, children }: BottomSheetProps) {
  const [height, setHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      const contentHeight = contentRef.current.scrollHeight;
      setHeight(Math.min(contentHeight + 60, window.innerHeight * 0.7));
    } else {
      setHeight(0);
    }
  }, [isOpen, children]);

  if (!isOpen && height === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 400,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: -1,
          }}
        />
      )}

      {/* Sheet */}
      <div
        style={{
          width: '100%',
          maxWidth: 600,
          background: 'rgba(22, 27, 34, 0.98)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.4)',
          height: isOpen ? height : 0,
          transition: 'height 0.3s cubic-bezier(0.33, 1, 0.68, 1)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Handle bar */}
        <div
          onClick={onClose}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '12px 16px 8px',
            cursor: 'pointer',
          }}
        >
          <div style={{
            width: 40,
            height: 4,
            background: '#555b66',
            borderRadius: 2,
            marginBottom: 8,
          }} />
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}>
            <span style={{
              fontFamily: '"Noto Sans SC", sans-serif',
              fontSize: 16,
              fontWeight: 600,
              color: '#e8e8e8',
            }}>
              {title}
            </span>
            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#8b949e',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div
          ref={contentRef}
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '0 16px 24px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
