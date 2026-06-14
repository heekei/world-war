export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

export function blendColors(base: string, overlay: string, alpha: number): string {
  const b = hexToRgb(base);
  const o = hexToRgb(overlay);
  const r = Math.round(b.r * (1 - alpha) + o.r * alpha);
  const g = Math.round(b.g * (1 - alpha) + o.g * alpha);
  const b_ = Math.round(b.b * (1 - alpha) + o.b * alpha);
  return `rgb(${r}, ${g}, ${b_})`;
}

export function getHappinessColor(value: number): string {
  if (value >= 80) return '#5a9e6f';
  if (value >= 50) return '#c9a961';
  return '#c25151';
}

export function getRelationStatus(value: number): { label: string; color: string; bg: string } {
  if (value <= -50) return { label: '敌对', color: '#c25151', bg: 'rgba(194, 81, 81, 0.15)' };
  if (value < 0) return { label: '冷淡', color: '#c9a961', bg: 'rgba(201, 169, 97, 0.15)' };
  if (value < 50) return { label: '中立', color: '#4a80b2', bg: 'rgba(74, 128, 178, 0.15)' };
  if (value < 80) return { label: '友好', color: '#5a9e6f', bg: 'rgba(90, 158, 111, 0.15)' };
  return { label: '盟友', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' };
}

export function getTerrainBaseColor(terrain: string): string {
  switch (terrain) {
    case 'plains': return '#1a1f2e';
    case 'mountain': return '#2a2520';
    case 'water': return '#0f1a2e';
    case 'forest': return '#152218';
    default: return '#1a1f2e';
  }
}

export function getTerrainLabel(terrain: string): string {
  switch (terrain) {
    case 'plains': return '平原';
    case 'mountain': return '山地';
    case 'water': return '水域';
    case 'forest': return '森林';
    default: return '未知';
  }
}
