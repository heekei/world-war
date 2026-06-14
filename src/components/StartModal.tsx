import { useState } from 'react';
import { Crown, MapPin, Palette, Play, Plus, Trash2, Clock, Shield } from 'lucide-react';
import { getSaveInfo } from '@/utils/storage';

const COLOR_OPTIONS = [
  '#c9a961', '#3b82f6', '#ef4444', '#10b981', '#8b5cf6', '#f97316'
];

interface StartModalProps {
  hasSave: boolean;
  onStart: (name: string, capital: string, color: string) => void;
  onContinue: () => void;
  onDeleteSave: () => void;
}

export function StartModal({ hasSave, onStart, onContinue, onDeleteSave }: StartModalProps) {
  const [mode, setMode] = useState<'menu' | 'new'>('menu');
  const [nationName, setNationName] = useState('');
  const [capitalName, setCapitalName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [error, setError] = useState('');
  const saveInfo = hasSave ? getSaveInfo() : null;

  const handleStart = () => {
    if (!nationName.trim()) {
      setError('请输入国家名称');
      return;
    }
    if (!capitalName.trim()) {
      setError('请输入首都名称');
      return;
    }
    setError('');
    onStart(nationName.trim(), capitalName.trim(), selectedColor);
  };

  if (mode === 'menu') {
    return (
      <div className="modal-overlay" style={{ zIndex: 1000 }}>
        <div className="modal-content start-modal-content" style={{ width: 440, padding: '48px 40px', textAlign: 'center' }}>
          {/* Title */}
          <div style={{ marginBottom: 40, position: 'relative', zIndex: 1 }}>
            <h1
              className="fluid-gradient-text"
              style={{ fontSize: 40, lineHeight: 1.2, marginBottom: 12 }}
            >
              国家领土模拟器
            </h1>
            <p style={{ fontSize: 16, color: '#8b949e', fontWeight: 600, letterSpacing: '0.05em' }}>
              — 完整版 —
            </p>
          </div>

          {/* Continue Game Button */}
          {hasSave && saveInfo && (
            <div style={{ marginBottom: 12, position: 'relative', zIndex: 1 }}>
              <button
                onClick={onContinue}
                style={{
                  width: '100%', height: 52,
                  background: 'linear-gradient(135deg, #1b4d89, #0a2463)',
                  border: '1px solid rgba(74, 128, 178, 0.4)', borderRadius: 12,
                  color: '#e8e8e8', fontFamily: '"Noto Sans SC", sans-serif',
                  fontSize: 16, fontWeight: 700, cursor: 'pointer',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(74, 128, 178, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <Play size={18} />
                继续游戏
              </button>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 12, marginTop: 8,
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#8b949e' }}>
                  <Shield size={12} />
                  {saveInfo.nationName}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#8b949e' }}>
                  <Clock size={12} />
                  第{saveInfo.turn}回合
                </span>
              </div>
            </div>
          )}

          {/* New Game Button */}
          <div style={{ marginBottom: 16, position: 'relative', zIndex: 1 }}>
            <button
              onClick={() => setMode('new')}
              style={{
                width: '100%', height: 48,
                background: 'linear-gradient(135deg, #c9a961, #a88941)',
                border: 'none', borderRadius: 12,
                color: '#0d1117', fontFamily: '"Noto Sans SC", sans-serif',
                fontSize: 16, fontWeight: 700, cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(201, 169, 97, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <Plus size={18} />
              {hasSave ? '新建游戏' : '开始游戏'}
            </button>
          </div>

          {/* Delete Save */}
          {hasSave && (
            <div style={{ position: 'relative', zIndex: 1 }}>
              <button
                onClick={() => {
                  if (confirm('确定要删除存档吗？此操作不可撤销。')) {
                    onDeleteSave();
                  }
                }}
                style={{
                  background: 'transparent', border: 'none',
                  color: '#555b66', fontSize: 13, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  margin: '0 auto', padding: '4px 12px', borderRadius: 6,
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#c25151'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#555b66'; }}
              >
                <Trash2 size={13} />
                删除存档
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // New Game Form
  return (
    <div className="modal-overlay" style={{ zIndex: 1000 }}>
      <div className="modal-content start-modal-content" style={{ width: 520, padding: 48 }}>
        {/* Back button */}
        {hasSave && (
          <button
            onClick={() => setMode('menu')}
            style={{
              position: 'absolute', top: 16, left: 16, zIndex: 2,
              background: 'transparent', border: 'none', color: '#8b949e',
              fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
              padding: '4px 8px', borderRadius: 6,
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#e8e8e8'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#8b949e'; }}
          >
            ← 返回
          </button>
        )}

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 28, position: 'relative', zIndex: 1 }}>
          <h2 style={{
            fontFamily: '"Noto Serif SC", serif', fontSize: 28, fontWeight: 700,
            color: '#e8e8e8', marginBottom: 8,
          }}>
            建立你的国家
          </h2>
          <p style={{ fontSize: 14, color: '#555b66' }}>
            一个新的帝国等待你的统治
          </p>
        </div>

        {/* Nation Name */}
        <div style={{ marginBottom: 20, position: 'relative', zIndex: 1 }}>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 14, fontWeight: 600, color: '#8b949e', marginBottom: 8
          }}>
            <Crown size={16} />
            国家名称
          </label>
          <input
            type="text"
            value={nationName}
            onChange={(e) => { setNationName(e.target.value); setError(''); }}
            placeholder="输入国家名称..."
            style={{
              width: '100%', height: 44, background: '#0d1117',
              border: '1px solid #2a3444', borderRadius: 10,
              padding: '0 14px', color: '#e8e8e8',
              fontFamily: '"Noto Sans SC", sans-serif', fontSize: 15,
              outline: 'none', transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#c9a961';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(201, 169, 97, 0.15)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#2a3444';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Capital Name */}
        <div style={{ marginBottom: 24, position: 'relative', zIndex: 1 }}>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 14, fontWeight: 600, color: '#8b949e', marginBottom: 8
          }}>
            <MapPin size={16} />
            首都名称
          </label>
          <input
            type="text"
            value={capitalName}
            onChange={(e) => { setCapitalName(e.target.value); setError(''); }}
            placeholder="输入首都名称..."
            style={{
              width: '100%', height: 44, background: '#0d1117',
              border: '1px solid #2a3444', borderRadius: 10,
              padding: '0 14px', color: '#e8e8e8',
              fontFamily: '"Noto Sans SC", sans-serif', fontSize: 15,
              outline: 'none', transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#c9a961';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(201, 169, 97, 0.15)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#2a3444';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Color Selection */}
        <div style={{ marginBottom: 28, position: 'relative', zIndex: 1 }}>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 14, fontWeight: 600, color: '#8b949e', marginBottom: 12
          }}>
            <Palette size={16} />
            选择国家颜色
          </label>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: color,
                  border: selectedColor === color
                    ? '2px solid #e8e8e8'
                    : '2px solid transparent',
                  boxShadow: selectedColor === color
                    ? '0 0 0 3px rgba(255, 255, 255, 0.15)'
                    : 'none',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease',
                  transform: selectedColor === color ? 'scale(1.1)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <p style={{ color: '#c25151', fontSize: 13, textAlign: 'center', marginBottom: 12 }}>
            {error}
          </p>
        )}

        {/* Start Button */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <button
            onClick={handleStart}
            style={{
              width: '100%', height: 48,
              background: 'linear-gradient(135deg, #c9a961, #a88941)',
              border: 'none', borderRadius: 12,
              color: '#0d1117', fontFamily: '"Noto Sans SC", sans-serif',
              fontSize: 16, fontWeight: 700, cursor: 'pointer',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(201, 169, 97, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            开始游戏
          </button>
        </div>
      </div>
    </div>
  );
}
