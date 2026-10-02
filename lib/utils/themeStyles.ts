/**
 * Theme style utility.
 *
 * getThemeStyle returns the full CSS string for the given theme mode.
 * It is a pure function of a single boolean argument, so we memoize the
 * two possible results at module level to avoid regenerating the CSS
 * string on every render.
 */

const _cache: Record<string, string> = {}

export function getThemeStyle(isDarkMode: boolean): string {
  const key = isDarkMode ? 'dark' : 'light'
  if (_cache[key]) return _cache[key]
  _cache[key] = computeThemeStyle(isDarkMode)
  return _cache[key]
}

function computeThemeStyle(isDarkMode: boolean): string {
  if (isDarkMode) {
    return `
  :root {
    --tl-bg: #0a0c0f;
    --tl-surface: #14181d;
    --tl-card: #1a1f26;
    --tl-border: #283038;
    --tl-text: #eaf2f7;
    --tl-muted: #8899aa;
    --tl-dim: #556270;
    --tl-green: #00ff85;
    --tl-amber: #ffb020;
    --tl-red: #ff4d4d;
    --tl-ice2: #a8bec8;
  }
  * { box-sizing: border-box; }
  html, body { background: var(--tl-bg); margin: 0; height: 100%; }
  select, input, textarea { color-scheme: dark; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--tl-bg); }
  ::-webkit-scrollbar-thumb { background: var(--tl-border); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--tl-muted); }
  
  @keyframes pulse { 
    0%,100%{opacity:1;box-shadow:0 0 8px var(--tl-green)} 
    50%{opacity:0.6;box-shadow:0 0 3px var(--tl-green)} 
  }
  
  @keyframes re-fade-in { 
    from{opacity:0;transform:translateY(6px)} 
    to{opacity:1;transform:translateY(0)} 
  }
  
  @keyframes slideIn {
    from{opacity:0;transform:translateX(-10px)} 
    to{opacity:1;transform:translateX(0)} 
  }
  
  @keyframes glow {
    0%,100%{box-shadow:0 0 5px var(--tl-green)} 
    50%{box-shadow:0 0 15px var(--tl-green),0 0 25px rgba(0,255,133,0.3)} 
  }
  
  @keyframes shimmer {
    0%{background-position:-200% 0} 
    100%{background-position:200% 0} 
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  input[type=range] { 
    accent-color: var(--tl-accent, var(--tl-green));
    cursor: pointer;
  }
  
  input[type=range]::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    background: var(--tl-green);
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0 8px var(--tl-green);
    transition: all 0.2s;
  }
  
  input[type=range]::-webkit-slider-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 12px var(--tl-green);
  }
`
  }
  return `
  :root {
    --tl-bg: #f5f5f5;
    --tl-surface: #ffffff;
    --tl-card: #ffffff;
    --tl-border: #e0e0e0;
    --tl-text: #1a1a1a;
    --tl-muted: #666666;
    --tl-dim: #999999;
    --tl-green: #00c853;
    --tl-amber: #ff9800;
    --tl-red: #f44336;
    --tl-ice2: #607d8b;
  }
  * { box-sizing: border-box; }
  html, body { background: var(--tl-bg); margin: 0; height: 100%; }
  select, input, textarea { color-scheme: light; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--tl-bg); }
  ::-webkit-scrollbar-thumb { background: var(--tl-border); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--tl-muted); }
  
  @keyframes pulse { 
    0%,100%{opacity:1;box-shadow:0 0 8px var(--tl-green)} 
    50%{opacity:0.6;box-shadow:0 0 3px var(--tl-green)} 
  }
  
  @keyframes re-fade-in { 
    from{opacity:0;transform:translateY(6px)} 
    to{opacity:1;transform:translateY(0)} 
  }
  
  @keyframes slideIn {
    from{opacity:0;transform:translateX(-10px)} 
    to{opacity:1;transform:translateX(0)} 
  }
  
  @keyframes glow {
    0%,100%{box-shadow:0 0 5px var(--tl-green)} 
    50%{box-shadow:0 0 15px var(--tl-green),0 0 25px rgba(0,255,133,0.3)} 
  }
  
  @keyframes shimmer {
    0%{background-position:-200% 0} 
    100%{background-position:200% 0} 
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  input[type=range] { 
    accent-color: var(--tl-accent, var(--tl-green));
    cursor: pointer;
  }
  
  input[type=range]::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    background: var(--tl-green);
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0 8px var(--tl-green);
    transition: all 0.2s;
  }
  
  input[type=range]::-webkit-slider-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 12px var(--tl-green);
  }
`
}
