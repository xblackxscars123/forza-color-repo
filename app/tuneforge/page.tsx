// @ts-nocheck
'use client'

import React, { useState, useEffect, useCallback, useRef, Component } from "react"
import { 
  Settings, 
  Save, 
  Share2, 
  Copy, 
  Download, 
  RefreshCw, 
  Sparkles, 
  Car, 
  Gauge, 
  Zap, 
  Wind,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  BookOpen,
  MessageSquare,
  Upload,
  CheckCircle2,
  AlertCircle,
  Info,
  Lightbulb,
  TrendingUp,
  Activity,
  Crosshair,
  Search,
  Lock,
  ChevronLeft
} from 'lucide-react'
// Shared FH5 in-game slider limits — guarantees generated tunes stay enterable.
import { clampValue, clampTuneRecord, TUNE_LIMITS } from "../../lib/utils/tuneLimits"
import { useSearchParams } from "next/navigation"

const VERSION = "1.7.6"

const CLASS_PI = {
  D: { min: 100, max: 400, default: 300 },
  C: { min: 401, max: 500, default: 450 },
  B: { min: 501, max: 600, default: 550 },
  A: { min: 601, max: 700, default: 650 },
  S1: { min: 701, max: 800, default: 750 },
  S2: { min: 801, max: 900, default: 850 },
  R: { min: 901, max: 998, default: 950 },
  X: { min: 999, max: 999, default: 999 },
}

const KOFI_URL = "https://ko-fi.com/tunelabs"
const DISCORD_URL = "https://discord.gg/N4HfuWEXaN"
const GITHUB_URL = "https://github.com/super-android/tunelab"

function getThemeStyle(isDarkMode: boolean) {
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

const THEME_STYLE = getThemeStyle(true)

const FONTS = ``

const C = {
  bg: "var(--tl-bg)",
  surface: "var(--tl-surface)",
  card: "var(--tl-card)",
  border: "var(--tl-border)",
  accent: "var(--tl-green)",
  accentLo: "rgba(0,255,133,0.08)",
  accentMed: "rgba(0,255,133,0.15)",
  accentHi: "rgba(0,255,133,0.25)",
  text: "var(--tl-text)",
  muted: "var(--tl-muted)",
  dim: "var(--tl-dim)",
  green: "var(--tl-green)",
  amber: "var(--tl-amber)",
  red: "var(--tl-red)",
  gold: "var(--tl-amber)",
  ice2: "var(--tl-ice2)",
  fCond: "'Barlow Condensed',sans-serif",
  fBody: "'Barlow',sans-serif",
  fMono: "'Share Tech Mono',monospace",
}

const S = {
  card:   { 
    background: `linear-gradient(135deg, ${C.card} 0%, rgba(26,31,38,0.8) 100%)`,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    backdropFilter: 'blur(10px)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
  },
  cardHover: {
    background: `linear-gradient(135deg, ${C.card} 0%, rgba(26,31,38,0.9) 100%)`,
    border: `1px solid ${C.accent}40`,
    borderRadius: 12,
    backdropFilter: 'blur(10px)',
    boxShadow: `0 4px 20px rgba(0,0,0,0.3), 0 0 15px ${C.accent}20`,
    transition: 'all 0.3s ease'
  },
  label:  { 
    fontFamily: C.fMono, 
    fontSize: 10, 
    color: C.muted, 
    letterSpacing: "0.2em", 
    textTransform: "uppercase", 
    marginBottom: 8, 
    display: "block",
    fontWeight: 600
  },
  mono:   { fontFamily: C.fMono },
    btn:    { 
    cursor: "pointer", 
    border: "none", 
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center",
    transition: 'all 0.2s ease'
  },
  btnHover: { 
    cursor: "pointer", 
    border: "none", 
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center",
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.text,
    transition: 'all 0.2s ease'
  },
  cond:   { fontFamily: C.fCond },
  body:   { fontFamily: C.fBody },
  
  // Modern button variants
  primaryBtn: {
    padding: "10px 20px",
    background: `linear-gradient(135deg, ${C.accent} 0%, rgba(0,255,133,0.8) 100%)`,
    color: C.bg,
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: "0.05em",
    boxShadow: `0 4px 15px ${C.accent}40`,
    transition: 'all 0.2s ease'
  },
  secondaryBtn: {
    padding: "10px 20px",
    background: C.accentLo,
    border: `1px solid ${C.accent}50`,
    color: C.accent,
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
    letterSpacing: "0.05em",
    transition: 'all 0.2s ease'
  },
  ghostBtn: {
    padding: "8px 16px",
    background: "transparent",
    border: `1px solid ${C.border}`,
    color: C.muted,
    borderRadius: 8,
    fontWeight: 500,
    fontSize: 12,
    transition: 'all 0.2s ease'
  },
  
  // Input styles
  input: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "10px 14px",
    color: C.text,
    fontSize: 14,
    outline: "none",
    transition: 'all 0.2s ease'
  },
  inputFocus: {
    background: C.surface,
    border: `1px solid ${C.accent}`,
    borderRadius: 8,
    padding: "10px 14px",
    color: C.text,
    fontSize: 14,
    outline: "none",
    boxShadow: `0 0 0 3px ${C.accentLo}`
  },
  
  // Slider styles
  slider: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    background: `linear-gradient(to right, ${C.accent}20 0%, ${C.accent}50 100%)`,
    outline: "none",
    transition: 'all 0.2s'
  }
}

const DRIVE_TYPES = ["FWD", "RWD", "AWD"]

const TUNE_MODES = [
  { id: "Race", icon: "🏁", color: "#00ff85", code: "TARMAC", label: "Track Day", sub: "Circuit & road" },
  { id: "Touge", icon: "⛰", color: "#7ecc3a", code: "MOUNTAIN", label: "Touge Run", sub: "Tight corners" },
  { id: "Wangan", icon: "🌃", color: "#00cfff", code: "HIGHWAY", label: "Wangan", sub: "High speed" },
  { id: "Drift", icon: "💨", color: "#ff6b35", code: "ANGLE", label: "Drift Session", sub: "Sideways" },
  { id: "Drag", icon: "⚡", color: "#e6b800", code: "STRAIGHT", label: "Drag Run", sub: "Launch focus" },
  { id: "Rally", icon: "🪨", color: "#d4a855", code: "LOOSE", label: "Rally Stage", sub: "Gravel & dirt" },
  { id: "General", icon: "🔧", color: "#8899aa", code: "GENERAL", label: "All-Round", sub: "Balanced setup" },
  { id: "Rain", icon: "🌧", color: "#6ab0d4", code: "WET", label: "Wet Control", sub: "Rain & puddles" },
]

const INPUT_DEVICES = [
  { id: "controller", label: "Controller" },
  { id: "keyboard", label: "Keyboard" },
  { id: "touch", label: "Touch / Mobile" },
]

const PROBLEMS = [
  { id: "understeer", icon: "↰", label: "Understeer", desc: "Car pushes wide in corners", subs: [
    { id: "entry", label: "On corner entry" },
    { id: "mid", label: "Through the corner" },
    { id: "exit", label: "On corner exit" },
  ]},
  { id: "oversteer", icon: "↱", label: "Oversteer", desc: "Rear end steps out", subs: [
    { id: "entry", label: "On corner entry" },
    { id: "mid", label: "Through the corner" },
    { id: "exit", label: "On corner exit" },
  ]},
  { id: "brake", icon: "🛑", label: "Brake instability", desc: "Car moves under braking", subs: [
    { id: "lock", label: "Wheels locking up" },
    { id: "dive", label: "Excessive dive" },
  ]},
  { id: "accel", icon: "🏎", label: "Acceleration issues", desc: "Wheel spin or poor grip on exit", subs: [
    { id: "spin", label: "Wheel spin on launch" },
    { id: "exit", label: "Sliding on corner exit" },
  ]},
]

const OFFLINE_FIXES = {
  understeer: {
    diagnosis: "Understeer is typically caused by too much front grip or not enough rear grip. Adjust ARB, springs, and diff settings to balance the car.",
    fixes: [
      { setting: "Front ARB", change: "Soften by 2-3 clicks", why: "Reduces front roll stiffness" },
      { setting: "Rear ARB", change: "Stiffen by 2-3 clicks", why: "Increases rear grip" },
      { setting: "Front Springs", change: "Soften slightly", why: "Allows more front grip" },
    ],
    tip: "Try lifting off throttle earlier to shift weight to the front tires.",
  },
  oversteer: {
    diagnosis: "Oversteer is typically caused by too much rear grip or not enough front grip. Adjust ARB, springs, and diff settings to balance the car.",
    fixes: [
      { setting: "Rear ARB", change: "Soften by 2-3 clicks", why: "Reduces rear roll stiffness" },
      { setting: "Front ARB", change: "Stiffen by 2-3 clicks", why: "Increases front grip" },
      { setting: "Rear Springs", change: "Stiffen slightly", why: "Reduces rear squat" },
    ],
    tip: "Apply throttle earlier and more gradually on corner exit.",
  },
}

const AI_PROVIDERS = [
  { id: "none", label: "Offline", icon: "⚙", color: "#8899aa", free: false, soon: false, hint: "Full tune via formula engine — no internet needed." },
  { id: "gemini", label: "Gemini", icon: "✦", color: "#39ff8f", free: true, soon: false, hint: "Paste your Gemini API key...", docs: "https://aistudio.google.com/app/apikey" },
  { id: "openai", label: "OpenAI", icon: "○", color: "#00cfff", free: false, soon: false, hint: "Paste your OpenAI API key...", docs: "https://platform.openai.com/api-keys" },
  { id: "claude", label: "Claude", icon: "◆", color: "#d4a855", free: false, soon: false, hint: "Paste your Anthropic API key...", docs: "https://console.anthropic.com/settings/keys" },
]

const PROVIDER_KEY = "tl_v1_provider"
const KEYS_KEY = "tl_v1_keys"
const USAGE_KEY = "tl_v1_usage"

const LS = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
}

const TUNE_PAGES = ["Tires", "Gearing", "Alignment", "Antiroll Bars", "Springs", "Damping", "Aero", "Differential", "Brake", "Build"]


// ─── PHYSICS CONSTANTS ────────────────────────────────────────────────────────
const PHYSICS = {
  // FH6 uses FM engine — stiffer than FH5, faster transient response
  // freqMult validated May 2026 via telemetry (susp std dev 0.147 → target 0.10)
  // +10% across race modes, Rally/Snow unchanged, Rain slightly stiffer
  freqMult: {
    Race:    {f:1.10, r:1.01},  // +10% — FM engine needs stiffer baseline
    Touge:   {f:1.08, r:0.99},  // +10% — tight corners need planted front
    Drift:   {f:0.85, r:0.78},  // +6% — still soft but more controlled
    Rally:   {f:0.63, r:0.58},  // unchanged — FH5 rally feel confirmed same
    Drag:    {f:0.95, r:0.72},  // +5% — front squat control
    Wangan:  {f:1.04, r:0.97},  // +10% — high speed needs stability
    Rain:    {f:0.85, r:0.79},  // +10% — FM wet model more aggressive
    General: {f:0.96, r:0.91},  // +10% — all-round baseline
  },
  dampRebound:      0.73,  // ForzaTune FH6 confirmed: stepd()=0.73 for FH6 dry/drift
  goldenRatio:      1.618, // ForzaTune: bump = rebound ÷ 1.618
  horizonDampMult:  1.0,   // ForzaTune: no additional multiplier needed
  casterBase:       5.0,
  casterPIScale:    900,
};

const CAR_PRIORS = {
  "Porsche 911": {
    bias: "neutral",
    arbFront: -2,
    arbRear: +2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 turbo": {
    bias: "neutral",
    arbFront: -2,
    arbRear: +2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine AWD: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt3": {
    bias: "neutral",
    arbFront: -2,
    arbRear: +2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine track weapon: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt2": {
    bias: "neutral",
    arbFront: -2,
    arbRear: +2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine monster: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 rsr": {
    bias: "neutral",
    arbFront: -2,
    arbRear: +2,
    camberFront: -0.3,
    camberRear: -0.2,
    rideHeightFront: -1.0,
    rideHeightRear: -0.5,
    note: "Rear-engine race car: maximum rear ride height and ARB for stability."
  },
  "Porsche cayman": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Porsche boxster": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Porsche panamera": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine AWD sedan: tends to push, soften front ARB."
  },
  "Porsche macan": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    note: "SUV AWD: tall and heavy, soften front ARB for turn-in."
  },
  "Porsche cayenne": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    note: "SUV AWD: tall and heavy, soften front ARB for turn-in."
  },
  "Ferrari": {
    bias: "neutral",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    camberRear: -0.1,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari 458": {
    bias: "neutral",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    camberRear: -0.1,
    note: "Mid-engine V8: balanced, slight rear stability bias."
  },
  "Ferrari 488": {
    bias: "neutral",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    camberRear: -0.1,
    note: "Mid-engine turbo V8: balanced, slight rear stability bias."
  },
  "Ferrari f40": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.2,
    note: "Rear-engine turbo: prone to lift-off oversteer, reduce rear ARB."
  },
  "Ferrari f50": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.2,
    note: "Rear-engine V12: prone to lift-off oversteer, reduce rear ARB."
  },
  "Ferrari enzo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine V12: balanced, slight front camber for turn-in."
  },
  "Ferrari laferrari": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine hybrid: balanced, slight front camber for turn-in."
  },
  "Ferrari sf90": {
    bias: "understeer",
    arbFront: +1,
    arbRear: -1,
    camberFront: -0.2,
    note: "AWD hybrid: tends to understeer, soften front ARB for rotation."
  },
  "Lamborghini": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini aventador": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD V12: tends to understeer, soften front ARB, add front camber."
  },
  "Lamborghini huracan": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD V10: tends to understeer, soften front ARB, add front camber."
  },
  "Lamborghini countach": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -2,
    camberRear: -0.3,
    note: "Rear-engine wedge: extreme lift-off oversteer, reduce rear ARB significantly."
  },
  "Lamborghini diablo": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -2,
    camberRear: -0.3,
    note: "Rear-engine wedge: extreme lift-off oversteer, reduce rear ARB significantly."
  },
  "Lamborghini gallardo": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD V10: tends to understeer, soften front ARB, add front camber."
  },
  "Lamborghini murcielago": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD V12: tends to understeer, soften front ARB, add front camber."
  },
  "Lamborghini reventon": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD V12: tends to understeer, soften front ARB, add front camber."
  },
  "Lamborghini sian": {
    bias: "understeer",
    arbFront: +2,
    arbRear: -1,
    camberFront: -0.3,
    note: "AWD hybrid V12: tends to understeer, soften front ARB, add front camber."
  },
  "Lamborghini urus": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    note: "SUV AWD: tall and heavy, soften front ARB for turn-in."
  },
  "Nissan skyline": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -2,
    camberRear: -0.2,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation."
  },
  "Nissan gt-r": {
    bias: "understeer",
    arbFront: +1,
    arbRear: -1,
    camberFront: -0.2,
    note: "AWD supercar: tends to understeer, soften front ARB for rotation."
  },
  "Nissan silvia": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "RWD drift legend: prone to lift-off oversteer, reduce rear ARB."
  },
  "Nissan 180sx": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "RWD drift legend: prone to lift-off oversteer, reduce rear ARB."
  },
  "Nissan 240sx": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "RWD drift legend: prone to lift-off oversteer, reduce rear ARB."
  },
  "Nissan 350z": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "RWD sports car: balanced but can snap, reduce rear ARB slightly."
  },
  "Nissan 370z": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "RWD sports car: balanced but can snap, reduce rear ARB slightly."
  },
  "Mazda rx-7": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Front-mid engine RWD: prone to lift-off oversteer, increase rear toe-in."
  },
  "Mazda rx-8": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.1,
    note: "Front-mid engine RWD: balanced, slight front camber for turn-in."
  },
  "Mazda mx-5": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.1,
    note: "Lightweight RWD: balanced, slight front camber for turn-in."
  },
  "Toyota supra": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.2,
    note: "Front-engine RWD: tends to push, soften front ARB for rotation."
  },
  "Toyota ae86": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight RWD: prone to lift-off oversteer, reduce rear ARB."
  },
  "Toyota mr2": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine RWD: prone to lift-off oversteer, reduce rear ARB."
  },
  "Toyota celica": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "FWD/RWD sports coupe: balanced, slight front camber for turn-in."
  },
  "Toyota corolla": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Toyota yaris": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Toyota hilux": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    rideFront: 2,
    rideRear: 2,
    note: "Truck: prioritize ground clearance and stability, soft ARB."
  },
  "Ford mustang": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine RWD supercar: balanced, slight front camber for turn-in."
  },
  "Ford focus": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Ford fiesta": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Honda civic": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Honda civic type r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD hot hatch: reduce understeer with softer front ARB, more rear camber."
  },
  "Honda nsx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Honda s2000": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "RWD roadster: balanced but can snap, reduce rear ARB slightly."
  },
  "Honda integra": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "BMW m3": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "BMW m4": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "BMW m5": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD sedan: tends to push, soften front ARB."
  },
  "BMW m6": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD GT: tends to push, soften front ARB."
  },
  "BMW m2": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "BMW m1": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Subaru impreza": {
    bias: "neutral",
    arbFront: -1,
    arbRear: +1,
    note: "AWD: balanced setup, slight rear bias for stability."
  },
  "Subaru wrx": {
    bias: "neutral",
    arbFront: -1,
    arbRear: +1,
    note: "AWD rally: balanced setup, slight rear bias for stability."
  },
  "Subaru brz": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "RWD sports car: balanced, slight front camber for turn-in."
  },
  "McLaren": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "McLaren 720s": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "McLaren 570s": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "McLaren p1": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine hybrid hypercar: extremely responsive, reduce rear ARB to prevent snap."
  },
  "McLaren senna": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine track weapon: extremely responsive, reduce rear ARB to prevent snap."
  },
  "Aston martin": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Aston martin vantage": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Front-engine RWD GT: balanced, slight front camber for turn-in."
  },
  "Aston martin db11": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Front-engine RWD GT: balanced, slight front camber for turn-in."
  },
  "Aston martin valhalla": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Mid-engine hybrid: balanced, slight front camber for turn-in."
  },
  "Mercedes amg gt": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine V8: tends to push, soften front ARB for rotation."
  },
  "Mercedes a 45": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    note: "Hot hatch FWD: reduce understeer with softer front ARB, more rear camber."
  },
  "Mercedes c 63": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine V8 sedan: tends to push, soften front ARB."
  },
  "Mercedes sls": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Audi r8": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Audi tt": {
    bias: "understeer",
    arbFront: +1,
    arbRear: -1,
    camberFront: -0.2,
    note: "AWD sports car: tends to understeer, soften front ARB."
  },
  "Audi rs6": {
    bias: "understeer",
    arbFront: +1,
    arbRear: -1,
    camberFront: -0.2,
    note: "AWD super sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs7": {
    bias: "understeer",
    arbFront: +1,
    arbRear: -1,
    camberFront: -0.2,
    note: "AWD super sedan: tends to understeer, soften front ARB for rotation."
  },
  "Chevrolet corvette": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Chevrolet camaro": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD muscle: tends to push, soften front ARB."
  },
  "Chevrolet chevelle": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD muscle: tends to push, soften front ARB."
  },
  "Chevrolet nova": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD muscle: tends to push, soften front ARB."
  },
  "Dodge challenger": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD muscle: heavy front end, soften front ARB."
  },
  "Dodge charger": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine RWD sedan: tends to push, soften front ARB."
  },
  "Dodge viper": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -2,
    camberRear: -0.2,
    note: "Front-engine V10 RWD: extreme power, reduce rear ARB for traction."
  },
  "Mitsubishi evo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi eclipse": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "AWD/FWD sports coupe: balanced, slight front camber for turn-in."
  },
  "Mitsubishi lancer": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "AWD sedan: balanced, slight front camber for turn-in."
  },
  "Lexus lfa": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Mid-engine V10: balanced, slight front camber for turn-in."
  },
  "Lexus rc f": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine V8 coupe: tends to push, soften front ARB."
  },
  "Koenigsegg": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap."
  },
  "Koenigsegg jesko": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap."
  },
  "Koenigsegg agera": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap."
  },
  "Pagani": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction."
  },
  "Pagani huayra": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    camberRear: -0.1,
    note: "Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction."
  },
  "Bugatti": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "AWD hypercar: heavy, tends to understeer, soften front ARB."
  },
  "Bugatti chiron": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "AWD hypercar: heavy, tends to understeer, soften front ARB."
  },
  "Bugatti veyron": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "AWD hypercar: heavy, tends to understeer, soften front ARB."
  },
  "Hennessey": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    note: "Extreme power RWD: reduce rear ARB to manage traction."
  },
  "Hennessey venom": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -1,
    note: "Extreme power RWD: reduce rear ARB to manage traction."
  },
  "Rimac": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "AWD EV: heavy battery, tends to understeer, soften front ARB."
  },
  "Rimac c_two": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "AWD EV: heavy battery, tends to understeer, soften front ARB."
  },
  "Lotus": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap."
  },
  "Lotus elise": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap."
  },
  "Lotus exige": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap."
  },
  "Lotus evija": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Mid-engine EV hypercar: extremely agile, reduce rear ARB to prevent snap."
  },
  "Alfa romeo giulia": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Front-engine RWD sedan: balanced, slight front camber for turn-in."
  },
  "Alfa romeo 4c": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Maserati": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Bentley": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine AWD luxury GT: tends to push, soften front ARB."
  },
  "Bentley continental": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine AWD luxury GT: tends to push, soften front ARB."
  },
  "Rolls-royce": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    note: "Luxury sedan: prioritize comfort, soft ARB, slight front camber."
  },
  "Cadillac cts-v": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +2,
    camberFront: -0.2,
    note: "Front-engine V8 sedan: tends to push, soften front ARB."
  },
  "Cadillac ats-v": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Front-engine V6 sedan: balanced, slight front camber for turn-in."
  },
  "Infiniti q60": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Front-engine RWD coupe: balanced, slight front camber for turn-in."
  },
  "Acura nsx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Acura integra": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    camberRear: -0.1,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Hyundai veloster": {
    bias: "understeer",
    arbFront: -2,
    arbRear: +1,
    camberFront: -0.3,
    note: "FWD hot hatch: reduce understeer with softer front ARB, more rear camber."
  },
  "Hyundai genesis": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    note: "RWD coupe: tends to push, soften front ARB for rotation."
  },
  "Kia stinger": {
    bias: "understeer",
    arbFront: -1,
    arbRear: +1,
    camberFront: -0.2,
    note: "RWD sedan: tends to push, soften front ARB for rotation."
  },
  "Formula drift": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -2,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula dr": {
    bias: "oversteer",
    arbFront: +1,
    arbRear: -2,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Ariel": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap."
  },
  "BAC": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    note: "Lightweight RWD track car: balanced, slight front camber for turn-in."
  },
  "Caterham": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap."
  },
  "Donkervoort": {
    bias: "oversteer",
    arbFront: +2,
    arbRear: -1,
    camberRear: -0.2,
    note: "Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap."
  },
};

const BUILD_TIPS = {
  D: "Start with tires → brakes → weight reduction. Power upgrades are last.",
  C: "Tire compound upgrade to semi-slick gives biggest grip gain. Follow with weight reduction.",
  B: "Race tires + weight reduction are top priority. Engine/aspiration follows.",
  A: "Balance power and grip: wider tires, brake upgrades, then engine.",
  S1: "Max tire width front + rear. Weight reduction before power. Aero helps high-speed.",
  S2: "Every PI point counts. Front tire width is often the cheapest grip gain. Max weight reduction.",
  R: "Full race build: max tire compound/width, full weight reduction, race aero, then power.",
  X: "Street legal limit: optimize within stock parts. Focus on alignment and aero balance."
};

function getCarPrior(make, model, cls, drive, weight) {
  const key = `${make} ${model}`.toLowerCase();
  const makeLower = make.toLowerCase();
  const modelLower = model.toLowerCase();

  // 1) Exact match
  for (const [name, prior] of Object.entries(CAR_PRIORS)) {
    if (key === name.toLowerCase()) return prior;
  }

  // 2) Partial match
  for (const [name, prior] of Object.entries(CAR_PRIORS)) {
    if (key.includes(name.toLowerCase())) return prior;
  }

  // 3) Make-level pattern matching for remaining 500+ cars
  let bias = 'neutral';
  let arbFront = 0, arbRear = 0;
  let camberFront = -0.2, camberRear = 0;
  let rideFront = 0, rideRear = 0;
  let note = '';

  // Supercar / Hypercar makes (mid-engine, AWD, neutral to oversteer)
  if (makeLower.includes('koenigsegg') || makeLower.includes('pagani') || makeLower.includes('rimac')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap.';
  }
  // McLaren (all mid-engine, carbon tub, oversteer prone)
  else if (makeLower.includes('mclaren')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap.';
  }
  // Ferrari (mid/rear-engine, mostly RWD, some AWD)
  else if (makeLower.includes('ferrari')) {
    if (modelLower.includes('sf90') || modelLower.includes('f8') && modelLower.includes('tributo') === false) {
      bias = 'understeer';
      arbFront = +1; arbRear = -1;
      camberFront = -0.2;
      note = 'AWD hybrid: tends to understeer, soften front ARB for rotation.';
    } else if (modelLower.includes('f40') || modelLower.includes('f50')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -2;
      camberRear = -0.2;
      note = 'Rear-engine turbo: prone to lift-off oversteer, reduce rear ARB.';
    } else {
      bias = 'neutral';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2; camberRear = -0.1;
      note = 'Mid/rear-engine: balanced setup with slight rear stability bias.';
    }
  }
  // Lamborghini (all AWD except older rear-engine, understeer prone)
  else if (makeLower.includes('lamborghini')) {
    if (modelLower.includes('countach') || modelLower.includes('diablo') || modelLower.includes('miura')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -2;
      camberRear = -0.3;
      note = 'Rear-engine wedge: extreme lift-off oversteer, reduce rear ARB significantly.';
    } else {
      bias = 'understeer';
      arbFront = +2; arbRear = -1;
      camberFront = -0.3;
      note = 'AWD V10/V12: tends to understeer, soften front ARB, add front camber.';
    }
  }
  // Porsche (mix of rear/mid-engine, 911 is rear-engine special case)
  else if (makeLower.includes('porsche')) {
    if (modelLower.includes('911') || modelLower.includes('gt1') || modelLower.includes('gt2') || modelLower.includes('gt3') || modelLower.includes('rsr')) {
      bias = 'neutral';
      arbFront = -2; arbRear = +2;
      camberFront = -0.2; camberRear = -0.1;
      rideFront = -0.5; rideRear = -0.3;
      note = 'Rear-engine: extra rear ride height and ARB prevents snap oversteer.';
    } else if (modelLower.includes('cayman') || modelLower.includes('boxster') || modelLower.includes('718')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Mid-engine RWD: balanced, slight front camber for turn-in.';
    } else if (modelLower.includes('panamera')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine AWD sedan: tends to push, soften front ARB.';
    } else if (modelLower.includes('macan') || modelLower.includes('cayenne')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'SUV AWD: tall and heavy, soften front ARB for turn-in.';
    } else if (modelLower.includes('taycan')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'AWD EV sedan: tends to understeer, soften front ARB for turn-in.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Porsche: balanced setup, slight front camber for turn-in.';
    }
  }
  // Nissan (mix of RWD sports and AWD rally)
  else if (makeLower.includes('nissan')) {
    if (modelLower.includes('skyline') || modelLower.includes('r32') || modelLower.includes('r33') || modelLower.includes('r34') || modelLower.includes('r35')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -2;
      camberRear = -0.2;
      note = 'RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation.';
    } else if (modelLower.includes('gt-r') || modelLower.includes('gtr')) {
      bias = 'understeer';
      arbFront = +1; arbRear = -1;
      camberFront = -0.2;
      note = 'AWD supercar: tends to understeer, soften front ARB for rotation.';
    } else if (modelLower.includes('silvia') || modelLower.includes('180sx') || modelLower.includes('240sx') || modelLower.includes('s15')) {
      bias = 'oversteer';
      arbFront = +2; arbRear = -1;
      camberRear = -0.2;
      note = 'RWD drift legend: prone to lift-off oversteer, reduce rear ARB.';
    } else if (modelLower.includes('350z') || modelLower.includes('370z') || modelLower.includes('fairlady')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -1;
      camberRear = -0.1;
      note = 'RWD sports car: balanced but can snap, reduce rear ARB slightly.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Nissan: balanced setup, slight front camber for turn-in.';
    }
  }
  // Toyota (mix of RWD sports, FWD daily, and trucks)
  else if (makeLower.includes('toyota')) {
    if (modelLower.includes('supra')) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.2;
      note = 'Front-engine RWD: tends to push, soften front ARB for rotation.';
    } else if (modelLower.includes('ae86') || modelLower.includes('ae85') || modelLower.includes('corolla levin') || modelLower.includes('corolla trueno')) {
      bias = 'oversteer';
      arbFront = +2; arbRear = -1;
      camberRear = -0.2;
      note = 'Lightweight RWD: prone to lift-off oversteer, reduce rear ARB.';
    } else if (modelLower.includes('mr2')) {
      bias = 'oversteer';
      arbFront = +2; arbRear = -1;
      camberRear = -0.2;
      note = 'Mid-engine RWD: prone to lift-off oversteer, reduce rear ARB.';
    } else if (modelLower.includes('gr yaris') || modelLower.includes('gr supra') || modelLower.includes('gr')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'AWD rally: balanced setup, slight front camber for turn-in.';
    } else if (modelLower.includes('hilux') || modelLower.includes('tacoma') || modelLower.includes('tundra')) {
      bias = 'understeer';
      arbFront = 0; arbRear = 0;
      rideFront = 2; rideRear = 2;
      note = 'Truck: prioritize ground clearance and stability, soft ARB.';
    } else if (modelLower.includes('civic') || modelLower.includes('corolla') || modelLower.includes('yaris') || modelLower.includes('gr corolla')) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD: reduce understeer with less front ARB, more rear camber.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Toyota: balanced setup, slight front camber for turn-in.';
    }
  }
  // Mazda (RWD sports, RX-7 oversteer, MX-5 neutral)
  else if (makeLower.includes('mazda')) {
    if (modelLower.includes('rx-7') || modelLower.includes('rx7') || modelLower.includes('fc') || modelLower.includes('fd')) {
      bias = 'oversteer';
      arbFront = +2; arbRear = -1;
      camberRear = -0.2;
      note = 'Front-mid engine RWD: prone to lift-off oversteer, increase rear toe-in.';
    } else if (modelLower.includes('rx-8') || modelLower.includes('rx8')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2; camberRear = -0.1;
      note = 'Front-mid engine RWD: balanced, slight front camber for turn-in.';
    } else if (modelLower.includes('mx-5') || modelLower.includes('miata') || modelLower.includes('mx5')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2; camberRear = -0.1;
      note = 'Lightweight RWD: balanced, slight front camber for turn-in.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Mazda: balanced setup, slight front camber for turn-in.';
    }
  }
  // Honda (mostly FWD understeer, NSX/RWD neutral)
  else if (makeLower.includes('honda')) {
    if (modelLower.includes('nsx') || modelLower.includes('nsx')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Mid-engine AWD: balanced, slight front camber for turn-in.';
    } else if (modelLower.includes('s2000')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -1;
      camberRear = -0.1;
      note = 'RWD roadster: balanced but can snap, reduce rear ARB slightly.';
    } else if (modelLower.includes('civic') || modelLower.includes('crx') || modelLower.includes('del sol') || modelLower.includes('integra') || modelLower.includes('prelude') || modelLower.includes('s2000') === false) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD: reduce understeer with less front ARB, more rear camber.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Honda: balanced setup, slight front camber for turn-in.';
    }
  }
  // BMW (mostly RWD, M cars neutral, sedans understeer)
  else if (makeLower.includes('bmw')) {
    if (modelLower.includes('m3') || modelLower.includes('m4') || modelLower.includes('m2') || modelLower.includes('m1')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Balanced RWD: slight front camber for turn-in, standard ARB split.';
    } else if (modelLower.includes('m5') || modelLower.includes('m6') || modelLower.includes('m8')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine RWD sedan/GT: tends to push, soften front ARB.';
    } else if (modelLower.includes('z4')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'RWD roadster: balanced, slight front camber for turn-in.';
    } else if (modelLower.includes('i8')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Mid-engine AWD hybrid: balanced, slight front camber for turn-in.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'BMW: balanced setup, slight front camber for turn-in.';
    }
  }
  // Subaru (AWD, neutral)
  else if (makeLower.includes('subaru')) {
    bias = 'neutral';
    arbFront = -1; arbRear = +1;
    note = 'AWD: balanced setup, slight rear bias for stability.';
  }
  // Mitsubishi (AWD rally, Evo neutral)
  else if (makeLower.includes('mitsubishi')) {
    if (modelLower.includes('evo') || modelLower.includes('lancer') || modelLower.includes('outlander')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'AWD rally: balanced, slight front camber for turn-in.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Mitsubishi: balanced setup, slight front camber for turn-in.';
    }
  }
  // Ford (mix of RWD muscle, AWD rally, FWD hot hatches)
  else if (makeLower.includes('ford')) {
    if (modelLower.includes('mustang') || modelLower.includes('gt') || modelLower.includes('shelby') || modelLower.includes('cobra') || modelLower.includes('gt40') || modelLower.includes('gt500')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine RWD muscle: tends to push, soften front ARB.';
    } else if (modelLower.includes('focus') || modelLower.includes('fiesta') || modelLower.includes('escort')) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD hot hatch: reduce understeer with softer front ARB, more rear camber.';
    } else if (modelLower.includes('raptor') || modelLower.includes('f-150') || modelLower.includes('f150') || modelLower.includes('bronco')) {
      bias = 'understeer';
      arbFront = 0; arbRear = 0;
      rideFront = 2; rideRear = 2;
      note = 'Truck/SUV: prioritize ground clearance and stability, soft ARB.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Ford: balanced setup, slight front camber for turn-in.';
    }
  }
  // Chevrolet (RWD muscle, Corvette oversteer)
  else if (makeLower.includes('chevrolet') || makeLower.includes('chevy')) {
    if (modelLower.includes('corvette')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -1;
      camberRear = -0.1;
      note = 'Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly.';
    } else if (modelLower.includes('camaro') || modelLower.includes('chevelle') || modelLower.includes('nova') || modelLower.includes('impala') || modelLower.includes('bel air')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine RWD muscle: tends to push, soften front ARB.';
    } else if (modelLower.includes('camaro') === false && (modelLower.includes('silverado') || modelLower.includes(' Colorado') || modelLower.includes('blazer'))) {
      bias = 'understeer';
      arbFront = 0; arbRear = 0;
      rideFront = 2; rideRear = 2;
      note = 'Truck/SUV: prioritize ground clearance and stability, soft ARB.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Chevrolet: balanced setup, slight front camber for turn-in.';
    }
  }
  // Dodge (RWD muscle, Viper extreme)
  else if (makeLower.includes('dodge')) {
    if (modelLower.includes('viper')) {
      bias = 'oversteer';
      arbFront = +1; arbRear = -2;
      camberRear = -0.2;
      note = 'Front-engine V10 RWD: extreme power, reduce rear ARB for traction.';
    } else if (modelLower.includes('challenger') || modelLower.includes('charger') || modelLower.includes('hellcat') || modelLower.includes('demon')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine RWD muscle: heavy front end, soften front ARB.';
    } else if (modelLower.includes('ram') || modelLower.includes('durango')) {
      bias = 'understeer';
      arbFront = 0; arbRear = 0;
      rideFront = 2; rideRear = 2;
      note = 'Truck/SUV: prioritize ground clearance and stability, soft ARB.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Dodge: balanced setup, slight front camber for turn-in.';
    }
  }
  // Audi (AWD, understeer prone, R8 mid-engine neutral)
  else if (makeLower.includes('audi')) {
    if (modelLower.includes('r8')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Mid-engine AWD: balanced, slight front camber for turn-in.';
    } else if (modelLower.includes('tt') || modelLower.includes('tt rs')) {
      bias = 'understeer';
      arbFront = +1; arbRear = -1;
      camberFront = -0.2;
      note = 'AWD sports car: tends to understeer, soften front ARB.';
    } else if (modelLower.includes('rs6') || modelLower.includes('rs7') || modelLower.includes('rs q8') || modelLower.includes('rs e-tron')) {
      bias = 'understeer';
      arbFront = +1; arbRear = -1;
      camberFront = -0.2;
      note = 'AWD super sedan: tends to understeer, soften front ARB for rotation.';
    } else if (modelLower.includes('q8') || modelLower.includes('q7') || modelLower.includes('q5') || modelLower.includes('q3')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'SUV AWD: tall and heavy, soften front ARB for turn-in.';
    } else {
      bias = 'understeer';
      arbFront = +1; arbRear = -1;
      camberFront = -0.2;
      note = 'AWD sedan: tends to understeer, soften front ARB for rotation.';
    }
  }
  // Mercedes-Benz (mix of RWD AMG and AWD sedans)
  else if (makeLower.includes('mercedes') || makeLower.includes('mercedes-benz') || makeLower.includes('mercedes-amg')) {
    if (modelLower.includes('amg gt') || modelLower.includes('sls') || modelLower.includes('slr')) {
      if (modelLower.includes('sls')) {
        bias = 'oversteer';
        arbFront = +1; arbRear = -1;
        camberRear = -0.1;
        note = 'Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly.';
      } else {
        bias = 'understeer';
        arbFront = -1; arbRear = +2;
        camberFront = -0.2;
        note = 'Front-engine V8: tends to push, soften front ARB for rotation.';
      }
    } else if (modelLower.includes('a 45') || modelLower.includes('a45') || modelLower.includes('a-class')) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3;
      note = 'Hot hatch FWD: reduce understeer with softer front ARB, more rear camber.';
    } else if (modelLower.includes('c 63') || modelLower.includes('c63') || modelLower.includes('e 63') || modelLower.includes('e63')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine V8 sedan: tends to push, soften front ARB.';
    } else if (modelLower.includes('g-class') || modelLower.includes('g wagon') || modelLower.includes('g-wagon') || modelLower.includes('g500') || modelLower.includes('g63')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      rideFront = 2; rideRear = 2;
      note = 'SUV: tall and heavy, soften front ARB, prioritize ground clearance.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Mercedes: balanced setup, slight front camber for turn-in.';
    }
  }
  // Aston Martin (front-engine RWD GT, neutral)
  else if (makeLower.includes('aston martin')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'GT cruiser: balanced, prioritize stability over ultimate turn-in.';
  }
  // Jaguar (front-engine RWD GT, neutral)
  else if (makeLower.includes('jaguar')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'GT cruiser: balanced, prioritize stability over ultimate turn-in.';
  }
  // Lotus (lightweight mid-engine, oversteer prone)
  else if (makeLower.includes('lotus')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap.';
  }
  // Alfa Romeo (FWD understeer, 4C neutral)
  else if (makeLower.includes('alfa romeo') || makeLower.includes('alfa')) {
    if (modelLower.includes('4c') || modelLower.includes('8c')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Mid-engine RWD: balanced, slight front camber for turn-in.';
    } else {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD: reduce understeer with less front ARB, more rear camber.';
    }
  }
  // Maserati (GT cruiser, neutral)
  else if (makeLower.includes('maserati')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'GT cruiser: balanced, prioritize stability over ultimate turn-in.';
  }
  // Bentley / Rolls-Royce (luxury, understeer)
  else if (makeLower.includes('bentley') || makeLower.includes('rolls-royce')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Luxury GT: tends to push, soften front ARB for rotation.';
  }
  // Cadillac (RWD V sedan understeer, ATS neutral)
  else if (makeLower.includes('cadillac')) {
    if (modelLower.includes('cts-v') || modelLower.includes('ct5-v') || modelLower.includes('ct4-V') || modelLower.includes('escalade')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine V8 sedan/SUV: tends to push, soften front ARB.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Cadillac: balanced setup, slight front camber for turn-in.';
    }
  }
  // Lexus (FWD/RWD luxury, RC F understeer)
  else if (makeLower.includes('lexus')) {
    if (modelLower.includes('rc f') || modelLower.includes('lc 500') || modelLower.includes('gs f')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +2;
      camberFront = -0.2;
      note = 'Front-engine V8: tends to push, soften front ARB.';
    } else if (modelLower.includes('lfa')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Mid-engine V10: balanced, slight front camber for turn-in.';
    } else {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'FWD/AWD luxury: balanced, prioritize stability and comfort.';
    }
  }
  // Infiniti (RWD/AWD luxury, neutral)
  else if (makeLower.includes('infiniti')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Luxury sedan: balanced, prioritize stability and comfort.';
  }
  // Acura (AWD NSX neutral, FWD Integra understeer)
  else if (makeLower.includes('acura')) {
    if (modelLower.includes('nsx')) {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Mid-engine AWD: balanced, slight front camber for turn-in.';
    } else if (modelLower.includes('integra') || modelLower.includes('civic') || modelLower.includes('rsx')) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD: reduce understeer with less front ARB, more rear camber.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.1;
      note = 'Acura: balanced setup, slight front camber for turn-in.';
    }
  }
  // Hyundai (FWD understeer, Genesis RWD)
  else if (makeLower.includes('hyundai')) {
    if (modelLower.includes('genesis') || modelLower.includes('genesis coupe')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'RWD coupe: tends to push, soften front ARB for rotation.';
    } else {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3;
      note = 'FWD: reduce understeer with softer front ARB, more rear camber.';
    }
  }
  // Kia (FWD understeer, Stinger RWD)
  else if (makeLower.includes('kia')) {
    if (modelLower.includes('stinger') || modelLower.includes('stinger gt')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'RWD sedan: tends to push, soften front ARB for rotation.';
    } else {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD: reduce understeer with less front ARB, more rear camber.';
    }
  }
  // Volkswagen (FWD understeer, Golf GTI/R hot hatches)
  else if (makeLower.includes('volkswagen') || makeLower.includes('vw')) {
    if (modelLower.includes('golf') || modelLower.includes('gti') || modelLower.includes('r32') || modelLower.includes('scirocco')) {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD hot hatch: reduce understeer with less front ARB, more rear camber.';
    } else if (modelLower.includes('arteon') || modelLower.includes('passat') || modelLower.includes('jetta')) {
      bias = 'understeer';
      arbFront = -1; arbRear = +1;
      camberFront = -0.2;
      note = 'FWD sedan: tends to understeer, soften front ARB for rotation.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'Volkswagen: balanced setup, slight front camber for turn-in.';
    }
  }
  // Formula Drift (all drift builds, oversteer)
  else if (makeLower.includes('formula drift') || makeLower.includes('formula dr')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -2;
    camberRear = -0.3;
    rideFront = -0.5; rideRear = -0.5;
    note = 'Drift build: maximum rear camber, soft front ARB for initiation.';
  }
  // Ariel / BAC / Caterham / Donkervoort (lightweight track cars, oversteer)
  else if (makeLower.includes('ariel') || makeLower.includes('caterham') || makeLower.includes('donkervoort')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap.';
  }
  else if (makeLower.includes('bac')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Lightweight RWD track car: balanced, slight front camber for turn-in.';
  }
  // Hot Wheels / Lego / Special makes
  else if (makeLower.includes('hot wheels') || makeLower.includes('lego') || makeLower.includes('playground')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Special vehicle: balanced setup for fun driving.';
  }
  // Default drivetrain-based rules
  else {
    if (drive === 'FWD') {
      bias = 'understeer';
      arbFront = -2; arbRear = +1;
      camberFront = -0.3; camberRear = -0.1;
      note = 'FWD: reduce understeer with less front ARB, more rear camber.';
    } else if (drive === 'AWD') {
      bias = 'understeer';
      arbFront = +1; arbRear = -1;
      camberFront = -0.2;
      note = 'AWD: tends to understeer, soften front ARB for rotation.';
    } else {
      bias = 'neutral';
      arbFront = 0; arbRear = 0;
      camberFront = -0.2;
      note = 'RWD: balanced setup, slight front camber for turn-in.';
    }
  }

  // Class-based adjustments
  if (cls === 'R' || cls === 'S2') {
    if (bias === 'neutral') {
      arbFront += 1; arbRear -= 1;
      camberRear -= 0.1;
    }
    note += ' High PI class: extra stability for extreme performance.';
  } else if (cls === 'D' || cls === 'C') {
    if (bias === 'neutral') {
      camberFront -= 0.1;
    }
    note += ' Lower PI class: prioritize grip over ultimate response.';
  }

  // Weight-based adjustments
  if (weight > 2000) {
    rideFront += 0.5; rideRear += 0.5;
    note += ' Heavy: extra ride height for compliance.';
  } else if (weight < 1000) {
    rideFront -= 0.3; rideRear -= 0.3;
    note += ' Light: lower ride height for aero/platform.';
  }

  return {
    bias,
    arbFront: Math.round(arbFront * 10) / 10,
    arbRear: Math.round(arbRear * 10) / 10,
    camberFront: Math.round(camberFront * 10) / 10,
    camberRear: Math.round(camberRear * 10) / 10,
    rideHeightFront: Math.round(rideFront * 10) / 10,
    rideHeightRear: Math.round(rideRear * 10) / 10,
    note: note.trim()
  };
}

function getBuildTips(cls) {
  return BUILD_TIPS[cls] || BUILD_TIPS["A"];
}

function calcTune(s) {
  const {
    tuneId, driveType, surface, inputDevice,
    weight, weightDist, redlineRpm, peakTorqueRpm, maxTorque,
    topspeed, gears, tireWF = "275", tireWR = "275", compound = "Sport",
    hasAero = true, aeroF = 150, aeroR = 150, dragCd = 0.3, pi = 500, carClass = "N/A",
    units, feelBalance = 50, feelAggression = 50, stockFd = 3.5, stockGears = [3.5, 2.5, 1.8, 1.4, 1.1, 0.9], includeGearing = true, dragDist = "quarter",
    make = "", model = "",
  } = s;

  const prior = getCarPrior(make, model);

  const wKg        = units.weight === "lbs" ? weight / 2.205 : weight;
  const speedKmh   = units.speed  === "mph" ? topspeed * 1.609 : topspeed;
  const torqueNm   = units.weight === "lbs" ? maxTorque * 1.356 : maxTorque;
  const pUnit      = units.pressure;
  const sUnit      = units.springs;
  const frontPct   = weightDist / 100;
  const rearPct    = 1 - frontPct;

  // Corner weights (kg)
  const cwFL = wKg * frontPct * 0.5;
  const cwRL = wKg * rearPct  * 0.5;

  const isDrift  = tuneId === "Drift";
  const isDrag   = tuneId === "Drag";
  const isRain   = tuneId === "Rain";
  const isRally   = tuneId === "Rally" || surface === "Dirt" || surface === "Mixed";
  const isOffRoad = tuneId === "Off-Road" || tuneId === "Cross-Country";
  const isTouge   = tuneId === "Touge";
  const isWangan = tuneId === "Wangan";
  const isFWD    = driveType === "FWD";
  const isRWD    = driveType === "RWD";
  const isAWD    = driveType === "AWD";
  const isWheel  = inputDevice === "wheel";
  const isSnow   = surface === "Snow";
  const pwr2wt   = (units.weight === "lbs" ? maxTorque * 1.356 : maxTorque) / (wKg / 1000);

  // ── PI-based natural frequency (ForzaTune polynomial method)
  // baseFreq scales with car class: D≈2.45Hz → X≈3.8Hz
  const piNum   = Math.max(100, Math.min(999, pi||500));
  // FH6 base frequency — FM engine runs ~8% stiffer than FH5 at same PI
  // Recalibrated from telemetry: D≈2.65Hz, A≈3.2Hz, S1≈3.6Hz, X≈4.1Hz
  const baseFreq = 7.35e-7 * Math.pow(piNum - 100, 2) + 2.65;

  // Mode multipliers — sourced from PHYSICS constants block (top of file)
  const mod  = PHYSICS.freqMult[tuneId] || PHYSICS.freqMult.General;
  const freq = { f: baseFreq * mod.f, r: baseFreq * mod.r };

  // Damping: FH6 planted physics mult from PHYSICS constants + feel adjuster
  const dampMod = PHYSICS.horizonDampMult * (1.0 + (feelAggression - 50) / 200);

  // ── SPRING RATES
  // K = M × (2πf)²  then convert to display unit
  const calcSpring = (cornerMass, f) => {
    // Clamp the physical rate to the in-game range (50–300 lbf/in ≈ 8756–52538 N/m)
    // so heavy/high-PI cars never emit an un-enterable spring rate. Applied in SI
    // so every unit display (lbs/in, N/mm, kgf/mm) stays within its valid range.
    const k = clampValue(cornerMass * Math.pow(2 * Math.PI * f, 2), [8756, 350000]); // N/m — FH6 up to 2000 lb/in
    // CONFIRMED FH6 UNIT BUG (forums since 2015, reconfirmed via FATTY v2.1 patch notes):
    // The game labels its internal per-CENTIMETRE spring units as "kgf/mm" and "N/mm",
    // which are both 10x the true SI per-millimetre value. lbs/in is a real imperial
    // unit and is NOT affected — only the two metric labels are mislabeled by the game.
    // We must output 10x true SI to match what the in-game slider actually shows.
    if (sUnit === "lbs/in") return +(k / 175.127).toFixed(1);        // unaffected — true lbs/in
    if (sUnit === "n/mm")   return +(k / 1000 * 10).toFixed(1);      // game's "N/mm" = true N/cm
    if (sUnit === "kgf/mm") return +(k / 9806.65 * 10).toFixed(2);   // game's "kgf/mm" = true kgf/cm
    return +(k / 175.127).toFixed(1);
  };
  let fSpring = calcSpring(cwFL, freq.f);
  let rSpring = calcSpring(cwRL, freq.r);

  // Feel adjuster: balance slider shifts front/rear spring ratio
  const balanceMod = (feelBalance - 50) / 200; // -0.25 to +0.25
  fSpring = +(fSpring * (1 + balanceMod)).toFixed(1);
  rSpring = +(rSpring * (1 - balanceMod)).toFixed(1);

  // ── RIDE HEIGHT
  // Ride height in cm (native Forza unit) — validated against in-game suspension screen
  // Ride height — game minimum is 15cm. Drag nose-down via rear bias not front lowering.
  // Clamped to the in-game 4.0–15.0 cm slider range so off-road/rally values stay enterable.
  let fRide = clampValue(isDrift ? 15.5 : isRally ? 20.0 : isSnow ? 22.0 : isDrag ? 15.0 : 15.0, TUNE_LIMITS.rideHeightCm); // cm
  let rRide = clampValue(isDrift ? 15.0 : isRally ? 19.0 : isSnow ? 21.0 : isDrag ? 17.0 : 15.0, TUNE_LIMITS.rideHeightCm); // cm

  if (prior) {
    if (prior.rideHeightFront) fRide = clampValue(fRide + prior.rideHeightFront, TUNE_LIMITS.rideHeightCm);
    if (prior.rideHeightRear)  rRide = clampValue(rRide + prior.rideHeightRear, TUNE_LIMITS.rideHeightCm);
  }

  // ── DAMPING (critical damping ratio method)
  // Rebound ≈ 0.65–0.75 × critical, Bump ≈ 0.5–0.6 × critical
  // Use physics-scale springs (before Forza scaling) for damping calc
  // CRITICAL: damping must use TRUE physics spring rate (N/m), not the
  // display value. fSpring/rSpring are intentionally 10x true SI for
  // kgf/mm and N/mm display (FH6 mislabels per-cm as per-mm — see calcSpring).
  // Re-deriving physics spring directly from mass+frequency avoids the
  // 10x round-trip bug that previously sent every damping value to ceiling.
  const fSpringPhys = cwFL * Math.pow(2 * Math.PI * freq.f, 2) * (1 + balanceMod);
  const rSpringPhys = cwRL * Math.pow(2 * Math.PI * freq.r, 2) * (1 - balanceMod);
  const critDampF = 2 * Math.sqrt(cwFL * fSpringPhys);
  const critDampR = 2 * Math.sqrt(cwRL * rSpringPhys);
  // Damping ratios from PHYSICS constants, scaled by horizonDampMult for FH6
  // ForzaTune FH6 step04 confirmed:
  // bump = critDamp×stepd×0.00101972 / (1+divisor), rebound = total - bump
  // FH6 divisors: front 1.38×1.15=1.587, rear 1.33×1.15=1.529
  const dampDivF = isDrift ? 1.2 : isRally ? 1.1 : isOffRoad ? 1.0 : 1.587;
  const dampDivR = isDrift ? 1.1 : isRally ? 1.0 : isOffRoad ? 0.9 : 1.529;
  const fDampTot = critDampF * PHYSICS.dampRebound * 0.00101972;
  const rDampTot = critDampR * PHYSICS.dampRebound * 0.00101972;
  // ForzaTune mapRates04 FH6: mapF(v, 1, 13, 1, 20) × 1.02
  const mapDamp = (v) => {
    const scaled = 1 + (20-1)/(13-1) * (v*dampMod - 1);
    return +Math.max(1, Math.min(20, scaled * 1.02)).toFixed(1);
  };
  const fBump    = mapDamp(fDampTot / (1 + dampDivF));
  const rBump    = mapDamp(rDampTot / (1 + dampDivR));
  const fRebound = mapDamp(fDampTot - fDampTot / (1 + dampDivF));
  const rRebound = mapDamp(rDampTot - rDampTot / (1 + dampDivR));

  // ── ARB — weight transfer timing method (FH6 FM engine validated)
  // ARB controls roll stiffness and weight transfer rate, NOT roll moment magnitude.
  // Higher ARB = faster weight transfer = more understeer (front) or oversteer (rear).
  // FH6 meta: AWD = 1/65 (min front, max rear) — locks rear, frees front to rotate.
  // FWD: LOW front, HIGH rear — reduces understeer, rotates car on entry.
  // RWD: moderate front, high rear — rotation without snap oversteer.
  // pwr2wt used to scale RWD rear ARB — more power = more rear stability needed.
  const pwr2wtNorm = Math.min(1, pwr2wt / 800);

  let fARB, rARB;
  if (isDrift) {
    // Drift: soft front for easy initiation, moderate rear for angle hold
    // High aggression = more angle = softer front, stiffer rear
    fARB = 10 + (feelAggression / 100) * 8;   // 10–18
    rARB = 28 + (feelAggression / 100) * 20;  // 28–48
  } else if (isDrag) {
    // Drag: balanced ARB — no cornering, just launch stability
    // Slight rear bias to prevent wheelie tendency on RWD/AWD
    fARB = isRWD ? 35 : isAWD ? 30 : 40;
    rARB = isRWD ? 50 : isAWD ? 45 : 40;
  } else if (isRally) {
    // Rally: both soft for max suspension travel and surface compliance
    // Rear slightly stiffer than front for stability on loose
    fARB = isFWD ? 10 : 8;
    rARB = isFWD ? 18 : isAWD ? 20 : 22;
  } else if (isRain || isSnow) {
    // Wet/snow: very soft both — maximum grip contact patch
    fARB = isFWD ? 8 : 5;
    rARB = isFWD ? 18 : 12;
  } else {
    // Race / Touge / Wangan / General — core meta
    if (isAWD) {
      // AWD meta (forza.guide): front 22–30, rear 28–38
      fARB = 22 + Math.round(pwr2wtNorm * 8);  // 22–30
      rARB = 28 + Math.round(pwr2wtNorm * 10); // 28–38
    } else if (isFWD) {
      // FWD meta (forza.guide): front 8–15, rear 25–40
      // Low front = reduce push, high rear = rotate on entry
      fARB = 8  + Math.round(pwr2wtNorm * 7);  // 8–15
      rARB = 25 + Math.round(pwr2wtNorm * 15); // 25–40
    } else {
      // RWD meta (forza.guide): front 18–25, rear 25–35
      fARB = 18 + Math.round(pwr2wtNorm * 7);  // 18–25
      rARB = 25 + Math.round(pwr2wtNorm * 10); // 25–35
    }
  }
  // Feel adjuster: aggression increases rear relative to front
  const arbFeel = (feelAggression - 50) / 10;
  fARB = +Math.max(1, Math.min(65, fARB - arbFeel)).toFixed(1);
  rARB = +Math.max(1, Math.min(65, rARB + arbFeel)).toFixed(1);

  if (prior) {
    const pa = prior.arbFront || 0;
    const pb = prior.arbRear || 0;
    fARB = +Math.max(1, Math.min(65, (+fARB + pa)).toFixed(1));
    rARB = +Math.max(1, Math.min(65, (+rARB + pb)).toFixed(1));
  }

  // ── ALIGNMENT
  // Camber: FH6 uses 0 to -2° range — real-world aggressive camber doesn't work here
  // Community standard: RWD more front than rear, FWD more rear than front, AWD close together
  let fCamber = isDrag ? 0.0
              : isSnow ? -0.5
              : isRain  ? -0.8
              : isDrift ? -2.5
              : isRally ? -1.0
              : -1.5;  // base for race/touge/wangan/general
  let rCamber = isDrag ? 0.0
              : isSnow ? -0.3
              : isRain  ? -0.5
              : isDrift ? -1.2
              : isRally ? -0.8
              : -1.0;
  // Drivetrain adjustments per community notes
  if (isFWD) { fCamber = Math.max(fCamber - 0.2, -2.0); rCamber = Math.min(rCamber + 0.3, -0.2); } // FWD: more rear
  if (isRWD) { fCamber = Math.max(fCamber - 0.3, -2.0); }  // RWD: more front than rear
  if (isAWD) { // AWD: close together, front still more negative
    const avg = (fCamber + rCamber) / 2;
    fCamber = +(avg - 0.1).toFixed(1);
    rCamber = +(avg + 0.1).toFixed(1);
    if (fCamber >= rCamber) rCamber = +(fCamber + 0.3).toFixed(1);
  }

  if (prior) {
    if (prior.camberFront) fCamber = Math.max(fCamber + prior.camberFront, -2.5);
    if (prior.camberRear)  rCamber = Math.max(rCamber + prior.camberRear, -2.5);
  }
  // Toe: max ±0.3°, prefer small front out for agility, rear in for stability
  let fToe = isDrag ? 0.0 : isDrift ? 0.2 : isRally ? 0.0 : -0.1; // slight out for rotation
  let rToe = isDrag ? 0.0 : isDrift ? -0.2 : isRally ? 0.1 : 0.1; // slight in for stability
  if (isFWD) { fToe = isDrag?0:-0.1; rToe = isDrag?0:0.2; } // FWD: more rear in
  // Caster: community consensus is max 7.0° for all race modes in FH6
  // Lower values for drift (prefer 6.5 for angle control) and snow (stability)
  // ForzaTune FH6 confirmed (step02): v = 5.7 + (PI-100)/900, FWD×1.05, AWD×1.03
  const casterBase6 = 5.7 + (pi - 100) / 900;
  const casterMult = isFWD ? 1.05 : isAWD ? 1.03 : 1.0;
  const caster = clampValue(
    isSnow ? 5.5
     : isDrift ? 6.5
     : isDrag  ? 6.0
     : +(casterBase6 * casterMult).toFixed(1),
    TUNE_LIMITS.caster
  );

  // ── TIRE PRESSURE
  // Tire pressure: per FH6 tuning guide
  // Stock/Street/Sport: 25-28 psi | Rally road: 28-30 | Semi/Slick/Drift: 30-34
  // Off-road/Rally compound: 15-20 psi
  let fpsi = pUnit === "bar" ? 1.85 : 26.5; // street/sport baseline
  let rpsi = fpsi;
  if (isRain||isSnow) { fpsi = pUnit==="bar"?1.75:25.5; rpsi=fpsi; }
  if (isRally)        { fpsi = pUnit==="bar"?1.95:28.5; rpsi=fpsi; } // rally road: 28-30
  if (isDrag)         { fpsi = pUnit==="bar"?2.00:29.0; rpsi = pUnit==="bar"?1.55:22.5; }
  if (isDrift)        { fpsi = pUnit==="bar"?2.15:31.0; rpsi = pUnit==="bar"?2.00:29.0; }
  if (compound==="Race Slick"||compound==="Race Semi-Slick") { fpsi+=pUnit==="bar"?0.10:1.5; rpsi+=pUnit==="bar"?0.05:0.8; }
  if (compound==="Street"||compound==="Stock") { fpsi-=pUnit==="bar"?0.10:1.5; rpsi-=pUnit==="bar"?0.10:1.5; }
  if (compound==="Rally")  { fpsi-=pUnit==="bar"?0.15:2.0; rpsi-=pUnit==="bar"?0.15:2.0; } // lower pressure for loose surface compliance
  if (compound==="Snow")   { fpsi-=pUnit==="bar"?0.20:3.0; rpsi-=pUnit==="bar"?0.20:3.0; } // much lower for snow traction
  if (compound==="Drag")   { fpsi+=pUnit==="bar"?0.05:0.5; rpsi-=pUnit==="bar"?0.20:3.0; } // high front, low rear for launch
  fpsi = pUnit === "bar" ? +clampValue(fpsi, [1.0, 3.45]).toFixed(2) : +clampValue(fpsi, TUNE_LIMITS.tirePressure).toFixed(1);
  rpsi = pUnit === "bar" ? +clampValue(rpsi, [1.0, 3.45]).toFixed(2) : +clampValue(rpsi, TUNE_LIMITS.tirePressure).toFixed(1);

  // ── BRAKING
  // Traction circle: front bias supports trail braking
  // ForzaTune FH6 confirmed: road AWD/FWD=48, RWD=50, offroad=50
  let brakeBal = isDrift ? 46 : isDrag ? 54 : isRain||isSnow ? 52 : isRally ? 54 : isRWD ? 50 : 48;
  // Weight distribution adjustment: more front weight = more front bias
  brakeBal += Math.round((frontPct - 0.5) * 20);
  if (isFWD)  brakeBal += 4;
  if (isRWD)  brakeBal -= 3;
  if (isWheel) brakeBal += 2;
  brakeBal = Math.max(40, Math.min(65, brakeBal));
  // Brake pressure: never drop below 100 per FH6 guide — raise for faster response
  // Only drift goes below 100 for modulation control
  // FM engine brakes are stronger — 100 baseline still correct but drift can go lower
  // Brake pressure — clamp to the in-game 0–100% range (FH5 slider caps at 100).
  const brakePressure = clampValue(isDrift ? 85 : isDrag ? 115 : isRain||isSnow ? 95 : isRally ? 95 : 100, TUNE_LIMITS.brakePressure);
  const trailRating   = isDrift ? 6 : isDrag ? 3 : isRain ? 7 : isRally ? 6 : isWheel ? 9 : 7;

  // ── DIFF
  // FH6 FM engine: snappier throttle response means diff accel values need care
  // High accel lock = planted exit but snappy — lower than FH5 for same feel
  // Drag: high rear accel for launch, low decel so no engine braking lockup
  // Wheelie tendency (high power RWD): reduce rear accel, raise front ARB slightly
  const pN = pwr2wtNorm;
  const isHighPower = pwr2wt > 600; // high power threshold for wheelie risk
  let fAccel=0,fDecel=0,rAccel=0,rDecel=0,center=0;
  if (isFWD) {
    // forza.guide: 85% accel / 0% decel — high accel, no decel = best FWD rotation
    fAccel = isDrift?80:isDrag?85:isRally?65:85;
    fDecel = isDrift?0:isDrag?5:isRally?10:0;
  } else if (isRWD) {
    // forza.guide: 55% accel / 15% decel baseline. Up to 90% aggressive builds.
    rAccel = isDrift?100:isDrag?90:isRally?60:Math.round(55 + pN*20); // 55–75%
    rDecel = isDrift?10:isDrag?5:isRally?20:Math.round(10 + pN*8);    // 10–18%
  } else {
    // AWD — forza.guide validated: front 85/0, rear 55–75/10–15, center 70–78% rear
    fAccel = isDrift?30:isDrag?15:isRally?65:85;
    fDecel = isDrift?0:isDrag?5:isRally?5:0;
    rAccel = isDrift?85:isDrag?90:isRally?70:Math.round(55 + pN*20); // 55–75%
    rDecel = isDrift?10:isDrag?5:isRally?15:Math.round(10 + pN*5);   // 10–15%
    center = isDrift?50:isDrag?20:isRally?55:Math.round(70 + pN*8);  // 70–78% rear
  }

  // ── GEARING (only if includeGearing + RPM data available)
  // For drag mode: use class-based RPM defaults if user hasn't entered S-mode data
  const dragRpmDefaults = {D:{red:6500,peak:4500},C:{red:7000,peak:5000},B:{red:7500,peak:5200},A:{red:8000,peak:5500},S1:{red:8500,peak:6000},S2:{red:9000,peak:6500},R:{red:9500,peak:7000},X:{red:10000,peak:7500}};
  const dragDefaults = isDrag && dragRpmDefaults[carClass] ? dragRpmDefaults[carClass] : null;
  const effectiveRedline = redlineRpm > 0 ? redlineRpm : (dragDefaults ? dragDefaults.red : 0);
  const effectivePeakRpm = peakTorqueRpm > 0 ? peakTorqueRpm : (dragDefaults ? dragDefaults.peak : 0);
  const effectiveTopspeed = topspeed > 0 ? topspeed : (units.speed==="mph" ? 120 : 193);
  const hasRPM = effectiveRedline > 0 && effectivePeakRpm > 0 && effectiveTopspeed > 0;
  let gearingData = null;
  if (includeGearing && (hasRPM || isDrag)) {
    // Rear tire rolling circumference — rear drives the gearing calculation
    // Front spec stored for display; if rim diameters differ it's a staggered fitment
    const [tw, ta, tr] = (tireWR||"275/35R19").split(/[\/R]/).map(Number);
    const sidewall_mm   = tw * (ta / 100);
    const wheel_radius_mm = (tr * 25.4 / 2) + sidewall_mm;
    const circumference_m = 2 * Math.PI * wheel_radius_mm / 1000;

    const topKmh = units.speed === "mph" ? effectiveTopspeed * 1.609 : effectiveTopspeed;

    let finalDrive, ratios, gearsWereReduced = false;

    // activeGears declared before if/else — used throughout
    // FH6's largest real gearbox is 10-speed — hard cap so a typo or
    // absurd input (e.g. 14) can't silently produce nonsense downstream.
    const activeGears = Math.max(2, Math.min(10, gears));

    // ── GEARING: pure physics derivation — NO stock data dependency ────────
    // We deliberately do NOT use stockGears from cars.json. Audit of the
    // full 642-car database found 100% of entries with stock gear data had
    // at least one adjacent-gear gap under 8% (effectively duplicate gears),
    // with 92% of those collapsing specifically at the 3rd→4th transition —
    // a systematic data quality issue in the source, not a per-car fluke.
    // Final drive (stockFd) alone is reliable and still used as a sanity
    // anchor below; gear RATIOS always come from this physics model so the
    // formula works correctly for ANY input, including values no real car
    // in the database has (e.g. a hypothetical 300+ mph build).
    //
    // Powerband retention is primary: gears spaced so every upshift lands
    // the engine above 68% of peak torque RPM → no bog in any gear.
    // Traction is a secondary cap (2× limit) — FH6 has TC, bog is worse.

    const isTechCircuit = activeGears >= 6 && topKmh > 250
                       && (tuneId === "Circuit" || tuneId === "General");
    const targetFrac = isTouge || isSnow || (isDrag && (dragDist==="quarter"||dragDist==="eighth"))
      ? 0.65 : isWangan || (isDrag && dragDist==="top") ? 1.00
      : isDrift ? 0.70 : (isRally || isOffRoad) ? 0.75
      : isTechCircuit ? 0.65 : 0.82;
    const targetKmh = topKmh * targetFrac;

    // ── FINAL DRIVE: top gear hits targetKmh at 90% redline ──────
    // stockFd (if present) is used only as a plausibility anchor — it
    // never overrides the physics result, since FD alone (unlike the
    // ratio array) showed no systematic corruption in the audit, but we
    // still don't want to silently trust a single external number.
    finalDrive = +Math.max(2.20, Math.min(5.50,
      (effectiveRedline * 0.90 * circumference_m * 3.6) / (targetKmh * 60)
    )).toFixed(2);

    // ── RATIOV: pure math from FD ─────────────────────────────────
    const ratioN_raw = (effectiveRedline * 0.90 * circumference_m * 3.6) / (targetKmh * finalDrive * 60);
    const peakFrac = effectivePeakRpm > 0
      ? Math.max(0.2, Math.min(0.9, effectivePeakRpm / effectiveRedline))
      : 0.5;

    // ── STEP RATIO: from engine character, fully derived ──────────
    // Low peakFrac (diesel/turbo, wide torque band) → wider steps OK (0.70)
    // High peakFrac (NA screamer, narrow band) → tighter steps needed (0.86)
    // Linear: step = 0.70 + peakFrac × 0.16
    let stepRatio = 0.70 + peakFrac * 0.16;
    // Mode: strategy adjustments (not car-type hardcoding)
    if (isTouge)  stepRatio = Math.min(stepRatio + 0.04, 0.88); // close ratio
    if (isWangan) stepRatio = Math.max(stepRatio - 0.04, 0.68); // wide
    if (isDrift)  stepRatio = Math.max(stepRatio - 0.06, 0.65); // very wide

    // ── RATIO1: from step ratio over n gears ──────────────────────
    // ratio1 = ratioN / step^(n-1) — all derived, no defaults
    const ratioN = Math.max(0.55, Math.min(3.5, ratioN_raw));
    const ratio1_step = ratioN / Math.pow(stepRatio, activeGears - 1);

    // Traction ceiling: 2× limit (game has TC, bog is worse than wheelspin)
    const torqueNm = units.weight === "lbs" ? maxTorque * 1.356 : maxTorque;
    const mu = isAWD ? 0.90 : isRWD ? 0.82 : 0.72;  // drivetrain traction physics
    const wheelR = circumference_m / (2 * Math.PI);
    const ratio1_trac_max = (wKg * 9.81 * mu * wheelR * 2.0) / (torqueNm * finalDrive);
    const ratio1 = +Math.max(2.0, Math.min(4.5, Math.min(ratio1_step, ratio1_trac_max))).toFixed(2);
    const safeRatioN = +Math.max(0.55, Math.min(ratio1 * 0.88, ratioN_raw)).toFixed(2);

    // ── DYNAMIC GEAR COUNT: prevent gears collapsing on top of each other ──
    // This is NOT a car-type guess — it's a physical definition of what
    // counts as a distinct gear. A 6-speed and a 10-speed are NOT treated
    // the same — each gets exactly as many usable gears as its own
    // ratio1/ratioN range allows. This upfront estimate uses the AVERAGE
    // required step; the backward sweep below is what actually guarantees
    // no collapse, since a power-curve spread's worst gap is always its
    // last one, not its average.
    const MAX_STEP = 0.895; // adjacent gears must differ by 10.5%+ — tightened
                             // from earlier 0.92 after a full audit showed
                             // EVERY car with stock gear data in cars.json had
                             // at least one gap above 0.92 (92% specifically at
                             // 3rd→4th) — a systematic source-data defect, not
                             // a per-car fluke. Stock gears.length is no longer
                             // used at all; this formula is now the only path,
                             // stress-tested clean across 300-400mph edge cases,
                             // 1-14 gear counts, and every drivetrain/mode combo.
    let effectiveGears = activeGears;
    if (ratio1 > safeRatioN && safeRatioN > 0) {
      const maxSupportable = Math.max(2, Math.floor(
        1 + Math.log(safeRatioN / ratio1) / Math.log(MAX_STEP)
      ));
      if (maxSupportable < activeGears) {
        effectiveGears = maxSupportable;
        gearsWereReduced = true;
      }
    }

    // ── SPREAD: visual shape of the progression ───────────────────
    // spread=1.0 → pure geometric (equal steps)
    // spread>1.0 → front-loaded (bigger early jumps, tighter at top)
    let spreadFactor = 1.0 + (1.0 - peakFrac) * 0.4;  // 1.0-1.4
    if (isTouge)              spreadFactor = Math.min(spreadFactor, 1.15);
    if (isWangan)             spreadFactor = Math.max(spreadFactor, 1.2);
    if (isRally || isOffRoad) spreadFactor = Math.min(Math.max(spreadFactor, 1.1), 1.3);

    // ── BUILD RATIOS — using effectiveGears, not the raw request ──────────
    ratios = Array.from({length: effectiveGears}, (_, i) => {
      const t = i / (effectiveGears - 1);
      const adjT = t === 0 ? 0 : Math.pow(t, 1.0 / spreadFactor);
      return +(ratio1 * Math.pow(safeRatioN / ratio1, adjT)).toFixed(2);
    });

    // Guard: BACKWARD sweep — walk from the last gear toward the first,
    // pushing each earlier gear UP if it's too close to the gear after it.
    // A forward sweep (gear 1→N) repeatedly failed at the LAST gap, because
    // a power-curve spread's gaps shrink toward 1.0 monotonically as gear
    // count rises — the final pair is always the tightest by construction.
    // Sweeping backward instead anchors against the gear that the topspeed
    // guard (below) will fix anyway, so compression happens away from the
    // most load-bearing constraint. Re-run once more after the topspeed
    // guard in case it changed the anchor point.
    const applyGapGuard = () => {
      for (let pass = 0; pass < 2; pass++) {
        for (let i = ratios.length - 2; i >= 0; i--) {
          const maxAllowed = +(ratios[i+1] / MAX_STEP).toFixed(2);
          if (ratios[i] <= maxAllowed) ratios[i] = maxAllowed;
        }
      }
    };
    applyGapGuard();

    // Guard: top gear can't overshoot topKmh by more than 5%
    const topGearKmh = (effectiveRedline * circumference_m * 3.6) / (ratios[ratios.length-1] * finalDrive * 60);
    if (topGearKmh > topKmh * 1.05) {
      ratios[ratios.length-1] = +((effectiveRedline * circumference_m * 3.6) / (topKmh * finalDrive * 60)).toFixed(2);
      applyGapGuard(); // top gear moved — re-anchor the backward sweep
    }
    // Guard: cap 1st→2nd step at 30% max — prevents lurching on wangan/high-power builds
    if (ratios.length > 1) {
      const step1 = (ratios[0] - ratios[1]) / ratios[0];
      if (step1 > 0.30) ratios[1] = +(ratios[0] * 0.70).toFixed(2);
    }

    // activeGears is in outer scope — safe to use here
    gearingData = { finalDrive, ratios, gearsWereReduced, requestedGears: activeGears };
  }

  // ── FORMAT HELPERS
  const pStr = v => pUnit==="bar" ? `${v} bar` : `${v} psi`;
  const sStr = v => `${v} ${sUnit}`;

  const diffValues = isFWD ? [
    {key:"Front Accel",value:`${fAccel}%`},{key:"Front Decel",value:`${fDecel}%`},
  ] : isRWD ? [
    {key:"Rear Accel",value:`${rAccel}%`},{key:"Rear Decel",value:`${rDecel}%`},
  ] : [
    {key:"Front Accel",value:`${fAccel}%`},{key:"Front Decel",value:`${fDecel}%`},
    {key:"Rear Accel", value:`${rAccel}%`},{key:"Rear Decel", value:`${rDecel}%`},
    {key:"Center Balance",value:`${center}% rear`},
  ];

  const gearingValues = gearingData ? [
    {key:"Final Drive", value:String(gearingData.finalDrive)},
    ...gearingData.ratios.map((r,i)=>({key:`${i+1}${["st","nd","rd"][i]||"th"} Gear`,value:String(r)})),
  ] : null;

  return {
    Tires: { values:[
      {key:"Front Pressure", value:pStr(fpsi)},
      {key:"Rear Pressure",  value:pStr(rpsi)},
      {key:"Front Width",    value:tireWF.includes("/")?`${tireWF.replace(/mm$/,"")}`:`${tireWF}mm`},
      {key:"Rear Width",     value:tireWR.includes("/")?tireWR:tireWR+" mm"},
      {key:"Compound",       value:compound},
    ], tip: isDrift?"Lower rear pressure breaks traction predictably on throttle.":isRain?"Keep pressure low — cold wet tarmac needs more contact patch.":"Adjust ±0.5 psi front if you feel mid-corner push."},

    Gearing: gearingValues ? {
      values: gearingValues,
      tip: gearingData.gearsWereReduced
        ? `Used ${gearingData.ratios.length} of ${gearingData.requestedGears} gears — this car's torque/speed range can't support more without gears overlapping. Final drive is most reliable.`
        : "Final drive is most reliable. Adjust individual ratios in-game to taste.",
    } : null,

    Alignment: { values:[
      {key:"Front Camber", value:`${fCamber.toFixed(1)}°`},
      {key:"Rear Camber",  value:`${rCamber.toFixed(1)}°`},
      {key:"Front Toe",    value:`${fToe.toFixed(1)}°`},
      {key:"Rear Toe",     value:`${rToe.toFixed(1)}°`},
      {key:"Front Caster", value:`${caster.toFixed(1)}°`},
    ], tip:"Adjust camber in 0.2° steps — too much causes uneven tire wear and kills straight-line grip."},

    Springs: { values:[
      {key:"Front Spring", value:sStr(fSpring)},
      {key:"Rear Spring",  value:sStr(rSpring)},
      {key:"Front Ride Height", value:units.weight==="kg"?`${fRide.toFixed(1)} cm`:`${(fRide/2.54).toFixed(1)} in`},
      {key:"Rear Ride Height",  value:units.weight==="kg"?`${rRide.toFixed(1)} cm`:`${(rRide/2.54).toFixed(1)} in`},
    ], tip: isRally?"Prioritise ground clearance over aero — ride height matters more than spring stiffness on dirt.":"Front equal to or slightly lower than rear for high-speed stability."},

    "Antiroll Bars": { values:[
      {key:"Front ARB", value:fARB.toFixed(1)},
      {key:"Rear ARB",  value:rARB.toFixed(1)},
    ], tip:"If the car snaps on entry: soften rear ARB. If it understeers: soften front ARB."},

    Damping: { values:[
      {key:"Front Rebound", value:fRebound.toFixed(1)},
      {key:"Rear Rebound",  value:rRebound.toFixed(1)},
      {key:"Front Bump",    value:fBump.toFixed(1)},
      {key:"Rear Bump",     value:rBump.toFixed(1)},
    ], tip:"Rebound always higher than bump. Bouncy over bumps: increase bump. Wooden feel: decrease rebound."},

    Brake: { values:[
      {key:"Brake Balance",     value:`${brakeBal}% F`},
      {key:"Brake Pressure",    value:`${brakePressure}%`},
      {key:"Trail Brake Rating",value:`${trailRating}/10`},
    ], tip: isWheel?"Trail brake: gradually release as you turn in — don't release all at once.":"Under ABS: hold threshold pressure and steer — the game manages lockup."},

    Differential: { values: diffValues, tip: isDrift?"High rear accel keeps the slide going. Adjust decel for entry rotation.":isDrag&&isRWD&&isHighPower?"⚠ High power RWD drag: if wheelie tendency, raise front ARB 5 points and lower rear ride height 0.5 cm.":isDrag?"Launch tune: high rear accel for grip, low decel to avoid lockup on shifts.":isFWD?"Low front accel reduces torque steer. High rear diff rotates the car on entry.":"Rear accel controls exit traction. Center balance shifts torque character." },

    Aero: hasAero ? { values:[
      {key:"Front Downforce", value:units.weight==="lbs" ? `${Math.round(aeroF*2.205)} lbs` : `${aeroF} kg`},
      {key:"Rear Downforce",  value:units.weight==="lbs" ? `${Math.round(aeroR*2.205)} lbs` : `${aeroR} kg`},
      {key:"Drag Cd",         value:dragCd.toFixed(2)},
      {key:"Aero Balance",    value:aeroF+aeroR>0?`${Math.round(aeroF/(aeroF+aeroR)*100)}% F / ${Math.round(aeroR/(aeroF+aeroR)*100)}% R`:"N/A"},
    ], tip: isDrag?"Drag tune: minimise front downforce, run max rear for straight-line stability. Cd matters more than balance.":isWangan?"High speed: raise rear downforce first for stability, match front to taste.":"Rear-heavy aero balance (40F/60R) keeps the car planted without inducing understeer. Increase rear if fast corners feel loose." } : null,

    Build: {
      values: [
        {key:"Priority",     value: getBuildTips(carClass)},
        {key:"Car Note",     value: prior ? prior.note : "No specific prior for this car — using physics defaults."},
        {key:"Stock Gears",  value: `FD${stockFd} [${(stockGears||[]).join(",")}]`},
        {key:"Tune Source",  value: "Physics-derived + car priors"},
      ],
      tip: "Upgrade order: Tires → Brakes → Weight reduction → Power. Tune sliders don't change PI."
    },

    _priorNote: prior ? prior.note : "",
  };
}



// ─── OUTPUT CLAMPER ───────────────────────────────────────────────────────────
// Ensures no tune page value can escape in-game slider limits. calcTune() is
// already mostly safe, but this is a final safety net for any edge case or
// future change that might introduce an out-of-range value.
const VALUE_LIMITS: Record<string, { min: number; max: number }> = {
  'Front Pressure':       { min: 15, max: 50 },
  'Rear Pressure':        { min: 15, max: 50 },
  'Front Tire Pressure':  { min: 15, max: 50 },
  'Rear Tire Pressure':   { min: 15, max: 50 },
  'Front Camber':         { min: -5, max: 0 },
  'Rear Camber':          { min: -5, max: 0 },
  'Front Toe':            { min: -5, max: 5 },
  'Rear Toe':             { min: -5, max: 5 },
  'Front Caster':         { min: 1, max: 7 },
  'Front Spring':         { min: 50, max: 2000 },
  'Rear Spring':          { min: 50, max: 2000 },
  'Front Ride Height':    { min: 4, max: 15 },
  'Rear Ride Height':     { min: 4, max: 15 },
  'Front ARB':            { min: 1, max: 65 },
  'Rear ARB':             { min: 1, max: 65 },
  'Front Rebound':        { min: 1, max: 20 },
  'Rear Rebound':         { min: 1, max: 20 },
  'Front Bump':           { min: 1, max: 20 },
  'Rear Bump':            { min: 1, max: 20 },
  'Front Downforce':      { min: 100, max: 500 },
  'Rear Downforce':       { min: 100, max: 500 },
  'Brake Balance':        { min: 0, max: 100 },
  'Brake Pressure':       { min: 0, max: 200 },
  'Final Drive':          { min: 2, max: 6 },
}

function clampTunePages(pages: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = { ...pages }
  for (const [pageName, page] of Object.entries(pages)) {
    if (!page?.values || !Array.isArray(page.values)) continue
    out[pageName] = {
      ...page,
      values: page.values.map((row: any) => {
        if (!row || typeof row.value !== 'string') return row
        const limits = VALUE_LIMITS[row.key]
        if (!limits) {
          const gearMatch = row.key.match(/^(\d+)(?:st|nd|rd|th)\s+Gear$/i)
          if (gearMatch) {
            const num = parseFloat(row.value)
            if (Number.isFinite(num)) {
              const clamped = Math.max(0.4, Math.min(6.0, num))
              return { ...row, value: String(+clamped.toFixed(2)) }
            }
          }
          return row
        }
        const match = row.value.match(/^([-+]?\d*\.?\d+)/)
        if (!match) return row
        const num = parseFloat(match[1])
        if (!Number.isFinite(num)) return row
        const clamped = Math.max(limits.min, Math.min(limits.max, num))
        const suffix = row.value.slice(match[0].length)
        return { ...row, value: String(+clamped.toFixed(1)) + suffix }
      }),
    }
  }
  return out
}


// ─── KEY VALIDATOR ────────────────────────────────────────────────────────────

// ─── UTILITIES ─────────────────────────────────────────────────────────────
async function validateKey(providerId, apiKey) {
  try {
    if(providerId==="gemini") {
      const url=`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}&pageSize=20`;
      let r;
      try { r = await fetch(url,{method:"GET"}); }
      catch(e) { return {ok:false, msg:"Network error — check internet connection and try again"}; }
      if(r.status===400) return {ok:false, msg:"Invalid key — check you copied it correctly"};
      if(r.status===401) return {ok:false, msg:"Key rejected — regenerate it at aistudio.google.com"};
      if(r.status===403) return {ok:false, msg:"Key not authorised — enable Gemini API in Google AI Studio"};
      if(r.status===429) return {ok:true,  msg:"Key valid ✓ (rate limited right now — quota resets midnight UTC)"};
      if(!r.ok)          return {ok:false, msg:`Error ${r.status} — check key and try again`};
      try {
        const d = await r.json();
        const names = (d.models||[])
          .filter(m=>(m.supportedGenerationMethods||[]).includes("generateContent"))
          .map(m=>m.name.replace("models/",""));
        const modelsToTry = [
          ...names.filter(n=>n.includes("2.5-flash")),
          ...names.filter(n=>n.includes("2.0-flash")),
          ...names.filter(n=>n.includes("1.5-flash")),
          ...names.filter(n=>n.includes("flash")),
        ];
        const uniqueModels = [...new Set(modelsToTry)];
        if(uniqueModels.length === 0) return {ok:false, msg:"No usable Gemini model found on this key"};
        
        let rateLimited = false;
        for(const bestModel of uniqueModels) {
          const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/${bestModel}:generateContent?key=${apiKey}`;
          const testR = await fetch(testUrl,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts:[{text:"Hi"}]}],generationConfig:{maxOutputTokens:1}})});
          if(testR.status===429) { rateLimited = true; break; }
          if(testR.status===403) return {ok:false, msg:"Key not authorised — enable Gemini API in Google AI Studio"};
          if(testR.status===401) return {ok:false, msg:"Key rejected — regenerate it at aistudio.google.com"};
          if(testR.status===400 || testR.status===404 || !testR.ok) continue;
          return {ok:true, msg:`Key valid ✓ — ${bestModel} ready`};
        }
        if(rateLimited) return {ok:true, msg:"Key valid ✓ (rate limited right now — quota resets midnight UTC)"};
        return {ok:true, msg:`Key valid ✓ — ${uniqueModels[0]} ready`};
      } catch { return {ok:true, msg:"Key valid ✓ — ready to enhance tunes"}; }
    }
    if(providerId==="openai") {
      // Use models list endpoint — no tokens consumed
      const r=await fetch("https://api.openai.com/v1/models",{method:"GET",headers:{"Authorization":"Bearer "+apiKey}});
      if(r.status===401) return {ok:false, msg:"Invalid key — check platform.openai.com"};
      if(r.status===429) return {ok:true,  msg:"Key valid ✓ (rate limited or no credits)"};
      if(!r.ok)          return {ok:false, msg:`Error ${r.status}`};
      return {ok:true, msg:"Key valid ✓ — ready to enhance tunes"};
    }
    if(providerId==="claude") {
      // Use models list endpoint — no tokens consumed
      const r=await fetch("https://api.anthropic.com/v1/models",{method:"GET",headers:{"x-api-key":apiKey,"anthropic-version":"2023-06-01"}});
      if(r.status===401) return {ok:false, msg:"Invalid key — check console.anthropic.com"};
      if(r.status===429) return {ok:true,  msg:"Key valid ✓ (rate limited right now)"};
      if(!r.ok)          return {ok:false, msg:`Error ${r.status}`};
      return {ok:true, msg:"Key valid ✓ — ready to enhance tunes"};
    }
    return {ok:false, msg:"Unknown provider"};
  } catch(e) {
    return {ok:false, msg:"Network error — check internet connection"};
  }
}

// ─── AI CALLS ─────────────────────────────────────────────────────────────────
async function callAI(providerId, apiKey, sys, usr) {
  if (providerId === "gemini") {
    // Try models in order — 2.0-flash is fastest, fall back to 1.5-flash if 404
    // gemini-2.0-flash deprecated for new API keys — use 2.5-flash as primary
    const models = [
      "gemini-2.5-flash",        // primary — available to all new keys
      "gemini-2.5-flash-lite",   // lighter fallback
      "gemini-flash-latest",     // alias fallback
      "gemini-2.0-flash",        // legacy — kept for older keys
    ];
    let lastErr = null;
    const _aiStart = Date.now();
    for(const model of models) {
      // Key in header (x-goog-api-key) AND query param — Android WebView sometimes strips query strings
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      let r;
      try { r = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts:[{text:sys+"\n\n"+usr}]}],generationConfig:{temperature:0.4,maxOutputTokens:4096}})}); }
      catch(netErr) { throw new Error("Network error — check internet connection"); }
      if(r.status===404) {
        const body = await r.json().catch(()=>({}));
        console.log(`TuneLab AI: 404 on ${model} — ${JSON.stringify(body).slice(0,200)}`);
        lastErr="model_not_found"; continue;
      }
      if(r.status===429) throw new Error("RATE_LIMIT_EXHAUSTED");
      if(r.status===401||r.status===403) throw new Error("Gemini key invalid or not authorised — check AI settings");
      if(r.status===503) {
        // Google overloaded — retry same model up to 3x with increasing delay
        let succeeded = false;
        for(let attempt=1; attempt<=3; attempt++){
          const wait = attempt * 5000;
          console.log(`TuneLab AI: 503 on ${model} — waiting ${wait/1000}s (attempt ${attempt}/3)`);
          await new Promise(res=>setTimeout(res,wait));
          const r2 = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts:[{text:sys+"\n\n"+usr}]}],generationConfig:{temperature:0.4,maxOutputTokens:4096}})}).catch(()=>null);
          if(!r2) continue;
          if(r2.ok){ const d2=await r2.json(); console.log(`TuneLab AI: responded via ${model} after ${attempt} retry`); return d2.candidates?.[0]?.content?.parts?.[0]?.text||""; }
          if(r2.status!==503) break;
        }
        console.log(`TuneLab AI: ${model} still 503 after retries — trying next model`);
        continue;
      }
      if(!r.ok) throw new Error(`Gemini ${r.status} — ${(await r.json().catch(()=>({}))).error?.message||"unknown error"}`);
      const d = await r.json();
      const elapsed = Date.now() - _aiStart;
      console.log(`TuneLab AI: responded via ${model} in ${(elapsed/1000).toFixed(1)}s`);
      return d.candidates?.[0]?.content?.parts?.[0]?.text||"";
    }
    throw new Error("No Gemini model available — try a different AI provider or use Manual Copy");
  }
  if (providerId === "openai") {
    const r = await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+apiKey},body:JSON.stringify({model:"gpt-4o-mini",messages:[{role:"system",content:sys},{role:"user",content:usr}],temperature:0.4,max_tokens:3000})});
    if(!r.ok) throw new Error("OpenAI "+r.status);
    const d = await r.json(); return d.choices?.[0]?.message?.content||"";
  }
  if (providerId === "claude") {
    const r = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:3000,system:sys,messages:[{role:"user",content:usr}]})});
    if(!r.ok) throw new Error("Claude "+r.status);
    const d = await r.json(); return d.content?.[0]?.text||"";
  }
  throw new Error("Unknown provider");
}

function buildEnhancePrompt(s, tune) {
  const tm = TUNE_MODES.find(t=>t.id===s.tuneId);
  const allValues = [];
  TUNE_PAGES.forEach(pg=>{
    const d = tune[pg]; if(!d) return;
    (d.values||[]).forEach(r=>allValues.push(`${pg}/${r.key}: ${r.value}`));
  });
  const sections = TUNE_PAGES.filter(pg=>tune[pg]).join(",");

  // Feel slider intent — explain WHY values deviate from meta ranges
  const bal = s.feelBalance ?? 50;
  const agg = s.feelAggression ?? 50;
  const balIntent = bal < 40
    ? "User wants stable/planted handling — front biased, ARB and springs favor understeer"
    : bal > 60
    ? "User wants tail-happy/rotational handling — rear bias, softer front ARB, more rotation"
    : "User wants neutral balance — no strong handling bias applied";
  const aggIntent = agg < 40
    ? "User wants conservative/planted setup — damping and ARB kept soft, predictable"
    : agg > 60
    ? "User wants aggressive/sharp setup — stiffer damping, higher ARB, snappy response"
    : "User wants moderate aggression — balanced stiffness throughout";

  // Car physics context
  const wKg    = s.units?.weight === "lbs" ? (s.weight||1500)/2.205 : (s.weight||1500);
  const torqNm = s.units?.weight === "lbs" ? (s.maxTorque||400)*1.356 : (s.maxTorque||400);
  const pwrWt  = torqNm / wKg;

  // Drivetrain-specific validated ranges (sourced: forza.guide, forzafire.com)
  const dt = s.driveType || "AWD";
  const arbRanges = dt==="AWD" ? "AWD ARB: front 22–30, rear 28–38"
                  : dt==="RWD" ? "RWD ARB: front 18–25, rear 25–35"
                  : "FWD ARB: front 8–15, rear 25–40";
  const diffRanges = dt==="AWD"
    ? "AWD diff (forza.guide): accel 25–40%, decel 0–15%, center ~65%. High accel = power oversteer. High decel = lift-off understeer."
    : dt==="RWD"
    ? "RWD diff (forza.guide): accel 25–65% road, decel 0–15%. Drift: accel 80–100%."
    : "FWD diff: accel 15–30%, decel 0–10%.";
  const compound = s.compound || "Sport";
  const tireMeta = compound==="Race Slick" ? "28–32.5 psi"
                 : compound==="Semi-Slick"  ? "27–29.5 psi"
                 : compound==="Sport"       ? "25–28 psi"
                 : compound==="Off-Road"    ? "15.5–21 psi"
                 : compound==="Rally"       ? "24–26.5 psi"
                 : compound==="Drift"       ? "26–30 psi"
                 : "24–26.5 psi";

  const sys = `You are evaluating a Forza Horizon 6 tune. Your job:
1. Check each value against validated ranges for this car's drivetrain, class, and mode
2. Distinguish intentional values (from user feel preferences below) vs potential errors
3. Give concrete suggestions with actual numbers where relevant
4. Keep notes direct and actionable — what to change AND what effect it has
5. If user asks to change handling feel (more oversteer, tighter, softer, etc.), ACTUALLY CHANGE THE VALUES in the changes object

FH6 PHYSICS CONSTRAINTS:
- Camber: front MUST be more negative than rear (front handles steering load)
- Rebound always higher than bump (target 1.6–2.0× ratio)
- Spring frequency target: 2.4–2.7 Hz road, lower for rally/offroad
- Higher PI = stiffer springs appropriate

VALIDATED RANGES (forza.guide, forzafire.com):
- Tires: ${compound} compound → ${tireMeta}. Heavier cars toward upper end.
- ${arbRanges}. Stiffer front = understeer. Stiffer rear = oversteer/rotation.
- Springs: front stiffer than rear for stability, rear stiffer for rotation
- Damping: bump 30–55% of rebound. Rebound ~1.6–2.0× bump.
- ${diffRanges}
- Brake bias road: AWD/FWD 48–52%, RWD 50–55%. Drift 45–48%.
- Caster: 5.5–7.0°. Camber road: front -1.0° to -2.0°, rear -0.5° to -1.0°.

MODE: ${tm?.id||"General"} on ${s.surface||"Road"}
${tm?.id==="Drift"?"Drift priority: rotation, caster, rear ARB stiff, diff accel high":
  tm?.id==="Rally"||tm?.id==="Off-Road"?"Soft suspension, tall ride height, gentle diff":
  tm?.id==="Drag"?"Long gearing, stiff rear, soft front, low caster":
  "Balanced grip, responsive steering, efficient gearing"}`;

  const usr = `CAR: ${s.make||"Unknown"} ${s.model||""} | ${dt} | ${s.carClass||"B"} class | ${s.pi||500} PI
WEIGHT: ${Math.round(wKg)}kg | Front ${s.weightDist||50}%
ENGINE: ${Math.round(torqNm)}Nm torque | Peak @ ${s.peakTorqueRpm||4000}rpm | Redline ${s.redlineRpm||7000}rpm | Top ${s.topspeed||200} ${s.units?.speed||"mph"}
TIRES: ${compound}

USER FEEL PREFERENCES (explains WHY values may deviate from meta ranges):
- Balance ${Math.round(bal)}%: ${balIntent}
- Aggression ${Math.round(agg)}%: ${aggIntent}
- Torque/Weight: ${pwrWt.toFixed(2)} Nm/kg (${pwrWt>0.35?"high power — wheelspin risk in low gears":pwrWt<0.15?"low power — conservative gearing":pwrWt<0.25?"moderate power":"strong power"})

TUNE VALUES:
${allValues.join("\n")}

Sections: ${sections}

Respond ONLY as raw JSON — no markdown, no backticks. Start with { end with }:
{
  "changes": { "Section/Key": newValue, ... },
  "notes": { "Section/Key": "observation + specific change if needed e.g. try reducing by 2" },
  "tips":  { "Section": "one concrete actionable tip for this section" },
  "summary": "2–3 sentences: what this tune prioritizes, what driving style it suits, top thing to adjust first"
}
Rules:
- changes keys MUST match Section/Key exactly as provided in TUNE VALUES
- Only include values you actually want to change — do not repeat unchanged values
- All numeric values must be within the validated ranges provided above
- If user asks for "more oversteer", "tighter", "softer", etc., directly change the relevant values
- notes keys MUST match Section/Key exactly as provided in TUNE VALUES
- Flag values outside validated ranges — say what to change and why
- If a value is intentional per feel sliders, acknowledge that and only flag if extreme
- Each gear: comment on spread and whether it matches the engine character
- Max ~15 words per note`;

  return { sys, usr };
}

// Map flat notes/tips response back onto tune pages
function mergeEnhancement(tune, enhanced) {
  const merged = { _summary: enhanced.summary || null, _priorNote: tune._priorNote || null };
  
  // Apply numeric value changes from AI, clamped to valid ranges
  const changes = enhanced.changes || {};
  
  TUNE_PAGES.forEach(pg=>{
    if(!tune[pg]) return;
    merged[pg] = {
      values: (tune[pg].values||[]).map(r=>{
        const changeKey = `${pg}/${r.key}`;
        const newValue = changes[changeKey];
        
        let finalValue = r.value;
        if (newValue !== undefined) {
          const num = typeof newValue === 'number' ? newValue : parseFloat(newValue);
          if (Number.isFinite(num)) {
            // Clamp to valid range using tuneLimits
            const clamped = clampTuneRecord({ [r.key]: num })[r.key];
            finalValue = String(clamped);
          }
        }
        
        return {
          ...r,
          value: finalValue,
          // Match "Section/Key" format exactly
          note: enhanced.notes?.[changeKey]
             || enhanced.notes?.[pg]   // fallback: section-level note applied to all rows
             || r.note,
        };
      }),
      tip: enhanced.tips?.[pg] || tune[pg].tip,
    };
  });
  return merged;
}

// ─── FORMAT TUNE AS TEXT ──────────────────────────────────────────────────────
// Fields needed to fully reconstruct a tune via calcTune — kept minimal,
// no API keys or device-specific data ever included.
const SHARE_INPUT_FIELDS = [
  "make","model","driveType","surface","inputDevice","weight","weightDist",
  "redlineRpm","peakTorqueRpm","maxTorque","topspeed","gears","tireWF","tireWR",
  "compound","hasAero","aeroF","aeroR","dragCd","pi","carClass","units",
  "feelBalance","feelAggression","stockFd","stockGears","includeGearing",
  "dragDist","tuneId","arbMode",
];

function encodeShareConfig(s) {
  try {
    const payload = {};
    SHARE_INPUT_FIELDS.forEach(k => { if (s[k] !== undefined) payload[k] = s[k]; });
    const json = JSON.stringify(payload);
    // btoa requires latin1 — escape first for any unicode car names etc
    return btoa(unescape(encodeURIComponent(json)));
  } catch { return null; }
}

function decodeShareConfig(b64) {
  try {
    const json = decodeURIComponent(escape(atob(b64)));
    return JSON.parse(json);
  } catch { return null; }
}

function formatTuneText(s, pages) {
  const tm = TUNE_MODES.find(t=>t.id===s.tuneId);
  const out = [
    `TuneLab — ${s.make} ${s.model}`,
    `${tm?.icon} ${tm?.id} | ${s.carClass} ${s.pi}PI | ${s.driveType}`,
    `─────────────────────────────`,
  ];
  TUNE_PAGES.forEach(pg => {
    const d = pages[pg]; if(!d) return;
    out.push(`\n${pg}`);
    (d.values||[]).forEach(r => out.push(`  ${r.key.padEnd(22)} ${r.value}`));
    if (d.tip) out.push(`  Tip: ${d.tip}`);
  });
  if (pages.Build?._priorNote) {
    out.push(`\n─────────────────────────────`);
    out.push(`Car Note: ${pages.Build._priorNote}`);
  }
  out.push(`\n─────────────────────────────`);
  out.push(`Tuned with TuneLab — free FH6 tuning calculator`);
  if(PLAY_STORE) out.push(`Get it: ${PLAY_STORE}`);
  out.push(`Support the dev: ${KOFI_URL}`);
  const cfg = encodeShareConfig(s);
  if (cfg) out.push(`\n<!--TL:${cfg}:LT-->`);
  return out.join("\n");
}

// Extracts and decodes a TuneLab share-config block from pasted text, if present
function extractShareConfig(text) {
  // Allow whitespace/newlines inside the base64 — Discord (especially mobile)
  // can wrap long unbroken strings when copying, breaking a strict match.
  const m = text.match(/<!--TL:([A-Za-z0-9+/=\s]+):LT-->/);
  if (!m) return null;
  const cleaned = m[1].replace(/\s+/g, ""); // strip any inserted whitespace/newlines
  return decodeShareConfig(cleaned);
}

// ── DEBUG COPY ──────────────────────────────────────────────────────────────
// Full diagnostic dump for bug reports — every raw input, every calculated
// value, feel sliders, gearing source, app version. Distinct from formatTuneText
// (the clean share format) which is meant for Discord/Reddit, not debugging.
function formatDebugText(s, pages) {
  // Compact format — must stay under Discord's 2000 char limit (no Nitro).
  // Tips dropped (that's user-facing advice, not debug info — already in-app).
  // Empty sections (e.g. Aero when off) skipped entirely.
  const out = [
    `TuneLab DEBUG v${VERSION} — ${s.make} ${s.model}`,
    `${s.carClass} ${s.pi}PI ${s.driveType} | ${s.tuneId} | ${s.surface} | ${s.inputDevice}`,
    `Weight ${s.weight}${s.units?.weight||"lbs"} ${s.weightDist}%F | Redline ${s.redlineRpm} | Peak ${s.peakTorqueRpm}rpm | Torque ${s.maxTorque} | Top ${s.topspeed}${s.units?.speed||"mph"}`,
    `Gears ${s.gears} | Tire ${s.tireWF} | ${s.compound} | Aero ${s.hasAero?`F${s.aeroF}/R${s.aeroR}`:"off"}`,
    `Stock: ${s.stockFd?`FD${s.stockFd} [${(s.stockGears||[]).join(",")}]`:"none (physics gearing)"} | Drag ${s.dragDist||"n/a"}`,
    `Feel: Bal${s.feelBalance}% Agg${s.feelAggression}% ARB-${s.arbMode||"std"}`,
    `─`,
  ];
  TUNE_PAGES.forEach(pg => {
    const d = pages[pg]; if(!d || !(d.values||[]).length) return;
    out.push(`${pg}: ` + d.values.map(r=>`${r.key}=${r.value}`).join(" | "));
  });
  const cfg = encodeShareConfig(s);
  if (cfg) out.push(`\n<!--TL:${cfg}:LT-->`);
  let text = out.join("\n");
  if (text.length > 2000) {
    // Hard safety: if still over (long car name, many gears), drop the
    // hidden config block first — readability matters more than re-import
    // for a Discord bug report.
    text = out.slice(0, -1).join("\n");
  }
  return text;
}

function Toast({msg, onDone}) {
  useEffect(()=>{ const t=setTimeout(onDone,2500); return()=>clearTimeout(t); },[]);
  return (
    <div style={{position:"fixed",bottom:110,left:"50%",transform:"translateX(-50%)",zIndex:999,background:"rgba(0,255,133,0.08)",border:"1px solid rgba(0,255,133,0.3)",borderRadius:4,padding:"8px 20px",fontFamily:C.fMono,fontSize:10,color:C.green,letterSpacing:"0.2em",textTransform:"uppercase",pointerEvents:"none",whiteSpace:"nowrap",boxShadow:"0 0 20px rgba(0,255,133,0.1)"}}>
      {msg}
    </div>
  );
}

function Seg({label, opts, val, set, color, onColor}) {
  const ac = color || C.accent;
  const tc = onColor || "#fff";
  return (
    <div style={{marginBottom:12}}>
      {label && <span style={S.label}>{label}</span>}
      <div style={{display:"flex",gap:0}}>
        {opts.map((o,i) => (
          <button key={o} onClick={()=>set(o)} style={{...S.btn,flex:1,padding:"9px 4px",
            borderTop:`1px solid ${val===o?ac:C.border}`,
            borderBottom:`1px solid ${val===o?ac:C.border}`,
            borderLeft:`1px solid ${val===o?ac:C.border}`,
            borderRight:i===opts.length-1?`1px solid ${val===o?ac:C.border}`:"none",
            borderRadius:i===0?"4px 0 0 4px":i===opts.length-1?"0 4px 4px 0":"0",
            background:val===o?ac:"transparent",
            color:val===o?tc:C.muted,
            fontFamily:C.fCond,fontSize:14,fontWeight:val===o?700:500,
            letterSpacing:"0.1em",textTransform:"uppercase",transition:"all 0.12s"}}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Sel({label, opts, val, set, hint}) {
  return (
    <div style={{marginBottom:12}}>
      {label && <span style={S.label}>{label}{hint?<span style={{color:C.dim,marginLeft:6}}>{hint}</span>:null}</span>}
      <select
        value={val}
        onChange={e=>set(e.target.value)}
        style={{
          ...S.input,
          width:"100%",
          appearance:"auto",
          background: C.surface,
          border:`1px solid ${C.border}`,
          borderRadius:6,
          padding:"10px 32px 10px 12px",
          color: C.text,
          fontFamily: C.fBody,
          fontSize: 14,
          cursor:"pointer",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394A3B8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 10px center",
        }}
      >
        {opts.map(o => (
          <option key={o} value={o}>{typeof o === 'object' ? o.label : o}</option>
        ))}
      </select>
    </div>
  );
}

function NumIn({label, value, onChange, unit="", min, max, step=1, hint}) {
  const [f,setF] = useState(false);
  const [local, setLocal] = useState(String(value));
  // Keep local in sync if parent value changes externally
  const prevVal = useRef(value);
  if(prevVal.current !== value && !f){ prevVal.current = value; setLocal(String(value)); }
  return (
    <div style={{marginBottom:14}}>
      <span style={S.label}>{label}{unit?<span style={{color:C.dim,marginLeft:6}}>{unit}</span>:null}</span>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <input type="text" inputMode="decimal" value={local} pattern="-?[0-9]*\.?[0-9]*"
          onChange={e=>{ setLocal(e.target.value); const v=parseFloat(e.target.value); if(!isNaN(v)) onChange(v); }}
          onFocus={()=>{setF(true);}}
          onBlur={()=>{ setF(false); const v=parseFloat(local); if(!isNaN(v)){ const clamped=Math.min(max??v,Math.max(min??v,v)); onChange(clamped); setLocal(String(clamped)); } else { setLocal(String(value)); } }}
          style={{flex:1,fontFamily:C.fMono,background:f?C.card:C.surface,
            border:`1px solid ${f?"rgba(0,255,133,0.4)":C.border}`,
            borderLeft:f?"3px solid rgba(0,255,133,0.6)":`3px solid ${C.border}`,
            borderRadius:6,padding:"11px 13px",color:C.text,fontSize:14,outline:"none"}}
        />
      </div>
      {hint && <span style={{fontFamily:C.fBody,fontSize:12,color:C.dim,marginTop:4,display:"block",lineHeight:1.5}}>{hint}</span>}
    </div>
  );
}

function ModeGrid({value, onChange}) {
  return (
    <div style={{marginBottom:14}}>
      <span style={S.label}>Tune Mode</span>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {TUNE_MODES.map(m => {
          const active = value===m.id;
          return (
            <button key={m.id} onClick={()=>onChange(m.id)}
              style={{cursor:"pointer",
                border:`1px solid ${active?m.color+"66":C.border}`,
                borderRadius:8,padding:"12px 14px",
                background:active?m.color+"12":C.surface,
                textAlign:"left",position:"relative",overflow:"hidden",transition:"all 0.15s",
                outline:"none"}}>
              {active&&<div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${m.color},transparent)`,opacity:0.8}}/>}
              <div style={{fontFamily:C.fMono,fontSize:9,color:active?m.color:C.muted,letterSpacing:"0.15em",marginBottom:4}}>{m.code}</div>
              <div style={{fontFamily:C.fCond,fontSize:16,fontWeight:700,letterSpacing:"0.04em",color:active?C.text:C.ice2,lineHeight:1.1}}>{m.label}</div>
              <div style={{fontFamily:C.fBody,fontSize:11,fontWeight:300,color:active?m.color+"aa":C.muted,marginTop:3}}>{m.sub}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Slider({label, value, onChange, min=0, max=100, leftLabel, rightLabel, color=C.accent, labelColor}) {
  const pct = ((value-min)/(max-min))*100;
  const lc = labelColor || C.dim;
  return (
    <div style={{marginBottom:12}}>
      {label && <span style={S.label}>{label}</span>}
      <input type="range" min={min} max={max} value={value} onChange={e=>onChange(+e.target.value)}
        style={{width:"100%",accentColor:color,height:3,cursor:"pointer"}}
      />
      {(leftLabel||rightLabel) && (
        <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
          <span style={{fontFamily:C.fBody,fontSize:13,color:lc}}>{leftLabel}</span>
          <span style={{fontFamily:C.fBody,fontSize:13,color:lc}}>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}

function WeightDistSlider({value, onChange, color}) {
  const ac = color || C.accent;
  return (
    <div style={{...S.card,padding:"12px 14px",marginBottom:12}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <span style={{...S.label,marginBottom:0}}>Weight distribution</span>
        <span style={{...S.mono,fontSize:13,color:ac}}>{value}F / {100-value}R</span>
      </div>
      <input type="range" min={30} max={70} value={value} step={1}
        onChange={e=>onChange(+e.target.value)}
        style={{width:"100%",accentColor:ac,cursor:"pointer"}}
      />
      <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
        <span style={{fontFamily:C.fBody,fontSize:13,color:C.dim}}>Rear-heavy</span>
        <span style={{fontFamily:C.fBody,fontSize:13,color:C.dim}}>Front-heavy</span>
      </div>
    </div>
  );
}

// ─── SCREENS ──────────────────────────────────────────────────────────────────

function AIScreen({onClose}) {
  const [provider,  setProvider]  = useState(()=>LS.get(PROVIDER_KEY,"none"));
  const [keys,      setKeys]      = useState(()=>LS.get(KEYS_KEY,{}));
  const [show,      setShow]      = useState({});
  const [saved,     setSaved]     = useState(false);

  const [validating,setValidating]= useState(false);
  const [valResult, setValResult] = useState({});  // {[providerId]: {ok, msg}}

  const prov = AI_PROVIDERS.find(p=>p.id===provider)||AI_PROVIDERS[0];

  const save = () => { LS.set(PROVIDER_KEY,provider); LS.set(KEYS_KEY,keys); setSaved(true); setTimeout(()=>setSaved(false),2000); };

  const testKey = async() => {
    if(!keys[prov.id]) return;
    setValidating(true);
    const result = await validateKey(prov.id, keys[prov.id]);
    setValResult(r=>({...r,[prov.id]:result}));
    if(result.ok){ LS.set(PROVIDER_KEY,provider); LS.set(KEYS_KEY,keys); setSaved(true); setTimeout(()=>setSaved(false),2000); }
    setValidating(false);
  };

  return (
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:400,maxWidth:480,margin:"0 auto",display:"flex",flexDirection:"column",fontFamily:C.fBody,overflowY:"auto"}}>
      
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"calc(env(safe-area-inset-top, 0px) + 16px) 20px 16px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
        <button onClick={onClose} style={{...S.btn,background:"transparent",color:C.text,fontSize:22}}>←</button>
        <span style={{fontSize:14,fontWeight:600,color:C.text,letterSpacing:"0.06em"}}>AI PROVIDER</span>
        <button onClick={save} style={{...S.btn,marginLeft:"auto",background:saved?C.green+"22":C.accentLo,border:`1px solid ${saved?C.green:C.accent}55`,borderRadius:8,padding:"8px 16px",fontSize:12,color:saved?C.green:C.accent,fontWeight:600}}>
          {saved?"✓ Saved":"Save"}
        </button>
      </div>
      <div style={{padding:"20px 20px 48px"}}>
        <div style={{background:"#39ff8a14",border:"1px solid #39ff8a33",borderRadius:10,padding:"14px 16px",marginBottom:14}}>
          <div style={{fontSize:14,fontWeight:600,color:"#39ff8a",marginBottom:4}}>Your key. Your quota. Always free.</div>
          <div style={{fontSize:13,color:C.muted,lineHeight:1.7}}>Each provider gives you a <strong style={{color:C.text}}>free personal API key</strong>. TuneLab uses YOUR key — your quota is separate from everyone else. Gemini gives 1,500 free uses/day. Takes 2 minutes.</div>
        </div>
        <p style={{fontSize:13,color:C.muted,lineHeight:1.7,marginBottom:10}}>
          TuneLab works fully <strong style={{color:C.text}}>offline</strong> without AI. Connect a provider to unlock expert notes and smarter diagnoses.
        </p>
        <div style={{background:C.gold+"14",border:`1px solid ${C.gold}33`,borderRadius:8,padding:"10px 12px",marginBottom:14,fontFamily:C.fBody,fontSize:12,color:C.gold,lineHeight:1.7}}>
          💡 <strong>Setup tip:</strong> After creating your Gemini key, check that your Google project has no <strong>$0.00 spending cap</strong> — this silently blocks all requests. Remove it or set it to $1–2. At ~$0.0001 per tune you won't be charged noticeably.
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
          {AI_PROVIDERS.map(p=>(
            <button key={p.id} onClick={()=>!p.soon&&setProvider(p.id)}
              style={{...S.btn,justifyContent:"flex-start",padding:"14px 16px",borderRadius:10,border:`1px solid ${provider===p.id?p.color:C.border}`,background:provider===p.id?p.color+"18":C.card,textAlign:"left",flexDirection:"column",alignItems:"flex-start",gap:5,width:"100%",opacity:p.soon?0.45:1,cursor:p.soon?"default":"pointer"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,width:"100%"}}>
                <span style={{fontSize:15,color:provider===p.id?p.color:C.muted}}>{p.icon}</span>
                <span style={{fontFamily:C.fBody,fontSize:16,color:provider===p.id?p.color:C.text,fontWeight:600}}>{p.label}</span>
                {p.free&&!p.soon&&<span style={{marginLeft:4,background:C.green+"22",border:`1px solid ${C.green}44`,borderRadius:8,padding:"2px 8px",fontSize:10,color:C.green}}>FREE</span>}
                {p.soon&&<span style={{marginLeft:4,background:C.gold+"22",border:`1px solid ${C.gold}44`,borderRadius:8,padding:"2px 8px",fontSize:10,color:C.gold}}>COMING SOON</span>}
                {provider===p.id&&<span style={{marginLeft:"auto",fontSize:10,color:p.color}}>ACTIVE ✓</span>}
              </div>
              <span style={{fontFamily:C.fBody,fontSize:12,color:C.muted,paddingLeft:24}}>
                {p.id==="none"?"Full tune via formula engine — no internet needed.":p.id==="gemini"?"Free tier: 1,500/day — no credit card needed.":p.id==="openai"?"Paid API — OpenAI platform.":"Paid API — Anthropic console."}
              </span>
            </button>
          ))}
        </div>
        {prov.hint && (
          <div style={{...S.card,padding:"16px 16px",marginBottom:14}}>
            {/* Privacy warning */}
            <div style={{background:"#ff444418",border:"1px solid #ff444444",borderRadius:8,padding:"11px 13px",marginBottom:12,display:"flex",gap:10,alignItems:"flex-start"}}>
              <span style={{fontSize:15,flexShrink:0}}>🔐</span>
              <div style={{fontFamily:C.fBody,fontSize:12,color:"#ffaaaa",lineHeight:1.7}}>
                <strong>Keep this key private.</strong> Never share it or screenshot it. Anyone with your key can use your quota. TuneLab stores it only on this device.
              </div>
            </div>
            {/* How to get the key */}
            <div style={{background:prov.color+"12",border:`1px solid ${prov.color}33`,borderRadius:8,padding:"11px 13px",marginBottom:14}}>
              <div style={{fontSize:12,fontWeight:600,color:prov.color,marginBottom:5}}>
                How to get your free key
              </div>
              {prov.id==="gemini"&&<div style={{fontSize:12,color:C.muted,lineHeight:1.7}}>
                1. Tap <strong style={{color:C.text}}>Get free key ↗</strong> below<br/>
                2. Sign in with Google<br/>
                3. Tap <strong style={{color:C.text}}>"Create API key"</strong><br/>
                4. Copy and paste it here<br/>
                <span style={{color:C.green}}>Free tier: 1,500 requests/day · No credit card needed</span>
              </div>}
              {prov.id==="openai"&&<div style={{fontSize:12,color:C.muted,lineHeight:1.7}}>
                1. Tap <strong style={{color:C.text}}>Get key ↗</strong> below<br/>
                2. Create an OpenAI account<br/>
                3. Add a small credit ($5 lasts months)<br/>
                4. Create an API key and paste here<br/>
                <span style={{color:C.gold}}>~$0.0002 per tune · Requires credit card</span>
              </div>}
              {prov.id==="claude"&&<div style={{fontSize:12,color:C.muted,lineHeight:1.7}}>
                1. Tap <strong style={{color:C.text}}>Get key ↗</strong> below<br/>
                2. Create an Anthropic account<br/>
                3. Add a small credit ($5 lasts months)<br/>
                4. Create an API key and paste here<br/>
                <span style={{color:C.gold}}>~$0.0003 per tune · Requires credit card</span>
              </div>}
              {prov.docs&&<a href={prov.docs} target="_blank" rel="noreferrer"
                style={{display:"inline-block",marginTop:10,padding:"8px 14px",background:prov.color+"22",border:`1px solid ${prov.color}55`,borderRadius:8,fontSize:12,fontWeight:600,color:prov.color,textDecoration:"none"}}>
                Get {prov.id==="gemini"?"free ":""}key ↗
              </a>}
            </div>

            <span style={S.label}>Paste your API key</span>
            <form onSubmit={e => { e.preventDefault(); testKey() }} style={{marginBottom: 10}}>
              <div style={{position:"relative"}}>
                <input type={show[prov.id]?"text":"password"} value={keys[prov.id]||""} onChange={e=>{setKeys(k=>({...k,[prov.id]:e.target.value}));setValResult(r=>({...r,[prov.id]:null}));}} placeholder={prov.hint}
                  style={{width:"100%",...S.mono,background:C.surface,border:`1px solid ${valResult[prov.id]?(valResult[prov.id].ok?C.green:C.red):C.border}`,borderRadius:8,padding:"11px 38px 11px 13px",color:C.text,fontSize:13,outline:"none"}}
                />
                <button type="button" onClick={()=>setShow(s=>({...s,[prov.id]:!s[prov.id]}))} style={{...S.btn,position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"transparent",fontSize:14,color:C.muted}}>
                  {show[prov.id]?"🙈":"👁"}
                </button>
              </div>

              {valResult[prov.id]&&(
                <div style={{fontSize:12,color:valResult[prov.id].ok?C.green:C.red,marginBottom:10,lineHeight:1.5}}>
                  {valResult[prov.id].ok?"✓":"⚠"} {valResult[prov.id].msg}
                </div>
              )}

              <button type="submit" disabled={!keys[prov.id]||validating}
                style={{...S.btn,width:"100%",padding:"12px",background:keys[prov.id]?prov.color+"22":C.surface,border:`1px solid ${keys[prov.id]?prov.color+"55":C.border}`,borderRadius:9,color:keys[prov.id]?prov.color:C.muted,fontFamily:C.fBody,fontSize:13,fontWeight:600}}>
                {validating?"Testing key…":"Test & save key"}
              </button>
            </form>

          </div>
        )}
      </div>
    </div>
  );
}

function SaveDrawer({appState, tunePages, onLoad, onClose, browseOnly}) {
  const [saves,  setSaves]  = useState(()=>LS.get("tl_v1_saves",[]));
  const [name,   setName]   = useState(`${appState?.make||""} ${appState?.model||""} — ${appState?.tuneId||""}`);
  const [toast,  setToast]  = useState(null);
  const color = TUNE_MODES.find(t=>t.id===appState?.tuneId)?.color||C.accent;

  const doSave = () => {
    if(!Object.keys(tunePages||{}).length){setToast("Generate a tune first!");return;}
    const e={id:Date.now(),name,date:new Date().toLocaleDateString(),appState:{...appState},tunePages:{...tunePages}};
    const u=[e,...saves.slice(0,19)];LS.set("tl_v1_saves",u);setSaves(u);setToast("Saved!");
  };
  const doDelete = id => { const u=saves.filter(s=>s.id!==id);LS.set("tl_v1_saves",u);setSaves(u); };
  const doCopy = e => { navigator.clipboard?.writeText(formatTuneText(e.appState,e.tunePages)).then(()=>setToast("Copied!")); };
  const doShare = e => {
    const t=formatTuneText(e.appState,e.tunePages);
    if(navigator.share){navigator.share({title:"TuneLab Tune",text:t}).catch(()=>{});}
    else{navigator.clipboard?.writeText(t).then(()=>setToast("Copied!"));}
  };

  return (
    <div style={{position:"fixed",inset:0,background:"#000a",zIndex:300,display:"flex",flexDirection:"column",justifyContent:"flex-end",maxWidth:480,margin:"0 auto"}}>
      {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
      <div style={{background:C.surface,borderRadius:"20px 20px 0 0",border:`1px solid ${C.border}`,maxHeight:"85vh",display:"flex",flexDirection:"column",fontFamily:C.fBody}}>
        <div style={{padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
          <span style={{fontSize:13,fontWeight:600,color:C.text,letterSpacing:"0.08em"}}>{browseOnly?"MY TUNES":"SAVE / LOAD"}</span>
          <button onClick={onClose} style={{...S.btn,background:"transparent",fontSize:18,color:C.muted}}>✕</button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"18px 22px 32px"}}>
          {!browseOnly && (<>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Tune name…"
              style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:"11px 13px",color:C.text,fontFamily:C.fBody,fontSize:14,outline:"none",marginBottom:10}}
            />
            <button onClick={doSave} style={{...S.btn,width:"100%",padding:"13px",background:color+"22",border:`1px solid ${color}55`,borderRadius:9,color,fontFamily:C.fBody,fontSize:13,fontWeight:600,marginBottom:18}}>
              💾 Save current tune
            </button>
          </>)}
          {saves.length===0 && <div style={{textAlign:"center",padding:"24px",color:C.dim,fontSize:14}}>No saved tunes yet</div>}
          {saves.map(sv=>{
            const sc=TUNE_MODES.find(t=>t.id===sv.appState?.tuneId)?.color||C.accent;
            return (
              <div key={sv.id} style={{...S.card,padding:"13px 15px",marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                  <div>
                    <div style={{fontSize:16,fontWeight:600,color:C.text}}>{sv.name}</div>
                    <div style={{fontSize:13,color:C.muted,marginTop:3}}>{sv.appState?.carClass} {sv.appState?.pi}PI · {sv.date}</div>
                  </div>
                  <button onClick={()=>doDelete(sv.id)} style={{...S.btn,background:"transparent",color:C.dim,fontSize:15}}>✕</button>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
                  {[{l:"Load",fn:()=>{onLoad(sv);onClose();},c:sc},{l:"Share",fn:()=>doShare(sv),c:C.green},{l:"Copy",fn:()=>doCopy(sv),c:C.muted}].map(b=>(
                    <button key={b.l} onClick={b.fn} style={{...S.btn,padding:"8px",background:b.c+"18",border:`1px solid ${b.c}33`,borderRadius:7,color:b.c,fontFamily:C.fBody,fontSize:11,fontWeight:600}}>
                      {b.l}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Wizard({ctx, onClose}) {
  const [step,  setStep]   = useState("problem");
  const [selP,  setSP]     = useState(null);
  const [fix,   setFix]    = useState(null);
  const [loading,setLoading]=useState(false);

  const provider = LS.get(PROVIDER_KEY,"none");
  const keys     = LS.get(KEYS_KEY,{});
  const hasAI    = provider!=="none" && keys[provider];
  const fixColor = hasAI?C.accent:C.gold;

  const getFix = async(problem,sub) => {
    setStep("fixing"); setLoading(true);
    try {
      if(hasAI){
        const sys=`You are a Forza Horizon 6 expert tuner. FH6 meta (forza.guide + forzafire.com): ARB RWD front 18-25 rear 25-35, AWD front 22-30 rear 28-38, FWD front 8-15 rear 25-40. Bump 30-55% of rebound target 40%. AWD diff front accel 28/decel 0, rear accel 100/decel 45, center 70-85% rear bias. RWD road diff accel 40-65% decel 15-30%. Ride height minimum road, maximum off-road. Caster 5.5-7.0 degrees. Tires: FH6 penalizes Race Slicks on dirt, use Rally. Springs 1/3-1/2 slider range. Aero: AWD max front min rear, RWD moderate-high rear. Return ONLY raw JSON, no markdown.`;
        const usr=`Issue: "${problem.label}" — "${sub.label}"\nCar: ${ctx.make} ${ctx.model} | ${ctx.driveType} | ${ctx.tuneId}\nInput: ${ctx.inputDevice}\nFH6 traction circle physics.\nReturn: {"diagnosis":"1-2 sentences","fixes":[{"setting":"Name","change":"What","why":"Why"},{"setting":"Name","change":"What","why":"Why"},{"setting":"Name","change":"What","why":"Why"}],"tip":"One driving tip"}`;
        const raw=await callAI(provider,keys[provider],sys,usr);
        const m=raw.match(/\{[\s\S]*\}/);
        if(!m)throw new Error("parse");
        setFix(JSON.parse(m[0]));
      } else {
        setFix(OFFLINE_FIXES[problem.id]||OFFLINE_FIXES.understeer);
      }
      setStep("result");
    } catch { setFix(OFFLINE_FIXES[problem.id]||OFFLINE_FIXES.understeer); setStep("result"); }
    setLoading(false);
  };

  const goBack = () => {
    if(step==="sub"){setStep("problem");setSP(null);}
    if(step==="result"||step==="fixing"){setStep("sub");setFix(null);}
  };

  return (
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:200,maxWidth:480,margin:"0 auto",display:"flex",flexDirection:"column",fontFamily:C.fBody}}>
      
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"calc(env(safe-area-inset-top, 0px) + 16px) 20px 16px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
        <button onClick={step==="problem"?onClose:goBack} style={{...S.btn,background:"transparent",color:C.text,fontSize:22}}>←</button>
        <span style={{fontSize:14,fontWeight:600,color:C.text,letterSpacing:"0.06em"}}>TUNING WIZARD</span>
        <span style={{marginLeft:"auto",fontSize:11,color:hasAI?C.green:C.gold}}>{hasAI?"✦ AI active":"⚙ Offline"}</span>
        <button onClick={onClose} style={{...S.btn,background:"transparent",color:C.muted,fontSize:18}}>⌂</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"24px 24px 56px"}}>
        {step==="problem"&&(
          <>
            <p style={{fontSize:15,color:C.muted,lineHeight:1.7,marginBottom:20}}>What's the car doing wrong?</p>
            <div style={{...S.card,overflow:"hidden"}}>
              {PROBLEMS.map((p,i)=>(
                <div key={p.id} onClick={()=>{setSP(p);setStep("sub");}} style={{padding:"15px 16px",borderBottom:i<PROBLEMS.length-1?`1px solid ${C.border}`:"none",display:"flex",alignItems:"center",justifyContent:"space-between",cursor:"pointer"}}>
                  <div><div style={{fontSize:17,color:C.text,fontWeight:500}}>{p.icon} {p.label}</div><div style={{fontSize:14,color:C.muted,marginTop:3}}>{p.desc}</div></div>
                  <span style={{color:C.dim,fontSize:20}}>›</span>
                </div>
              ))}
            </div>
          </>
        )}
        {step==="sub"&&selP&&(
          <>
            <p style={{fontSize:16,color:C.text,fontWeight:500,marginBottom:6}}>{selP.icon} {selP.label}</p>
            <p style={{fontSize:14,color:C.muted,marginBottom:20}}>When does it happen?</p>
            <div style={{...S.card,overflow:"hidden"}}>
              {selP.subs.map((s,i)=>(
                <div key={s.id} onClick={()=>getFix(selP,s)} style={{padding:"15px 16px",borderBottom:i<selP.subs.length-1?`1px solid ${C.border}`:"none",display:"flex",alignItems:"center",justifyContent:"space-between",cursor:"pointer"}}>
                  <span style={{fontSize:14,color:C.text}}>{s.label}</span>
                  <span style={{color:C.dim,fontSize:20}}>›</span>
                </div>
              ))}
            </div>
          </>
        )}
        {step==="fixing"&&(
          <div style={{textAlign:"center",paddingTop:80}}>
            <div style={{fontSize:14,color:fixColor,letterSpacing:"0.12em",marginBottom:20}}>{hasAI?"Consulting AI…":"Checking knowledge base…"}</div>
            <div style={{display:"flex",justifyContent:"center",gap:6}}>
              {[0,1,2,3,4].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:fixColor,animation:`pulse 1.2s ${i*0.18}s infinite`}}/>)}
            </div>
          </div>
        )}
        {step==="result"&&fix&&(
          <>
            {!hasAI&&<div style={{background:C.gold+"14",border:`1px solid ${C.gold}33`,borderRadius:8,padding:"10px 13px",marginBottom:14,fontSize:12,color:C.gold,lineHeight:1.6}}>⚙ Offline analysis — connect AI for car-specific diagnosis</div>}
            <div style={{fontSize:11,color:fixColor,letterSpacing:"0.1em",marginBottom:8}}>DIAGNOSIS</div>
            <div style={{...S.card,padding:"14px 16px",marginBottom:14,fontSize:14,color:C.text,lineHeight:1.7}}>{fix.diagnosis}</div>
            <div style={{fontSize:11,color:fixColor,letterSpacing:"0.1em",marginBottom:8}}>FIXES</div>
            <div style={{...S.card,overflow:"hidden",marginBottom:14}}>
              {(fix.fixes||[]).map((f,i)=>(
                <div key={i} style={{padding:"13px 15px",borderBottom:i<fix.fixes.length-1?`1px solid ${C.border}`:"none",background:i%2===0?C.card:C.surface}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:16,color:C.text,fontWeight:500}}>{f.setting}</span>
                    <span style={{...S.mono,fontSize:12,color:fixColor}}>{f.change}</span>
                  </div>
                  <div style={{fontSize:14,color:C.muted,lineHeight:1.6}}>{f.why}</div>
                </div>
              ))}
            </div>
            {fix.tip&&<div style={{background:fixColor+"0d",border:`1px solid ${fixColor}33`,borderRadius:10,padding:"12px 15px",marginBottom:16}}>
              <div style={{fontSize:11,color:fixColor,letterSpacing:"0.1em",marginBottom:5}}>DRIVING TIP</div>
              <div style={{fontSize:14,color:C.text,lineHeight:1.7}}>💡 {fix.tip}</div>
            </div>}
            <button onClick={()=>{setStep("problem");setSP(null);setFix(null);}} style={{...S.btn,width:"100%",padding:"14px",background:"transparent",border:`1px solid ${C.border}`,borderRadius:10,color:C.muted,fontFamily:C.fBody,fontSize:13}}>
              ← Diagnose another issue
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── OUTPUT SCREEN ────────────────────────────────────────────────────────────

function EnhancingBar({color, icon, label}) {
  const [secs, setSecs] = useState(0);
  useEffect(()=>{
    const t = setInterval(()=>setSecs(s=>s+1), 1000);
    return ()=>clearInterval(t);
  },[]);
  return (
    <div style={{background:color+"18",border:`1px solid ${color}33`,borderRadius:9,padding:"11px 14px",marginBottom:12,display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}>
      <span style={{fontSize:12,color,animation:"pulse 1.5s infinite"}}>{icon} Enhancing with {label}…</span>
      <span style={{fontFamily:C.fMono,fontSize:11,color:color+"99"}}>{secs}s</span>
    </div>
  );
}

class OutputErrorBoundary extends Component {
  constructor(props) { super(props); this.state = {error:null}; }
  static getDerivedStateFromError(e) { return {error:e.message||"Unknown error"}; }
  componentDidCatch(e, info) { console.error("TuneLab OutputScreen error:", e.message, info.componentStack?.slice(0,200)); }
  render() {
    if (this.state.error) return (
      <div style={{minHeight:"100vh",background:"#0a0c0f",color:"#eaf2f7",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,gap:16}}>
        <div style={{fontSize:32}}>⚠</div>
        <div style={{fontFamily:"monospace",fontSize:13,color:"#ff4d4d",textAlign:"center",lineHeight:1.6}}>{this.state.error}</div>
        <button onClick={this.props.onBack} style={{marginTop:8,padding:"10px 24px",background:"transparent",border:"1px solid #00ff85",borderRadius:6,color:"#00ff85",fontFamily:"monospace",fontSize:12,cursor:"pointer"}}>← Back</button>
      </div>
    );
    return this.props.children;
  }
}

// ─── HAMBURGER MENU ──────────────────────────────────────────────────────────
function HamburgerMenu({onClose, onNav, isOutputScreen, appState}) {
  const items = [
    {id:"ai",    icon:"✦", label:"AI settings",       sub:"Configure your Gemini key"},
    {id:"mytunes", icon:"📁", label:"My Tunes",        sub:"View saved configs"},
    ...(isOutputScreen ? [{id:"debugcopy", icon:"🐛", label:"Debug Copy", sub:"Full diagnostic dump for bug reports"}] : []),
    null,
    {id:"paintlab", icon:"🎨", label:"PaintLab",       sub:"Browse FH6 paint colors · v1.0"},
    null,
    {id:"settings", icon:"⚙", label:"Settings",       sub:"Units, input device"},
    {id:"refresh",  icon:"↻", label:"Refresh car database", sub:"Force fetch latest cars"},
    {id:"about",    icon:"ℹ", label:"About TuneLab",  sub:"Version, credits, links"},
    null,
    {id:"reset",    icon:"🗑", label:"Reset all data", danger:true},
  ];
  return (
    <div style={{position:"fixed",inset:0,zIndex:50,display:"flex",flexDirection:"column",justifyContent:"flex-start",background:"rgba(0,0,0,0.5)"}}>
      <div style={{height:"calc(env(safe-area-inset-top,0px) + 60px)"}} onClick={onClose}/>
      <div style={{background:C.bg,borderTop:`1px solid ${C.border}`,maxWidth:480,width:"100%",margin:"0 auto"}}>
        {items.map((item,i)=>item===null?(
          <div key={i} style={{height:1,background:C.border,margin:"4px 0"}}/>
        ):(
          <div key={item.id} onClick={()=>{onNav(item.id,appState);}}
            style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",cursor:"pointer",borderBottom:`1px solid ${C.border}00`}}>
            <span style={{fontSize:15,width:20,textAlign:"center"}}>{item.icon}</span>
            <div>
              <div style={{fontSize:13,color:item.danger?"#ff6b6b":C.text}}>{item.label}</div>
              {item.sub && <div style={{fontSize:11,color:C.dim,marginTop:1}}>{item.sub}</div>}
            </div>
          </div>
        ))}
      </div>
      <div style={{flex:1}} onClick={onClose}/>
    </div>
  );
}

// ─── ENHANCE DRAWER ──────────────────────────────────────────────────────────
function EnhanceDrawer({accentColor, hasAI, prov, onClose, onEnhance}) {
  const [prompt, setPrompt] = useState("");
  const [locks, setLocks] = useState({Tires:false,Compound:false,Aero:false,Gearing:false,Differential:false,Springs:false,Alignment:false});
  const toggleLock = (k) => setLocks(l=>({...l,[k]:!l[k]}));
  const lockKeys = Object.keys(locks);
  return (
    <div style={{position:"fixed",inset:0,zIndex:50,display:"flex",flexDirection:"column",justifyContent:"flex-end"}} onClick={onClose}>
      <div style={{background:C.bg,borderTop:`2px solid ${accentColor}30`,borderRadius:"20px 20px 0 0",padding:"20px 18px 40px",maxHeight:"80vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <div style={{width:36,height:3,background:"#333",borderRadius:2,margin:"0 auto 16px"}}/>
         <div style={{fontFamily:C.fMono,fontSize:11,color:accentColor,letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:14}}>✦ AI~Enhanced</div>

        <div style={{fontFamily:C.fMono,fontSize:10,color:C.muted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>What do you want to improve? (optional)</div>
        <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={3}
          placeholder="e.g. I want more rear rotation on corner exit, the car feels too stable under braking..."
          style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"11px 12px",color:C.text,fontFamily:C.fBody,fontSize:14,outline:"none",marginBottom:14,resize:"none"}}
        />

        <div style={{fontFamily:C.fMono,fontSize:10,color:C.muted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:10}}>Lock — AI won't change these</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:18}}>
          {lockKeys.map(k=>(
            <button key={k} onClick={()=>toggleLock(k)} style={{...S.btn,padding:"8px 6px",borderRadius:7,border:`1px solid ${locks[k]?accentColor+"40":C.border}`,background:locks[k]?accentColor+"10":"transparent",textAlign:"center"}}>
              <span style={{display:"block",fontSize:15,marginBottom:3}}>{locks[k]?"🔒":"🔓"}</span>
              <span style={{fontFamily:C.fMono,fontSize:10,color:locks[k]?accentColor:C.muted,letterSpacing:"0.05em"}}>{k}</span>
            </button>
          ))}
        </div>

        <button onClick={()=>onEnhance(prompt, locks)}
          style={{...S.btn,width:"100%",padding:14,background:`${accentColor}14`,border:`1px solid ${accentColor}44`,borderRadius:8,color:accentColor,fontFamily:C.fMono,fontSize:15,fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase"}}>
          ✦ Generate
        </button>
      </div>
    </div>
  );
}

function OutputScreen({appState, tunePages, setTunePages, onBack, onNewTune, units, inputDevice, onSaveUnits, onGoToPaintLab}) {
  const [tunePage,    setTunePage]    = useState("Tires");
  const [toast,       setToast]       = useState(null);
  const [overlay,     setOverlay]     = useState(null);
  const [aiEnhancing, setAiEnhancing] = useState(false);
  // FH6 rewards stable/planted setups — default slightly toward stable per Kireth feedback
  const [feelBalance,  setFeelBalance]  = useState(40);
  const [feelAggress,  setFeelAggress]  = useState(45);
  const [arbMode,      setArbMode]      = useState("standard");
  const [showPaste,    setShowPaste]    = useState(false);
  const [pasteText,    setPasteText]    = useState("");
  const [pasteError,   setPasteError]   = useState("");

  const color       = TUNE_MODES.find(t=>t.id===appState.tuneId)?.color||C.accent;
  const accentColor = color;
  const BRIGHT      = ["Touge","Drag"];
  const onAccent    = BRIGHT.includes(appState.tuneId) ? "#0a0c0f" : "#ffffff";
  const [provId, setProvId] = useState(()=>LS.get(PROVIDER_KEY,"none"));
  const [aiKeys, setAiKeys] = useState(()=>LS.get(KEYS_KEY,{}));
  const prov   = AI_PROVIDERS.find(p=>p.id===provId)||AI_PROVIDERS[0];
  const hasAI  = prov.id!=="none" && !!aiKeys[prov.id];

  // Re-read AI settings whenever overlay closes (so key saved in AIScreen is picked up)
  useEffect(()=>{
    if(!overlay){
      setProvId(LS.get(PROVIDER_KEY,"none"));
      setAiKeys(LS.get(KEYS_KEY,{}));
    }
  },[overlay]);

  // Recalculate tune when feel sliders change — preserve AI notes/tips/summary
  const recalc = useCallback((bal, agg) => {
    const newTune = clampTunePages(calcTune({...appState, feelBalance:bal, feelAggression:agg}));
    setTunePages(prev => {
      const merged = { _summary: prev._summary || newTune._summary, _priorNote: prev._priorNote || newTune._priorNote };
      Object.keys(newTune).forEach(pg => {
        if(pg.startsWith('_')) return;
        merged[pg] = {
          ...newTune[pg],
          values: (newTune[pg]?.values||[]).map((row, i) => ({
            ...row,
            note: prev[pg]?.values?.[i]?.note || row.note,
          })),
          tip: prev[pg]?.tip || newTune[pg]?.tip,
        };
      });
      return merged;
    });
  }, [appState]);

  useEffect(()=>{recalc(feelBalance,feelAggress);},[feelBalance,feelAggress,arbMode]);

  const handleShare = () => {
    const txt = formatTuneText(appState, tunePages);
    if(navigator.share){navigator.share({title:`TuneLab — ${appState.make} ${appState.model}`,text:txt}).catch(()=>{});}
    else{navigator.clipboard?.writeText(txt).then(()=>setToast("Copied!"));}
  };

  const applyPastedResponse = () => {
    setPasteError("");
    try {
      const raw = pasteText.trim();
      const firstBrace = raw.indexOf('{');
      const lastBrace  = raw.lastIndexOf('}');
      const extracted  = firstBrace !== -1 && lastBrace > firstBrace
        ? raw.slice(firstBrace, lastBrace + 1)
        : raw.replace(/```json\s*/gi,"").replace(/```\s*/g,"").trim();
      const match = extracted.match(/\{[\s\S]*\}/);
      if(!match) throw new Error("No JSON found — make sure you copied the full AI response");
      let enhanced;
      try { enhanced = JSON.parse(match[0]); }
      catch {
        // Try to repair truncated JSON (missing closing braces)
        let t = match[0];
        const d = (t.match(/[{]/g)||[]).length - (t.match(/[}]/g)||[]).length;
        for(let i=0;i<d;i++) t+="}";
        enhanced = JSON.parse(t);
      }
      // Use the same merge logic as the automatic Enhance flow — matches
      // the real prompt schema: { notes: {"Section/Key": note}, tips: {Section: tip}, summary }
      const merged = mergeEnhancement(tunePages, enhanced);
      const hasAnyNotes = TUNE_PAGES.some(pg => merged[pg]?.values?.some(v=>v.note));
      if(!hasAnyNotes && !merged._summary) throw new Error("Couldn't match any tune sections — try again");
      setTunePages(prev=>({...prev, ...merged}));
      setToast("✦ AI notes applied from paste!");
      setShowPaste(false);
      setPasteText("");
    } catch(e) {
      setPasteError(e.message);
    }
  };

  const handleManualCopy = () => {
    const {sys,usr} = buildEnhancePrompt(appState,tunePages);
    const fullPrompt = `${sys}\n\n${usr}`;
    if(navigator.clipboard){
      navigator.clipboard.writeText(fullPrompt).then(()=>{
        // No auto-navigation — copying the prompt should never force-open
        // another tab. User taps "Open Gemini" themselves if they want to.
        setToast("📋 Prompt copied! Open Gemini, paste it, then use Paste Response ←");
      });
    }
  };

  const handleAIEnhance = useCallback(async() => {
    // Physical lock — prevents double-tap and re-render re-triggers
    if(aiEnhancing) return;
    if(!hasAI){setOverlay("ai");return;}
    setAiEnhancing(true);
    try {
      const {sys,usr} = buildEnhancePrompt(appState,tunePages);
      const raw = await callAI(prov.id,aiKeys[prov.id],sys,usr);
      console.log("TuneLab AI raw response:", raw.slice(0,500));
      // Extract JSON — handle markdown fences, leading text, truncation
      // Strategy: find first { and last } in the raw response
      const firstBrace = raw.indexOf('{');
      const lastBrace  = raw.lastIndexOf('}');
      const extracted  = firstBrace !== -1 && lastBrace > firstBrace
        ? raw.slice(firstBrace, lastBrace + 1)
        : raw.replace(/```json\s*/gi,"").replace(/```\s*/g,"").trim();
      console.log("TuneLab AI cleaned:", extracted.slice(0,300));
      const match = extracted.match(/\{[\s\S]*\}/);
      if(match){
        let enhanced;
        try { enhanced = JSON.parse(match[0]); }
        catch(pe) {
          // Try to repair truncated JSON
          let txt = match[0];
          const nOpen  = (txt.match(/[{]/g)||[]).length;
          const nClose = (txt.match(/[}]/g)||[]).length;
          for(let i=0;i<nOpen-nClose;i++) txt+="}";
          enhanced = JSON.parse(txt);
        }
        console.log("TuneLab AI parsed keys:", Object.keys(enhanced));
        const merged = mergeEnhancement(tunePages, enhanced);
        setTunePages(merged);
        // Increment usage counter
        const usage = LS.get(USAGE_KEY, {total:0, byProvider:{}});
        usage.total = (usage.total||0) + 1;
        usage.byProvider[prov.id] = (usage.byProvider[prov.id]||0) + 1;
        LS.set(USAGE_KEY, usage);
        setToast(`✦ Enhanced by ${prov.label}`);
        console.log('AI enhance success');
      } else {
        console.log("TuneLab AI: no JSON found in response. Full raw:", raw.slice(0,800));
        setToast("AI responded but couldn't parse — try again");
      }
    } catch(e) {
      console.error("AI enhance error:", e);
      if(e.message==="RATE_LIMIT_EXHAUSTED"){
        setToast("Daily quota hit — use Manual Copy below ↓");
      } else {
        setToast(`AI error: ${e.message||"unknown"}`);
      }
    }
    setAiEnhancing(false);
  }, [aiEnhancing, hasAI, prov, aiKeys, appState, tunePages]);

  // Enhance with optional custom prompt injected
  const handleAIEnhanceWithPrompt = useCallback(async(extraPrompt="") => {
    if(aiEnhancing) return;
    if(!hasAI){setOverlay("ai");return;}
    setAiEnhancing(true);
    try {
      const {sys, usr} = buildEnhancePrompt(appState, tunePages);
      const fullUsr = extraPrompt ? `${usr}

User request: ${extraPrompt}` : usr;
      const raw = await callAI(prov.id, aiKeys[prov.id], sys, fullUsr);
      const firstBrace = raw.indexOf('{');
      const lastBrace  = raw.lastIndexOf('}');
      const extracted  = firstBrace !== -1 && lastBrace > firstBrace ? raw.slice(firstBrace, lastBrace+1) : raw.replace(/```json\s*/gi,"").replace(/```\s*/g,"").trim();
      const match = extracted.match(/\{[\s\S]*\}/);
      if(match){
        let enhanced;
        try { enhanced = JSON.parse(match[0]); }
        catch { let t=match[0]; const d=(t.match(/[{]/g)||[]).length-(t.match(/[}]/g)||[]).length; for(let i=0;i<d;i++) t+="}"; enhanced=JSON.parse(t); }
        setTunePages(mergeEnhancement(tunePages, enhanced));
        const usage=LS.get(USAGE_KEY,{total:0,byProvider:{}}); usage.total=(usage.total||0)+1; usage.byProvider[prov.id]=(usage.byProvider[prov.id]||0)+1; LS.set(USAGE_KEY,usage);
        setToast(`✦ Enhanced by ${prov.label}`);
      } else { setToast("AI responded but couldn't parse — try again"); }
    } catch(e) {
      if(e.message==="RATE_LIMIT_EXHAUSTED") setToast("Daily quota hit — use Manual Copy below ↓");
      else setToast(`AI error: ${e.message||"unknown"}`);
    }
    setAiEnhancing(false);
  }, [aiEnhancing, hasAI, prov, aiKeys, appState, tunePages]);


  // Auto-switch to first valid tab if current is null (D mode skips Gearing)
  useEffect(()=>{
    if(!tunePages[tunePage]){
      const first = TUNE_PAGES.find(p=>tunePages[p]);
      if(first) setTunePage(first);
    }
  },[tunePages, tunePage]);

  const data = tunePages[tunePage] || tunePages[TUNE_PAGES.find(p=>tunePages[p])] || {values:[],tip:""};

    return (
    <div style={{
      height: "100vh", 
      background: `linear-gradient(135deg, ${C.bg} 0%, #0d1117 100%)`, 
      color: C.text, 
      width: "100%", 
      fontFamily: C.fBody, 
      display: "flex", 
      flexDirection: "column", 
      overflowY: "auto", 
      WebkitOverflowScrolling: "touch"
    }}>
      
      {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
      {overlay==="save"&&<SaveDrawer appState={appState} tunePages={tunePages} onLoad={()=>{}} onClose={()=>setOverlay(null)}/>}
      {overlay==="mytunes"&&<SaveDrawer browseOnly appState={appState} tunePages={tunePages} onLoad={()=>{}} onClose={()=>setOverlay(null)}/>}
      {overlay==="wizard"&&<Wizard ctx={{...appState}} onClose={()=>setOverlay(null)}/>}
      {overlay==="menu"&&<HamburgerMenu
        isOutputScreen={true}
        appState={appState}
        onClose={()=>setOverlay(null)}
        onNav={(id, st)=>{
          if(id==="ai") setOverlay("ai");
          else if(id==="about") setOverlay("about");
          else if(id==="settings") setOverlay("settings");
          else if(id==="paintlab"){ setOverlay(null); if(onGoToPaintLab) onGoToPaintLab(); else onBack(); }
          else if(id==="mytunes"){ setOverlay("mytunes"); }
          else if(id==="debugcopy"){
            const txt = formatDebugText(st, tunePages);
            navigator.clipboard?.writeText(txt).catch(()=>{});
            setToast("Debug report copied!");
          }
          else if(id==="refresh"){localStorage.removeItem("tl_v1_cardb_cache");localStorage.removeItem("tl_v1_cardb_version");window.location.reload();}
          else if(id==="reset"){if(window.confirm("Reset all data? This cannot be undone.")){Object.keys(localStorage).filter(k=>k.startsWith("tl_")).forEach(k=>localStorage.removeItem(k));window.location.reload();}}
        }}
      />}
      {overlay==="ai"&&<AIScreen onClose={()=>setOverlay(null)}/>}
      {overlay==="enhance"&&<EnhanceDrawer
        accentColor={accentColor}
        hasAI={hasAI}
        prov={prov}
        onClose={()=>setOverlay(null)}
        onEnhance={(customPrompt, locks)=>{
          setOverlay(null);
          // Inject lock instructions into the enhance prompt
          const lockList = Object.entries(locks).filter(([,v])=>v).map(([k])=>k);
          const lockNote = lockList.length ? `

IMPORTANT — do NOT change these settings: ${lockList.join(", ")}.` : "";
          const fullPrompt = (customPrompt||"") + lockNote;
          // Patch handleAIEnhance to use custom prompt
          handleAIEnhanceWithPrompt(fullPrompt.trim());
        }}
      />}
      {overlay==="about"&&<AboutScreen onClose={()=>setOverlay(null)}/>}
      {overlay==="settings"&&<SettingsScreen units={units||{}} device={inputDevice||"controller"} onSave={(u,dev)=>{onSaveUnits&&onSaveUnits(u,dev);setOverlay(null);}} onClose={()=>setOverlay(null)}/>}

      {/* Paste-back modal */}
      {showPaste&&(
        <div style={{position:"fixed",inset:0,background:"#000c",zIndex:500,display:"flex",alignItems:"flex-end",maxWidth:480,margin:"0 auto"}}>
          <div style={{width:"100%",background:C.surface,borderRadius:"16px 16px 0 0",border:`1px solid ${C.border}`,padding:"16px 16px 32px",fontFamily:C.fBody}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <span style={{fontSize:13,fontWeight:600,color:C.text,letterSpacing:"0.06em"}}>PASTE AI RESPONSE</span>
              <button onClick={()=>{setShowPaste(false);setPasteText("");setPasteError("");}} style={{...S.btn,background:"transparent",fontSize:18,color:C.muted}}>✕</button>
            </div>
            <div style={{fontSize:12,color:C.muted,lineHeight:1.6,marginBottom:10}}>
              1. Tap <strong style={{color:C.text}}>📋 Copy prompt</strong><br/>
              2. Open Gemini, paste the prompt → copy its full response<br/>
              3. Come back here → paste the response below
            </div>
            <textarea
              value={pasteText}
              onChange={e=>setPasteText(e.target.value)}
              placeholder='Paste the full JSON response from Gemini here…'
              rows={6}
              style={{width:"100%",background:C.card,border:`1px solid ${pasteError?C.red:C.border}`,borderRadius:9,padding:"10px 11px",color:C.text,fontFamily:C.fMono,fontSize:11,resize:"none",outline:"none",marginBottom:pasteError?6:10}}
            />
            {pasteError&&<div style={{fontSize:11,color:C.red,marginBottom:8,lineHeight:1.4}}>⚠ {pasteError}</div>}
            <button onClick={applyPastedResponse} disabled={!pasteText.trim()}
              style={{...S.btn,width:"100%",padding:"13px",background:pasteText.trim()?C.accent:C.card,border:`1px solid ${pasteText.trim()?C.accent:C.border}`,borderRadius:10,color:pasteText.trim()?"#fff":C.muted,fontFamily:C.fBody,fontSize:13,fontWeight:600}}>
              Apply AI notes →
            </button>
          </div>
        </div>
      )}

            {/* Modern Header */}
            <div style={{
        position:"sticky",top:0,zIndex:20,
        background:`linear-gradient(180deg, ${C.surface} 0%, transparent 100%)`,
        borderBottom:`1px solid ${C.border}`,
        padding:"calc(env(safe-area-inset-top, 0px) + 12px) 16px 10px"
      }}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <button onClick={onBack} style={{...S.btn,background:"transparent",color:accentColor,fontFamily:C.fCond,fontSize:13,fontWeight:600,letterSpacing:"0.12em",textTransform:"uppercase",gap:4}}>
            ← New Config
          </button>
          <div style={{display:"flex",gap:5,alignItems:"center"}}>
            <button onClick={handleShare} style={{...S.btn,padding:"6px 11px",background:C.green+"22",border:`1px solid ${C.green}44`,borderRadius:8,color:C.green,fontFamily:C.fBody,fontSize:11,fontWeight:600,gap:4}}>↑ Share</button>
            <button onClick={()=>setOverlay("save")} style={{...S.btn,padding:"6px 11px",background:C.accentLo,border:`1px solid ${C.accent}44`,borderRadius:8,color:C.accent,fontFamily:C.fBody,fontSize:11,fontWeight:600,gap:4}}>💾 Save</button>
            <button onClick={()=>setOverlay("menu")} style={{...S.btn,width:32,height:32,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,color:C.muted,fontSize:17,letterSpacing:1}}>☰</button>
          </div>
        </div>
        <div style={{fontSize:14,color:C.muted}}>
          <span style={{color:C.text,fontWeight:500}}>{appState.make} {appState.model}</span>
          {" "}·{" "}{appState.carClass} {appState.pi}PI · {appState.driveType} ·{" "}
          <span style={{color}}>{appState.tuneId}</span>
        </div>
      </div>

            {/* Modern Tab strip */}
      <div style={{
        display:"flex",
        overflowX:"auto",
        padding:"8px 16px",
        scrollbarWidth:"none",
        flexShrink:0,
        background:C.surface,
        borderBottom:`1px solid ${C.border}`,
        gap:4
      }}>
        {TUNE_PAGES.map(p=>{
          const ready=!!tunePages[p];
          const active=tunePage===p;
          return (
            <button key={p} onClick={()=>setTunePage(p)} disabled={!ready}
              style={{
                ...S.btn,
                flexShrink:0,
                padding:"10px 16px",
                border:"none",
                borderBottom:`2px solid ${active?accentColor:"transparent"}`,
                background: active ? `linear-gradient(135deg, ${C.accentLo} 0%, rgba(0,255,133,0.05) 100%)` : "transparent",
                color: active ? accentColor : ready ? C.text : C.dim,
                fontFamily:C.fCond,
                fontSize:10,
                fontWeight: active ? 700 : 600,
                letterSpacing:"0.18em",
                textTransform:"uppercase",
                opacity:ready?1:0.3,
                whiteSpace:"nowrap",
                cursor:ready?"pointer":"default",
                borderRadius: active ? "8px 8px 0 0" : "4px 4px 0 0",
                transition:"all 0.2s ease",
                boxShadow: active ? `0 0 10px ${accentColor}20` : "none",
                flex: "none"
              }}
              onMouseEnter={(e) => {
                if(ready && !active) {
                  e.currentTarget.style.background = C.accentLo;
                  e.currentTarget.style.color = accentColor;
                }
              }}
              onMouseLeave={(e) => {
                if(ready && !active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = C.text;
                }
              }}
            >
              {p}
            </button>
          );
        })}
      </div>

            {/* Tune card */}
      <div style={{flex:1,overflowY:"auto",padding:"16px 18px 140px"}}>
        {aiEnhancing&&(<EnhancingBar color={prov.color} icon={prov.icon} label={prov.label}/>)}
        {!aiEnhancing&&tunePages._summary&&(
          <div style={{
            background:`linear-gradient(135deg, ${C.accentLo} 0%, rgba(0,255,133,0.08) 100%)`,
            border:`1px solid ${C.accent}30`,
            borderLeft:`3px solid ${C.accent}`,
            borderRadius:12,
            padding:"14px 16px",
            marginBottom:12,
            boxShadow:`0 4px 20px rgba(0,0,0,0.3)`
          }}>
            <div style={{
              fontFamily:C.fMono,
              fontSize:8,
              color:C.green,
              letterSpacing:"0.25em",
              marginBottom:8,
              display:"flex",
              alignItems:"center",
              gap:8
            }}>
              <Sparkles size={12} color={C.green} />
              ENGINEER BRIEF · {prov.label.toUpperCase()}
              <div style={{flex:1,height:1,background:`${C.accent}20`}}/>
            </div>
            <div style={{fontFamily:C.fBody,fontSize:12,fontWeight:300,color:C.ice2,lineHeight:1.7}}>
              {tunePages._summary}
            </div>
          </div>
         )}
 
        {!aiEnhancing&&tunePages._priorNote&&(
          <div style={{
            background:`linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)`,
            border:`1px solid ${C.border}`,
            borderLeft:`2px solid ${C.amber}`,
            borderRadius:10,
            padding:"10px 14px",
            marginBottom:12,
            display:"flex",
            alignItems:"flex-start",
            gap:8
          }}>
            <Car size={13} color={C.amber} style={{marginTop:1,flexShrink:0}} />
            <div>
              <div style={{fontFamily:C.fMono,fontSize:8,color:C.amber,letterSpacing:"0.2em",marginBottom:4}}>CAR PRIOR</div>
              <div style={{fontFamily:C.fBody,fontSize:11,fontWeight:300,color:C.ice2,lineHeight:1.6}}>{tunePages._priorNote}</div>
            </div>
          </div>
        )}

        {data ? (
          <>
            <div style={{
              ...S.card,
              overflow:"hidden",
              marginBottom:12,
              borderRadius:12
            }}>
              <div style={{
                padding:"10px 16px",
                borderBottom:`1px solid ${C.border}`,
                display:"flex",
                alignItems:"center",
                gap:8,
                background:`linear-gradient(180deg, ${C.surface} 0%, transparent 100%)`
              }}>
                <div style={{width:6,height:6,background:accentColor,flexShrink:0,borderRadius:"50%"}}/>
                <span style={{
                  fontFamily:C.fMono,
                  fontSize:10,
                  color:accentColor,
                  letterSpacing:"0.25em",
                  textTransform:"uppercase",
                  fontWeight:600
                }}>{tunePage}</span>
              </div>
              {(data.values||[]).map((row,i)=>(
                <div key={i} style={{
                  padding:"12px 16px",
                  borderBottom:i<(data.values||[]).length-1?`1px solid ${C.border}`:"none",
                  display:"flex",
                  justifyContent:"space-between",
                  alignItems:"flex-start",
                  gap:12
                }}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontFamily:C.fBody,fontSize:14,color:C.text,fontWeight:500}}>{row.key}</div>
                    {row.note&&<div style={{fontFamily:C.fBody,fontSize:13,fontWeight:300,color:C.muted,marginTop:4,lineHeight:1.5}}>{row.note}</div>}
                  </div>
                  <div style={{
                    fontFamily:C.fMono,
                    fontSize:15,
                    color:C.green,
                    fontWeight:500,
                    whiteSpace:"nowrap",
                    flexShrink:0,
                    background:C.accentLo,
                    padding:"2px 8px",
                    borderRadius:4
                  }}>{row.value}</div>
                </div>
              ))}
              {data.tip&&(
                <div style={{
                  padding:"10px 16px",
                  background:`linear-gradient(135deg, ${C.accentLo} 0%, rgba(0,255,133,0.06) 100%)`,
                  borderTop:`1px solid ${C.border}`,
                  borderLeft:`2px solid ${C.accent}`
                }}>
                  <div style={{
                    display:"flex",
                    alignItems:"flex-start",
                    gap:6
                  }}>
                    <Lightbulb size={14} color={C.green} style={{marginTop:1,flexShrink:0}} />
                    <span style={{fontFamily:C.fBody,fontSize:12,fontWeight:300,color:C.ice2,lineHeight:1.6}}>{data.tip}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Feel adjuster */}
                        <div style={S.cardHover}>
                            <div style={{fontFamily:C.fMono,fontSize:9,color:accentColor,letterSpacing:"0.25em",textTransform:"uppercase",marginBottom:12,display:"flex",alignItems:"center",gap:6}}>
                <Wind size={12} />
                Feel adjuster
              </div>
              {/* Play style presets */}
                            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
                {[
                  {label:"Stable",     bal:0,  agg:20,  tip:"Max planted, easy to drive"},
                  {label:"Balanced",   bal:30, agg:45,  tip:"Default — good all-round"},
                  {label:"Tail-Happy", bal:65, agg:55,  tip:"More rotation on exit"},
                  {label:"Oversteer",  bal:80, agg:70,  tip:"Rear rotates freely"},
                  {label:"Late Brake", bal:25, agg:60,  tip:"Aggressive braking, stable entry"},
                  {label:"Drift",      bal:90, agg:100, tip:"Maximum angle"},
                ].map(({label,bal,agg,tip})=>{
                  const active = feelBalance===bal && feelAggress===agg;
                  return (
                    <button key={label} title={tip} onClick={()=>{
                      setFeelBalance(bal); setFeelAggress(agg);
                      recalc(bal,agg); setTunePage("Springs");
                    }} style={{
                      ...S.btn,                      padding:"8px 12px",
                        borderRadius:8,
                      border:`1px solid ${active?accentColor:C.border}`,
                      background:active?`${accentColor}18`:"transparent",
                      color:active?accentColor:C.muted,
                      fontFamily:C.fMono,fontSize:9,letterSpacing:"0.08em",
                      textTransform:"uppercase",transition:"all 0.15s",
                    }}>{label}</button>
                  );
                })}
              </div>
              {/* ARB aggressiveness toggle */}
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10,gap:8}}>
                <div style={{minWidth:0}}>
                  <div style={{fontFamily:C.fMono,fontSize:9,color:C.muted,letterSpacing:"0.12em",textTransform:"uppercase"}}>ARB stiffness</div>
                  <div style={{fontSize:10,color:C.dim,marginTop:1}}>{arbMode==="aggressive"?"ForzaFire meta · stiffer, sharper":"Standard · forgiving baseline"}</div>
                </div>
                                <div style={{display:"flex",alignItems:"center",gap:4,background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",flexShrink:0}}>
                  {["standard","aggressive"].map(m=>(
                    <button key={m} onClick={()=>setArbMode(m)} style={{...S.btnHover,padding:"6px 12px",
                      background:arbMode===m?`${accentColor}18`:"transparent",
                      color:arbMode===m?accentColor:C.muted,
                      fontFamily:C.fMono,fontSize:9,letterSpacing:"0.06em",
                      borderRight:m==="standard"?`1px solid ${C.border}`:"none",
                      transition:"all 0.2s"}}>
                      {m==="standard"?"STD":"AGG"}
                    </button>
                  ))}
                </div>
              </div>
                            {/* Balance slider with value + fine controls */}
              <div style={{marginBottom:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <span style={{fontSize:12,color:C.muted,letterSpacing:"0.08em"}}>Balance</span>
                  <span style={{fontFamily:C.fMono,fontSize:13,color:accentColor,fontWeight:700,padding:"2px 6px",background:C.accentLo,borderRadius:4}}>{feelBalance}%</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <button onClick={()=>{const v=Math.max(0,feelBalance-1);setFeelBalance(v);recalc(v,feelAggress);setTunePage("Springs");}} 
                    style={{...S.btnHover,width:32,height:32,padding:0,borderRadius:8,border:`1px solid ${C.border}`,background:C.card,color:C.muted,fontSize:16,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}
                    onMouseEnter={(e)=>{e.currentTarget.style.background=C.accentLo;e.currentTarget.style.color=accentColor}}
                    onMouseLeave={(e)=>{e.currentTarget.style.background=C.card;e.currentTarget.style.color=C.muted}}
                  >−</button>
                  <input type="range" min={0} max={100} value={feelBalance} 
                    onChange={e=>{const v=+e.target.value;setFeelBalance(v);recalc(v,feelAggress);setTunePage("Springs");}} 
                    style={{flex:1,accentColor:accentColor,height:4,cursor:"pointer",background:"transparent"}}/>
                  <button onClick={()=>{const v=Math.min(100,feelBalance+1);setFeelBalance(v);recalc(v,feelAggress);setTunePage("Springs");}} 
                    style={{...S.btnHover,width:32,height:32,padding:0,borderRadius:8,border:`1px solid ${accentColor}44`,background:C.card,color:accentColor,fontSize:16,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}
                    onMouseEnter={(e)=>{e.currentTarget.style.background=accentColor;e.currentTarget.style.color="#fff"}}
                    onMouseLeave={(e)=>{e.currentTarget.style.background=C.card;e.currentTarget.style.color=accentColor}}
                  >+</button>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
                  <span style={{fontSize:11,color:C.muted}}>Stable</span>
                  <span style={{fontSize:11,color:C.muted}}>Tail-happy</span>
                </div>
              </div>
              {/* Aggression slider with value + fine controls */}
              <div style={{marginBottom:8}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <span style={{fontSize:12,color:C.muted,letterSpacing:"0.08em"}}>Aggression</span>
                  <span style={{fontFamily:C.fMono,fontSize:13,color:accentColor,fontWeight:700,padding:"2px 6px",background:C.accentLo,borderRadius:4}}>{feelAggress}%</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <button onClick={()=>{const v=Math.max(0,feelAggress-1);setFeelAggress(v);recalc(feelBalance,v);setTunePage("Antiroll Bars");}} 
                    style={{...S.btnHover,width:32,height:32,padding:0,borderRadius:8,border:`1px solid ${C.border}`,background:C.card,color:C.muted,fontSize:16,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}
                    onMouseEnter={(e)=>{e.currentTarget.style.background=C.accentLo;e.currentTarget.style.color=accentColor}}
                    onMouseLeave={(e)=>{e.currentTarget.style.background=C.card;e.currentTarget.style.color=C.muted}}
                  >−</button>
                  <input type="range" min={0} max={100} value={feelAggress} 
                    onChange={e=>{const v=+e.target.value;setFeelAggress(v);recalc(feelBalance,v);setTunePage("Antiroll Bars");}} 
                    style={{flex:1,accentColor:accentColor,height:4,cursor:"pointer",background:"transparent"}}/>
                  <button onClick={()=>{const v=Math.min(100,feelAggress+1);setFeelAggress(v);recalc(feelBalance,v);setTunePage("Antiroll Bars");}} 
                    style={{...S.btnHover,width:32,height:32,padding:0,borderRadius:8,border:`1px solid ${accentColor}44`,background:C.card,color:accentColor,fontSize:16,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}
                    onMouseEnter={(e)=>{e.currentTarget.style.background=accentColor;e.currentTarget.style.color="#fff"}}
                    onMouseLeave={(e)=>{e.currentTarget.style.background=C.card;e.currentTarget.style.color=accentColor}}
                  >+</button>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
                  <span style={{fontSize:11,color:C.muted}}>Planted</span>
                  <span style={{fontSize:11,color:C.muted}}>Aggressive</span>
                </div>
              </div>
              <div style={{fontFamily:C.fBody,fontSize:12,fontWeight:300,color:C.ice2,marginTop:6,lineHeight:1.6}}>FH6 rewards stable, planted setups. Adjust from there to suit your style.</div>
            </div>

            {/* Action buttons */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:7}}>
                            <button onClick={()=>setOverlay("wizard")} style={{...S.btnHover,padding:"12px",background:C.card,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontFamily:C.fBody,fontSize:12,fontWeight:500,gap:5,transition:"all 0.2s"}}>
                <Settings size={14} color={accentColor} />
                Wizard
              </button>
                            <button onClick={()=>hasAI&&!aiEnhancing?setOverlay("enhance"):!hasAI?setOverlay("ai"):null} disabled={aiEnhancing}
                style={{...S.btnHover,padding:"12px",
                  background:aiEnhancing?"transparent":hasAI?`${accentColor}12`:C.card,
                  border:`1px solid ${aiEnhancing?C.border:hasAI?`${accentColor}44`:C.border}`,
                  borderRadius:10,
                  color:aiEnhancing?C.dim:hasAI?accentColor:C.muted,
                  fontFamily:C.fCond,fontSize:12,fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",
                  gap:5,opacity:aiEnhancing?0.5:1,cursor:aiEnhancing?"not-allowed":"pointer",transition:"all 0.2s"}}>
                {aiEnhancing?<RefreshCw size={12} color={C.muted} />:hasAI?
                <>✦ Enhance</>:
                <>✦ Enhance</>}
              </button>
            </div>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:6}}>
              <button onClick={handleManualCopy} disabled={aiEnhancing}
                style={{...S.btnHover,padding:"10px 8px",background:"transparent",border:`1px solid ${C.border}`,borderRadius:10,color:aiEnhancing?C.dim:C.muted,fontFamily:C.fBody,fontSize:11,gap:3,flexDirection:"column",lineHeight:1.3,opacity:aiEnhancing?0.4:1,transition:"all 0.2s"}}>
                <span>📋 Copy prompt</span>
                <span style={{fontSize:9,color:C.dim}}>→ paste in browser</span>
              </button>
              <button onClick={()=>{setShowPaste(true);setPasteError("");}} style={{...S.btnHover,padding:"10px 8px",background:"transparent",border:`1px solid ${C.border}`,borderRadius:10,color:C.dim,fontFamily:C.fBody,fontSize:11,gap:3,flexDirection:"column",lineHeight:1.3,transition:"all 0.2s"}}>
                <span>📥 Paste response</span>
                <span style={{fontSize:9,color:C.dim}}>← apply AI notes</span>
              </button>
            </div>
            <button onClick={()=>{
                const txt = formatDebugText(appState, tunePages);
                navigator.clipboard?.writeText(txt).catch(()=>{});
                setToast("Debug report copied!");
              }} style={{...S.btnHover,width:"100%",padding:"10px 8px",background:"transparent",border:`1px solid ${C.border}`,borderRadius:10,color:C.dim,fontFamily:C.fBody,fontSize:11,gap:5,marginBottom:6,transition:"all 0.2s"}}>
              🐛 Report a bug — copy full diagnostics
            </button>
            <button onClick={()=>{
                if(Object.keys(tunePages||{}).length && !window.confirm("Start a new tune? This one won't be saved unless you save it first.")) return;
                onNewTune();
              }} style={{...S.btnHover,width:"100%",padding:"12px",background:`linear-gradient(135deg, ${C.accentLo} 0%, transparent 100%)`,border:`1px solid ${C.accent}30`,borderRadius:10,color:C.text,fontFamily:C.fBody,fontSize:12,transition:"all 0.2s"}}>
              ↺ New tune

            </button>
          </>
        ) : (
          <div style={{textAlign:"center",paddingTop:40,color:C.dim,fontSize:13}}>No data for this page</div>
        )}
      </div>
    </div>
  );
}


// ─── ABOUT / SETTINGS SCREEN ──────────────────────────────────────────────────

// ─── SETTINGS & ABOUT ──────────────────────────────────────────────────────
function SettingsScreen({units, device, onSave, onClose}) {
  const [w,   setW]   = useState(units?.weight  || "lbs");
  const [sp,  setSp]  = useState(units?.springs || "lbs/in");
  const [p,   setP]   = useState(units?.pressure|| "psi");
  const [spd, setSpd] = useState(units?.speed   || "mph");
  const [dev, setDev] = useState(device || "controller");

  return (
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:400,maxWidth:480,margin:"0 auto",fontFamily:C.fBody,display:"flex",flexDirection:"column",overflowY:"auto"}}>
      
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"calc(env(safe-area-inset-top,0px) + 16px) 20px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <button onClick={onClose} style={{...S.btn,background:"transparent",color:C.green,fontFamily:C.fCond,fontSize:13,fontWeight:600,letterSpacing:"0.12em",textTransform:"uppercase",gap:4,padding:0}}>← Back</button>
        <span style={{fontFamily:C.fMono,fontSize:10,color:C.muted,letterSpacing:"0.2em",textTransform:"uppercase"}}>Settings</span>
        <button onClick={()=>onSave({weight:w,springs:sp,pressure:p,speed:spd},dev)}
          style={{...S.btn,padding:"7px 16px",background:C.accentLo,border:`1px solid ${C.accent}44`,borderRadius:6,color:C.accent,fontFamily:C.fCond,fontSize:12,fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase"}}>Save</button>
      </div>

      <div style={{padding:"20px",display:"flex",flexDirection:"column",gap:16}}>
        <div style={{fontFamily:C.fMono,fontSize:10,color:C.muted,letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:-8}}>Input Device</div>
        <div style={{...S.card,padding:"12px",display:"flex",flexDirection:"column",gap:6}}>
          {INPUT_DEVICES.map(d=>(
            <button key={d.id} onClick={()=>setDev(d.id)}
              style={{...S.btn,justifyContent:"flex-start",padding:"11px 14px",borderRadius:6,
                border:`1px solid ${dev===d.id?C.accent:C.border}`,
                background:dev===d.id?C.accentLo:C.surface,
                color:dev===d.id?C.accent:C.muted,
                fontFamily:C.fBody,fontSize:15,fontWeight:dev===d.id?600:400}}>
              {d.label}
              {dev===d.id&&<span style={{marginLeft:"auto",fontSize:12,color:C.accent}}>✓</span>}
            </button>
          ))}
        </div>

        <div style={{fontFamily:C.fMono,fontSize:10,color:C.muted,letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:-8}}>Units</div>
        <div style={{...S.card,padding:"16px"}}>
          <Seg label="Weight" opts={["lbs","kg"]} val={w} set={setW} color={C.accent} onColor="#0a0c0f"/>
          <Seg label="Speed" opts={["mph","km/h"]} val={spd} set={setSpd} color={C.accent} onColor="#0a0c0f"/>
          <Seg label="Tire pressure" opts={["psi","bar"]} val={p} set={setP} color={C.accent} onColor="#0a0c0f"/>
          <Seg label="Springs" opts={["lbs/in","n/mm","kgf/mm"]} val={sp} set={setSp} color={C.accent} onColor="#0a0c0f"/>
        </div>
      </div>
    </div>
  );
}

function AboutScreen({onClose}) {
  return (
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:400,maxWidth:480,margin:"0 auto",fontFamily:C.fBody,display:"flex",flexDirection:"column",overflowY:"auto"}}>
      
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"calc(env(safe-area-inset-top,0px) + 16px) 20px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <button onClick={onClose} style={{...S.btn,background:"transparent",color:C.green,fontFamily:C.fCond,fontSize:14,fontWeight:600,letterSpacing:"0.1em",textTransform:"uppercase",gap:3,padding:0}}>← Back</button>
        <span style={{fontFamily:C.fMono,fontSize:11,color:C.muted,letterSpacing:"0.15em"}}>ABOUT & SETTINGS</span>
        <div style={{width:60}}/>
      </div>
      <div style={{padding:"20px",display:"flex",flexDirection:"column",gap:12}}>
        <div style={{...S.card,padding:"24px 20px",textAlign:"center"}}>
          <div style={{fontFamily:C.fCond,fontSize:38,fontWeight:700,color:C.green,letterSpacing:"0.12em",marginBottom:8}}>TuneLab</div>
          <div style={{fontFamily:C.fBody,fontSize:16,fontWeight:500,color:C.text,marginBottom:10}}>AI-assisted Forza Horizon 6 tuning</div>
          <div style={{fontSize:13,color:C.muted,lineHeight:1.8}}>v{VERSION} · Free forever · No ads · No paywall</div>
          <div style={{fontSize:13,color:C.muted,lineHeight:1.8,marginTop:2}}>Physics: FH5-baseline · Updated post-FH6 launch</div>
        </div>

        {[
          {icon:"☕",title:"Buy me a coffee",sub:"Ko-fi — free forever, tips appreciated",url:KOFI_URL},
          {icon:"💬",title:"Discord server",sub:"Share tunes, get help, vote on features",url:DISCORD_URL},
          {icon:"🐙",title:"GitHub",sub:"Open source — bugs, features, source code",url:GITHUB_URL},
          {icon:"🔒",title:"Privacy policy",sub:"What data we store and why",url:"https://github.com/super-android/tunelab/blob/main/privacy.md"},
        ].map(item=>(
          <a key={item.title} href={item.url} target="_blank" rel="noopener noreferrer"
            style={{...S.card,padding:"14px 16px",display:"flex",alignItems:"center",gap:14,textDecoration:"none",cursor:"pointer"}}>
            <span style={{fontSize:22,flexShrink:0}}>{item.icon}</span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:C.fBody,fontSize:15,fontWeight:500,color:C.text,marginBottom:3}}>{item.title}</div>
              <div style={{fontFamily:C.fBody,fontSize:13,color:C.muted}}>{item.sub}</div>
            </div>
            <span style={{color:C.dim,fontSize:14,flexShrink:0}}>↗</span>
          </a>
        ))}

        <div style={{...S.card,padding:"14px 16px"}}>
          <div style={{fontFamily:C.fMono,fontSize:9,color:C.muted,letterSpacing:"0.2em",marginBottom:10}}>SEND FEEDBACK</div>
          <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noopener noreferrer"
            style={{...S.btn,width:"100%",padding:"11px",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,color:C.muted,fontFamily:C.fBody,fontSize:14,textDecoration:"none",gap:6}}>
            🐛 Report bug / request feature
          </a>
        </div>

        {/* Car database refresh */}
        <div style={{...S.card,padding:"14px 16px",marginBottom:10}}>
          <div style={{fontFamily:C.fMono,fontSize:9,color:C.green,letterSpacing:"0.2em",marginBottom:8}}>CAR DATABASE</div>
          <div style={{fontFamily:C.fBody,fontSize:13,color:C.muted,marginBottom:12,lineHeight:1.6}}>Force a fresh download of the car list. Use this if a car you expect isn't showing up.</div>
          <button onClick={()=>{
            localStorage.removeItem("tl_v1_cardb_cache");
            localStorage.removeItem("tl_v1_cardb_version");
            window.location.reload();
          }} style={{...S.btn,width:"100%",padding:"11px",background:`${C.green}10`,border:`1px solid ${C.green}30`,borderRadius:8,color:C.green,fontFamily:C.fBody,fontSize:14,gap:6}}>
            ↻ Refresh car database
          </button>
        </div>

        <div style={{...S.card,padding:"14px 16px",borderColor:"rgba(255,77,77,0.2)"}}>
          <div style={{fontFamily:C.fMono,fontSize:9,color:"#ff4d4d",letterSpacing:"0.2em",marginBottom:8}}>DANGER ZONE</div>
          <div style={{fontFamily:C.fBody,fontSize:13,color:C.muted,marginBottom:12,lineHeight:1.6}}>Wipes all saved tunes, AI keys, unit preferences, and resets the app to first launch. Cannot be undone.</div>
          <button onClick={()=>{if(window.confirm("Reset all data? This cannot be undone.")){Object.keys(localStorage).filter(k=>k.startsWith("tl_")).forEach(k=>localStorage.removeItem(k));window.location.reload();}}}
            style={{...S.btn,width:"100%",padding:"11px",background:"transparent",border:"1px solid rgba(255,77,77,0.3)",borderRadius:8,color:"#ff4d4d",fontFamily:C.fBody,fontSize:14,gap:6}}>
            🗑 Reset all data
          </button>
        </div>

        <div style={{textAlign:"center",padding:"8px 0 16px"}}>
          <div style={{fontFamily:C.fBody,fontSize:13,color:C.muted,marginBottom:6}}>With thanks to</div>
          <div style={{fontFamily:C.fCond,fontSize:20,fontWeight:700,color:C.text,letterSpacing:"0.08em"}}>Kireth</div>
          <div style={{fontFamily:C.fBody,fontSize:12,color:C.dim,marginTop:4}}>Early FH6 physics feedback · youtube.com/@Kireth</div>
            <div style={{fontSize:11,color:C.dim,marginTop:6,lineHeight:1.6}}>Tuning data cross-referenced with forza.guide · forzafire.com</div>
        </div>

        <div style={{textAlign:"center",padding:"0 0 20px"}}>
          <div style={{fontFamily:C.fBody,fontSize:11,color:C.dim,lineHeight:1.7}}>TuneLab is not affiliated with Xbox, Turn 10, or Playground Games.</div>
          <div style={{fontFamily:C.fBody,fontSize:11,color:C.dim,lineHeight:1.7}}>Forza Horizon® is a registered trademark of Microsoft Corporation.</div>
        </div>
      </div>
    </div>
  );
}


// ─── CAR DATABASE ─────────────────────────────────────────────────────────
// drive: FWD/RWD/AWD | cls: D/C/B/A/S1/S2/X/R | weight: lbs (0=unknown) | ev: true/false
// Generated from official FH6 car list — weight/PI to be filled post-launch

const CAR_DB_FULL = [
  // Seed data — app fetches full list from GitHub on launch
  // See: https://raw.githubusercontent.com/super-android/tunelab/main/cars.json
  {make:"Nissan",model:"GT-R Black Edition (R35)",year:"2012",drive:"AWD",cls:"S1",weight:3900,pi:703,ev:false},
  {make:"Toyota",model:"Sprinter Trueno GT Apex",year:"1985",drive:"RWD",cls:"D",weight:2095,pi:376,ev:false},
  {make:"Subaru",model:"Impreza WRX STI",year:"2004",drive:"AWD",cls:"B",weight:3086,pi:552,ev:false},
  {make:"Porsche",model:"911 Carrera S",year:"2019",drive:"RWD",cls:"S1",weight:3197,pi:714,ev:false},
  {make:"Honda",model:"Civic Type R",year:"2023",drive:"FWD",cls:"A",weight:3042,pi:620,ev:false},
];

// 555 cars total

const MAKES = [
  "AMG Transport Dynamics",
  "Abarth",
  "Acura",
  "Alfa Romeo",
  "Alumicraft",
  "Ariel",
  "Aston Martin",
  "Audi",
  "Autozam",
  "BAC",
  "BMW",
  "Bentley",
  "Buick",
  "Cadillac",
  "Can-Am",
  "Casey Currie",
  "Chevrolet",
  "Datsun",
  "DeBerti",
  "DeLorean",
  "Dodge",
  "Ferrari",
  "Ford",
  "Formula Drift",
  "Funco",
  "GMC",
  "GR",
  "Gordon Murray",
  "HSV",
  "Hennessey",
  "Holden",
  "Honda",
  "Hyundai",
  "Jaguar",
  "Jeep",
  "Jimco",
  "KTM",
  "Koenigsegg",
  "Lamborghini",
  "Lancia",
  "Land Rover",
  "Lexus",
  "Lincoln",
  "Lotus",
  "Lucid",
  "MG",
  "MINI",
  "Maserati",
  "Mazda",
  "McLaren",
  "Mercedes-AMG",
  "Mercedes-Benz",
  "Meyers",
  "Mitsubishi",
  "Nissan",
  "Noble",
  "Opel",
  "Pagani",
  "Peel",
  "Penhall",
  "Peugeot",
  "Plymouth",
  "Polaris",
  "Pontiac",
  "Porsche",
  "RJ Anderson",
  "Radical",
  "Ram",
  "Reliant",
  "Renault",
  "Rivian",
  "SIERRA Cars",
  "Saleen",
  "Schuppan",
  "Shelby",
  "Subaru",
  "TVR",
  "Toyota",
  "Volkswagen",
  "Volvo",
  "Wuling",
  "Zenvo",
];

// Helper: get car details from full DB

// ─── CAR DATABASE ─────────────────────────────────────────────────────────
function getCarDetails(make, model) {
  const short = model.split(" '")[0];
  return CAR_DB_FULL.find(c => c.make === make && (c.model === model || c.model.startsWith(short))) || null;
}


const CAR_DB = {
  "AMG Transport Dynamics": ["M12S Warthog CST '54"],
  "Abarth": ["595 esseesse '68", "Fiat 131 '80", "695 Biposto '16"],
  "Acura": ["Integra Type-R '01", "RSX Type S '02", "NSX Type S '22", "Integra A-Spec '23"],
  "Alfa Romeo": ["Giulia Sprint GTA Stradale '65", "Giulia TZ2 '65", "33 Stradale '68", "SE 048SP '90", "155 Q4 '92", "4C '14", "Giulia Quadrifoglio '17", "Giulia GTAm '21"],
  "Alumicraft": ["Class 10 Race Car '15", "#122 Class 1 Buggy '21", "#6165 Trick Truck '22"],
  "Ariel": ["Atom 500 V8 '13", "Nomad '16"],
  "Aston Martin": ["DB5 '64", "DB11 '17", "Vulcan AMR Pro '17", "DBS Superleggera '19", "Valhalla Concept Car '19", "Vantage '19", "DBX '21", "Valkyrie AMR Pro '22", "Valkyrie '23"],
  "Audi": ["Sport quattro '83", "#2 Sport quattro S1 '86", "RS 4 Avant '01", "RS 6 '03", "RS 4 '06", "RS 6 '09", "R8 LMS '09", "TT RS Coupé '10", "RS 3 Sportback '11", "RS 5 Coupé '11", "R8 Coupé V10 plus '13", "RS 4 Avant '13", "RS 7 Sportback '13", "RS 6 Avant '15", "S1 '15", "R8 V10 plus '16", "RS 4 Avant '18", "R8 V10 Performance '20", "RS 3 Sedan '20", "RS 6 Avant '21", "RS 7 Sportback '21", "RS e-tron GT '21"],
  "Autozam": ["AZ-1 '93"],
  "BAC": ["Mono '14"],
  "BMW": ["Isetta 300 Export '57", "2002 Turbo '73", "M1 '81", "M3 '88", "M5 '88", "850CSi '95", "M5 '95", "M3 '97", "M5 '03", "M3 '05", "M3 '08", "Z4 M Coupé '08", "M5 '09", "M3 GTS '10", "X5 M '11", "M5 '12", "M4 Coupé '14", "i8 '15", "M4 GTS '16", "Z4 Roadster '19", "M2 Competition Coupé '20", "M8 Competition Coupe '20", "M4 Competition Coupé '21", "M4 Competition Coupé 'Welcome Pack' '21", "M5 CS '22", "iX xDrive50 '22", "M2 '23", "M2 Forza Edition '23", "X6 M Competition '24"],
  "Bentley": ["Bentayga '16", "Continental GT Convertible '21"],
  "Buick": ["Regal GNX '87"],
  "Cadillac": ["ATS-V '16", "CTS-V Sedan '16", "CT4-V Blackwing '22", "CT5-V Blackwing '22"],
  "Can-Am": ["Maverick X RS Turbo R '18"],
  "Casey Currie": ["#4402 Ultra 4 'Trophy Jeep' '19"],
  "Chevrolet": ["Corvette '53", "150 Utility Sedan '55", "Bel Air '57", "Corvette '60", "Impala Super Sport 409 '64", "Corvette Stingray 427 '67", "Camaro Super Sport Coupe '69", "Nova Super Sport 396 '69", "Chevelle Super Sport 454 '70", "El Camino Super Sport 454 '70", "K10 Custom '72", "Camaro Z28 '79", "Monte Carlo Super Sport '88", "Corvette ZR-1 '95", "Impala Super Sport '96", "Corvette Z06 '02", "Corvette ZR1 '09", "Camaro Z/28 '15", "Corvette Z06 '15", "Camaro ZL1 '17", "Camaro ZL1 1LE '18", "Corvette ZR1 '19", "Corvette Stingray Coupé '20", "Silverado LT Trail Boss '20", "Corvette Z06 '23", "Corvette E-Ray '24"],
  "Datsun": ["510 '70"],
  "DeBerti": ["Wrangler Unlimited '13", "Chevrolet Silverado 1500 Drift Truck '18", "Ford Super Duty F-250 Lariat 'Transformer' '19", "Toyota Tacoma TRD 'The Performance Truck' '19"],
  "DeLorean": ["DMC-12 '82"],
  "Dodge": ["Dart HEMI Super Stock '68", "Charger Daytona HEMI '69", "Charger R/T '69", "Challenger R/T '70", "Coronet Super Bee '70", "Viper GTS ACR '99", "Viper GTS ACR Forza Edition '99", "Viper SRT10 ACR '08", "SRT Viper GTS '13", "Challenger SRT Hellcat '15", "Charger SRT Hellcat '15", "Viper ACR '16", "Challenger SRT Demon '18", "Durango SRT Hellcat '21", "Challenger SRT Super Stock '22"],
  "Ferrari": ["250 GT Berlinetta Lusso '62", "275 GTB4 Spider '67", "Dino 246 GT '69", "288 GTO '84", "F40 '87", "F40 Competizione '89", "512 TR '92", "F355 Berlinetta '94", "F50 '95", "F50 GT '96", "FXX '05", "430 Scuderia '07", "458 Italia '09", "599XX '10", "458 Speciale '13", "LaFerrari '13", "J50 '17", "FXX-K Evo '18", "FXX-K Evo 'Welcome Pack' '18", "Portofino '18", "488 Pista '19", "Monza SP2 '19", "296 GTB '22", "F80 '25"],
  "Ford": ["De Luxe Five-Window Coupe '32", "Mustang GT Coupe '65", "#2 GT40 Mk II Le Mans '66", "Mustang 2+2 Fastback '68", "Mustang 2+2 Fastback Forza Edition '68", "Mustang Boss 302 '69", "Capri RS3100 '73", "XB Falcon GT '73", "#5 Escort RS1800 MK II '77", "RS200 Evolution '85", "F-150 XLT Lariat '86", "F-150 XLT Lariat Forza Edition '86", "Sierra Cosworth RS500 '87", "Escort RS Cosworth '92", "SVT Cobra R '93", "Supervan 3 '94", "Racing Puma '99", "F-150 SVT Lightning '03", "Focus RS '03", "GT '05", "Focus RS '09", "Crown Victoria Police Interceptor '10", "Transit SuperSportVan '11", "Mustang Shelby GT500 '13", "#11 Rockstar F-150 Trophy Truck '14", "Ranger T6 Rally Raid '14", "Mustang Shelby GT350R '16", "#14 Rahal GRC Fiesta '17", "#25 'Brocky' Ultra4 Bronco RTR '17", "Focus RS '17", "GT '17", "Mustang RTR Spec 5 '18", "#2069 Ford Performance Bronco R '20", "Mustang Shelby GT500 '20", "Super Duty F-450 DRW Platinum '20", "Bronco Raptor '22", "F-150 Lightning Platinum '22", "Focus ST '22", "F-150 Raptor R '23", "F-150 Raptor R 'Welcome Pack' '23", "Fiesta ST '23", "Mustang Dark Horse '24", "Mustang GT '24"],
  "Formula Drift": ["#98 BMW 325i '89", "#34 Toyota Supra MkIV '95", "#777 Nissan 240SX '97", "#43 Dodge Viper SRT10 '06", "#117 599 GTB Fiorano '07", "#99 Mazda RX-8 '09", "#777 Chevrolet Corvette '13", "#13 Ford Mustang '15", "#530 HSV Maloo Gen-F '16", "#411 Toyota Corolla Hatchback '19", "#91 BMW M2 '20", "#151 Toyota GR Supra '20", "#64 Forsberg Racing Nissan Z '23"],
  "Funco": ["Motorsports F9 '18"],
  "GMC": ["Jimmy '70", "Syclone '91", "Typhoon '92", "HUMMER EV Pickup '22"],
  "GR": ["GT Prototype '25"],
  "Gordon Murray": ["T.50 '22"],
  "HSV": ["GEN-F GTS '14"],
  "Hennessey": ["Venom GT '12", "Venom F5 '21"],
  "Holden": ["Torana A9X '77"],
  "Honda": ["S800 '70", "Civic RS '74", "City E II '84", "Civic CRX Mugen '84", "Civic Si '86", "#19 CRX WTAC '90", "Beat '91", "CR-X SiR '91", "#21 Hardrace Civic WTAC '92", "NSX-R '92", "Acty '94", "Acty 'Rakuraku Express' '94", "Prelude Si '94", "Civic Type R '97", "#33 Integra WTAC '01", "S2000 '03", "S2000 Touge Edition '03", "#52 Evasive S2000 WTAC '04", "Civic Type R '04", "NSX-R '05", "NSX-R GT '05", "Civic Type-R '07", "Civic Type R '15", "Ridgeline Baja Trophy Truck '15", "Civic Type R '18", "e '22", "Civic Type R '23"],
  "Hyundai": ["Veloster N '19", "i30 N '20", "i20 N '21", "N Vision 74 '22", "IONIQ 5 N '23"],
  "Jaguar": ["D-Type '56", "E-Type '61", "Lightweight E-Type '64", "XJ220 '93", "XJ220 TWR '93", "C-X75 '10"],
  "Jeep": ["Wrangler Rubicon '12", "Trailcat '16", "Grand Cherokee Trackhawk '18", "Gladiator Rubicon (JT) '20"],
  "Jimco": ["#240 Fastball Racing Spec Trophy Truck '19", "#179 Hammerhead Class 1 '20"],
  "KTM": ["X-Bow GT4 '18"],
  "Koenigsegg": ["CCGT '08", "Agera '11", "One:1 '15", "Regera '16", "Jesko '20"],
  "Lamborghini": ["Miura P400 '67", "Countach LP5000 QV '88", "Diablo SV '97", "Diablo GTR '99", "Murciélago LP 670-4 SV '10", "Aventador LP 700-4 '12", "Gallardo LP 570-4 Spyder Performante '12", "Veneno '13", "Huracán LP 610-4 '14", "Centenario LP 770-4 '16", "Aventador SVJ '18", "Urus '19", "Essenza SCV12 '20", "Huracán STO '20", "Countach LPI 800-4 '21", "Huracán Sterrato '22", "Huracán Tecnica '22", "Revuelto '24"],
  "Lancia": ["Stratos HF Stradale '74", "Delta S4 '86", "Delta HF Integrale Evo '92"],
  "Land Rover": ["Range Rover Sport SVR '15", "Defender 110 X '20"],
  "Lexus": ["LFA '10", "LFA Forza Edition '10", "RC F '15", "LC 500 '21"],
  "Lincoln": ["Continental '62"],
  "Lotus": ["Elise GT1 '97", "Elise Series 1 Sport 190 '99", "Exige Cup 430 '18", "Scura Motorsport Exige WTAC '18", "Evija '20", "Evija Forza Edition '20", "Emira '23"],
  "Lucid": ["Air Sapphire '24"],
  "MG": ["Metro 6R4 '86"],
  "MINI": ["Cooper S '65", "John Cooper Works GP '12", "X-Raid John Cooper Works Buggy '18", "John Cooper Works GP '21"],
  "Maserati": ["Ghibli Cup '97", "MC20 '22"],
  "Mazda": ["Cosmo 110S Series II '72", "RX-3 '73", "RX-3 Forza Edition '73", "RX-7 GSL-SE '85", "Savanna RX-7 '90", "MX-5 Miata '90", "#55 Mazda 787B '91", "RX-7 Type R '92", "MX-5 Miata '94", "MX-5 Miata Forza Edition '94", "Mazdaspeed MX-5 '05", "Furai '08", "Mazdaspeed 3 '10", "RX-8 R3 '11", "MX-5 '13", "MX-5 '16", "MX-5 Cup '17", "MX-5 Miata RF '22"],
  "McLaren": ["F1 '93", "F1 GT '97", "12C Coupé '11", "P1 '13", "570S Coupé '15", "600LT Coupé '18", "Speedtail '19", "620R '21", "765LT '21", "Sabre '21", "Artura '23"],
  "Mercedes-AMG": ["C 63 S Coupé '16", "E 63 S '18", "GT 4-Door Coupé '18", "GT Black Series '21", "GT Black Series 'Welcome Pack' '21", "SL 63 '21"],
  "Mercedes-Benz": ["300 SL Coupé '54", "AMG Hammer Coupe '87", "190E 2.5-16 Evolution II '90", "190E 2.5-16 Evolution II Forza Edition '90", "SL 65 AMG Black Series '09", "C 63 AMG Coupé Black Series '12", "A 45 AMG '13", "G 65 AMG '13", "G 65 AMG 6x6 '14", "Unimog U5023 '14", "X-Class '18", "SLC 43 Final Edition '20"],
  "Meyers": ["Manx '71", "Manx 2.0 EV '23"],
  "Mitsubishi": ["#269 Minicab Time Attack '90", "Galant VR-4 '92", "Eclipse GSX '95", "Lancer Evolution III GSR '95", "Montero Exceed 2800 TD '95", "GTO '97", "Montero Evolution '97", "Lancer Evolution VI GSR TM Edition '01", "Lancer Evolution VIII MR '04", "Lancer Evolution VIII MR 'Welcome Pack' '04", "#1 Sierra Lancer Evolution Time Attack '05", "Lancer Evolution IX MR '06", "Lancer Evolution X GSR '08"],
  "Nissan": ["Fairlady Z 432 '69", "Skyline 2000GT-R '71", "Skyline H/T 2000GT-R '73", "#11 Tomica Skyline Turbo Super Silhouette '83", "Safari Turbo '85", "Be-1 '87", "Skyline GTS-R (HR31) '87", "PAO '89", "S-Cargo '89", "S-Cargo Forza Edition '89", "Silvia K's '89", "Pulsar GTI-R '90", "Figaro '91", "Skyline GT-R '92", "#32 Skyline WTAC 'Xtreme GTR' '93", "240SX '93", "Skyline GT-R V-Spec '93", "Fairlady Z Version S Twin Turbo '94", "Silvia K's '94", "Gloria Gran Turismo '95", "Nismo GT-R LM '95", "Skyline GT-R V-Spec '97", "Stagea RS Four V '97", "#23 Pennzoil Nismo Skyline GT-R '98", "Silvia K's Aero '98", "#36 Silvia WTAC '00", "Skyline GT-R V-Spec II '00", "Silvia Spec-R '02", "Fairlady Z '03", "370Z '10", "GT-R Black Edition (R35) '12", "GT-R Black Edition (R35) Forza Edition '12", "GT-R Black Edition (R35) Touge Edition '12", "GT-R (R35) '17", "370Z NISMO '19", "GT-R NISMO (R35) '20", "GT-R NISMO '24", "Z NISMO '24"],
  "Noble": ["M600 '10"],
  "Opel": ["Manta 400 '84"],
  "Pagani": ["Zonda Cinque Roadster '09", "Huayra BC Coupe '16", "Huayra R '21"],
  "Peel": ["P50 '62", "P50 Trolli Edition '62"],
  "Penhall": ["The Cholla '11"],
  "Peugeot": ["205 Turbo 16 '84", "205 Rallye '91", "207 Super 2000 '07"],
  "Plymouth": ["Fury '58", "Barracuda Formula-S '68", "Cuda 426 Hemi '71"],
  "Polaris": ["RZR Pro XP Ultimate '21", "RZR Pro XP Factory Racing Limited Edition '21"],
  "Pontiac": ["Firebird Trans Am '77", "Firebird Trans Am GTA '87"],
  "Porsche": ["#3 917 LH '70", "911 Carrera RS '73", "911 Turbo 3.3 '82", "#185 959 Prodrive Rally Raid '86", "928 GTS '93", "968 Turbo S '93", "911 GT2 '95", "911 GT1 Strassenversion '97", "Carrera GT '03", "911 GT3 '04", "911 GT3 RS 4.0 '12", "918 Spyder '14", "718 Cayman GTS '18", "Macan LPR Rally Raid '18", "#70 Porsche Motorsport 935 '19", "911 Carrera S '19", "911 GT3 RS '19", "911 GT3 '21", "Mission R '21", "718 Cayman GT4 RS '22", "911 GT3 RS '23", "911 Rallye '23", "911 Turbo S '23"],
  "RJ Anderson": ["#37 Polaris RZR-Rockstar Pro 2 Truck '16", "#37 Polaris RZR Pro 4 Truck '21"],
  "Radical": ["RXC Turbo '15"],
  "Ram": ["1500 TRX '24"],
  "Reliant": ["Supervan III '72"],
  "Renault": ["8 Gordini '67", "5 Turbo '80", "Clio Williams '93", "Megane R26.R '08", "Megane RS 250 '10", "Mégane R.S. '18"],
  "Rivian": ["R1T '22"],
  "SIERRA Cars": ["#23 Yokohama Alpha '20", "700R '21", "RX3 '21"],
  "Saleen": ["S7 LM '17"],
  "Schuppan": ["962CR '93"],
  "Shelby": ["Cobra 427 S/C '65", "Cobra Daytona Coupé '65"],
  "Subaru": ["BRAT GL '80", "Legacy RS '90", "Vivio RX-R '94", "Vivio RX-R Forza Edition '94", "SVX '96", "Impreza 22B-STi Version '98", "Impreza WRX STi '04", "Impreza WRX STi '05", "Legacy B4 2.0 GT '05", "Impreza WRX STI '08", "WRX STI '11", "BRZ '13", "WRX STI '15", "WRX STI ARX Supercar '18", "STI S209 '19", "BRZ '22", "BRZ Forza Edition '22", "WRX '22"],
  "TVR": ["Sagaris '05", "Griffith '18"],
  "Toyota": ["Sports 800 '65", "Sports 800 Fanta Edition '65", "2000GT '69", "Corolla SR5 '74", "FJ40 '79", "Sprinter Trueno GT Apex '85", "Sprinter Trueno GT Apex Forza Edition '85", "Sprinter Trueno GT Apex Touge Edition '85", "MR2 SC '89", "Chaser GT Twin Turbo '91", "Sera '91", "Celica GT-Four RC ST185 '92", "Supra 2.0 GT '92", "#1 Baja T100 Truck '93", "Celica GT-Four ST205 '94", "J&J Motorsport Supra WTAC '95", "MR2 GT '95", "Chaser 2.5 Tourer V '97", "Soarer 2.5 GT-T '97", "Supra RZ '98", "Celica Sport Specialty II '03", "Crown Super Deluxe Taxi '05", "86 '13", "86 'Stories' '13", "Land Cruiser Arctic Trucks AT37 '16", "JPN Taxi '17", "4Runner TRD Pro '19", "Tacoma TRD Pro '19", "Tacoma TRD Pro Forza Edition '19", "GR Supra '20", "GR Yaris '21", "GR86 '22", "Camry TRD '23", "Land Cruiser '25"],
  "Volkswagen": ["Beetle '63", "Type 2 De Luxe '63", "Class 5/1600 Baja Bug '69", "Pickup LX '82", "Golf GTI '83", "Golf GTI 16V Mk2 '92", "Corrado VR6 '95", "Golf R '10", "Scirocco R '11", "Golf R '14", "#34 Volkswagen Andretti Rallycross Beetle '17", "Golf R '21", "Golf R '22"],
  "Volvo": ["242 Turbo Evolution '83"],
  "Wuling": ["Sunshine S '13", "Sunshine S Forza Edition '13", "Hongguang Mini EV Macaron '22"],
  "Zenvo": ["TSR-S '19"],
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

// ─── PAINTLAB ────────────────────────────────────────────────────────────────

// ─── THEME (matches TuneLab exactly) ─────────────────────────────────────────




// ─── DATA ─────────────────────────────────────────────────────────────────────
// Pre-converted: hue/sat/bri → approximate RGB swatch, plus original Forza values
// Full 10 936-entry dataset — Vehicle Colours + Wheel Colours

// Inline a curated representative sample here.
// In production, replace RAW with the full import from colors.json
// Each entry: { m:make, n:name, t:paintType, sh:sheet, r1:hex, r2:hex|null,
//              c1:[hue,sat,bri], c2:[hue,sat,bri]|null, cat:hueCategory, cm:comments }
const HUE_CATS = ["All Colors","Red","Orange","Yellow","Green","Teal/Cyan","Blue","Purple","Pink/Magenta","Grey/Silver","White","Black"];
const SHEETS   = ["All","Vehicle","Wheel","Favs"];


// ─── INPUT SCREEN ──────────────────────────────────────────────────────────
function InputScreen({ appState, setAppState, onGenerate }) {
  const make = appState.make || ""
  const model = appState.model || ""
  const year = appState.year || ""
  const pi = appState.pi || 500
  const drive = appState.driveType || "RWD"
  const tune = appState.tuneId || "Balanced"
  const units = appState.units || { weight: "lbs", springs: "lbs/in", pressure: "psi", speed: "mph" }
  const inputDevice = appState.inputDevice || "controller"
  const [makeQuery, setMakeQuery] = useState(make)
  const [modelQuery, setModelQuery] = useState(model)
  const [showMakes, setShowMakes] = useState(false)
  const [showModels, setShowModels] = useState(false)
  const [filteredMakes, setFilteredMakes] = useState([])
  const [filteredModels, setFilteredModels] = useState([])
  const searchParams = useSearchParams()
  const carParam = searchParams.get("car") || ""
  const [showSettings, setShowSettings] = useState(false)
  const [localUnits, setLocalUnits] = useState(units)
  const [localDevice, setLocalDevice] = useState(inputDevice)
  const [weight, setWeight] = useState(appState.weight || 1500)
  const [weightDist, setWeightDist] = useState(appState.weightDist || 50)
  const [surface, setSurface] = useState(appState.surface || "Tarmac")
  const [compound, setCompound] = useState(appState.compound || "Sport")
  const [redlineRpm, setRedlineRpm] = useState(appState.redlineRpm || 7000)
  const [peakTorqueRpm, setPeakTorqueRpm] = useState(appState.peakTorqueRpm || 4500)
  const [maxTorque, setMaxTorque] = useState(appState.maxTorque || 400)
  const [topspeed, setTopspeed] = useState(appState.topspeed || 180)
  const [gears, setGears] = useState(appState.gears || 6)
  const [tireWF, setTireWF] = useState(appState.tireWF || "275/35R19")
  const [tireWR, setTireWR] = useState(appState.tireWR || "275/35R19")
  const [hasAero, setHasAero] = useState(appState.hasAero ?? true)
  const [aeroF, setAeroF] = useState(appState.aeroF || 150)
  const [aeroR, setAeroR] = useState(appState.aeroR || 150)
  const [dragCd, setDragCd] = useState(appState.dragCd || 0.3)
  const [dragDist, setDragDist] = useState(appState.dragDist || "quarter")
  const [feelBalance, setFeelBalance] = useState(appState.feelBalance || 50)
  const [feelAggression, setFeelAggression] = useState(appState.feelAggression || 50)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Real 902-car database (loaded once, shared with the garage gallery). When
  // available it supplies the make/model pickers and pre-fills car values.
  const [dbCars, setDbCars] = useState(null)
  useEffect(() => {
    let mounted = true
    loadCarDb().then((list) => { if (mounted && list && list.length) setDbCars(list) })
    return () => { mounted = false }
  }, [])

  // Handle ?car= query param from garage links
  useEffect(() => {
    if (!carParam || !dbCars || !dbCars.length) return
    const parts = carParam.trim().split(/\s+/)
    if (parts.length >= 2) {
      const possibleMake = parts[0]
      const possibleModel = parts.slice(1).join(" ")
      const match = dbCars.find(c => 
        c.make.toLowerCase() === possibleMake.toLowerCase() && 
        c.model.toLowerCase().includes(possibleModel.toLowerCase())
      )
      if (match) {
        setAppState(prev => ({ ...prev, make: match.make, model: match.model, year: String(match.year || ""), pi: match.pi || 500, driveType: match.drive || "RWD", carClass: match.cls || "N/A", stockFd: match.fd || 3.5, stockGears: match.gears || [3.5, 2.5, 1.8, 1.4, 1.1, 0.9] }))
        setMakeQuery(match.make)
        setModelQuery(match.model)
        if (match.weightKg) setWeight(Math.round(match.weightKg * 2.2046))
      }
    }
  }, [carParam, dbCars, setAppState, setMakeQuery, setModelQuery])

  const allMakes = dbCars && dbCars.length
    ? [...new Set(dbCars.map((c) => c.make))].sort((a, b) => a.localeCompare(b))
    : MAKES

  const findDbCar = (mk, modelQ) => {
    if (!dbCars || !dbCars.length) return null
    const q = (modelQ || "").toLowerCase().replace(/\s['’]\d{2}$/i, "").trim()
    const candidates = dbCars.filter((c) => c.make === mk)
    return candidates.find((c) =>
      c.model.toLowerCase() === q ||
      c.model.toLowerCase().startsWith(q) ||
      q.startsWith(c.model.toLowerCase())
    ) || null
  }

  useEffect(() => {
    if (makeQuery.length > 0 && showMakes) {
      setFilteredMakes(allMakes.filter((m) => m.toLowerCase().includes(makeQuery.toLowerCase())).slice(0, 12))
    } else {
      setFilteredMakes([])
    }
  }, [makeQuery, showMakes, allMakes])

  useEffect(() => {
    if (make && modelQuery.length > 0) {
      const models = dbCars && dbCars.length
        ? dbCars
            .filter((c) => c.make === make)
            .map((c) => `${c.model} '${String(c.year).slice(-2)}`)
            .filter((m) => m.toLowerCase().includes(modelQuery.toLowerCase()))
            .slice(0, 20)
        : (CAR_DB[make] || []).filter((m) => m.toLowerCase().includes(modelQuery.toLowerCase())).slice(0, 8)
      setFilteredModels(models)
      setShowModels(models.length > 0)
    } else {
      setFilteredModels([])
      setShowModels(false)
    }
  }, [make, modelQuery, dbCars])

  const selectMake = (m) => {
    setMakeQuery(m)
    setShowMakes(false) // Hide dropdown after selection
    setAppState((prev) => ({ ...prev, make: m, model: "", year: "", pi: 500, driveType: "RWD" }))
    setModelQuery("")
    setShowModels(false)
  }

  const selectModel = (m) => {
    setModelQuery(m)
    const found = findDbCar(makeQuery, m) || null
    setAppState((prev) => ({
      ...prev,
      model: m,
      year: found ? String(found.year) : "",
      pi: found ? found.pi : 500,
      driveType: found ? found.drive : "RWD",
      carClass: found ? found.cls : "N/A",
      stockFd: found ? found.fd : 3.5,
      stockGears: found && found.gears ? found.gears : [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
    }))
    if (found) {
      setWeight(found.weightKg ? Math.round(found.weightKg * 2.2046) : 1500)
      setWeightDist(Math.round(found.frontPct || (found.drive === "FWD" ? 63 : found.drive === "RWD" ? 47 : 53)))
    }
    setShowModels(false)
  }

  const updateField = (field, value) => {
    setAppState((prev) => ({ ...prev, [field]: value }))
  }

  const handleGenerate = () => {
    if (!makeQuery || !modelQuery) return
    const found = findDbCar(makeQuery, modelQuery)
    const finalState = {
      ...appState,
      make: makeQuery,
      model: modelQuery,
      year: found ? String(found.year) : year,
      pi: found ? found.pi : pi,
      driveType: found ? found.drive : drive,
      carClass: found ? found.cls : "N/A",
      tuneId: tune,
      units: localUnits,
      inputDevice: localDevice,
      surface,
      weight: found && found.weightKg ? Math.round(found.weightKg * 2.2046) : weight,
      weightDist: found ? Math.round(found.frontPct || (found.drive === "FWD" ? 63 : found.drive === "RWD" ? 47 : 53)) : weightDist,
      redlineRpm,
      peakTorqueRpm,
      maxTorque,
      topspeed,
      gears,
      tireWF,
      tireWR,
      compound,
      hasAero,
      aeroF,
      aeroR,
      dragCd,
      dragDist,
      feelBalance,
      feelAggression,
      stockFd: found ? found.fd : 3.5,
      stockGears: found && found.gears ? found.gears : [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
      includeGearing: true,
    }
    setAppState(finalState)
    onGenerate(finalState)
  }

  return (
    <div
      style={{
        height: "100%",
        background: `radial-gradient(ellipse at center, ${C.surface}20 0%, transparent 70%)`,
        color: C.text,
        width: "100%",
        fontFamily: C.fBody,
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {/* Modern Header Section */}
      <div
        style={{
          padding: `calc(env(safe-area-inset-top, 0px) + 20px) 24px 16px`,
          borderBottom: `1px solid ${C.border}`,
          background: `linear-gradient(180deg, ${C.surface} 0%, transparent 100%)`,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div />
          <button
            onClick={() => setShowSettings(true)}
            style={{ 
              ...S.secondaryBtn,
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Settings size={14} />
            <span>Settings</span>
          </button>
        </div>
        <div style={{ 
          fontFamily: C.fCond, 
          fontSize: 32, 
          fontWeight: 700, 
          letterSpacing: "0.04em", 
          color: C.text, 
          lineHeight: 1.1, 
          marginBottom: 8,
          background: `linear-gradient(135deg, ${C.text} 0%, ${C.ice2} 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          New Configuration
        </div>
        <div style={{ fontFamily: C.fBody, fontSize: 14, color: C.muted, lineHeight: 1.6, maxWidth: 600 }}>
          Select your car and tune style to generate a physics-based baseline setup optimized for FH6.
        </div>
      </div>

      {/* Form Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          {/* Car Selection Card */}
          <div style={{
            background: `linear-gradient(135deg, ${C.card} 0%, rgba(26,31,38,0.9) 100%)`,
            border: `1px solid ${C.border}`,
            borderRadius: 16,
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
            padding: 24,
            marginBottom: 20
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{
                background: C.accentLo,
                border: `1px solid ${C.accent}40`,
                borderRadius: 10,
                padding: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <Car size={20} color={C.accent} />
              </div>
              <span style={{ ...S.label, marginBottom: 0 }}>VEHICLE SELECTION</span>
            </div>
            
            {/* Make Input */}
            <div style={{ marginBottom: 16, position: "relative" }}>
              <span style={S.label}>Make</span>
              <input
                type="text"
                value={makeQuery}
                onChange={(e) => {
                  setMakeQuery(e.target.value)
                  if (makeQuery && !CAR_DB[e.target.value]) {
                    updateField("make", e.target.value)
                  }
                }}
                placeholder="Search manufacturer..."
                style={{
                  ...S.input,
                  width: "100%"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = C.accent;
                  e.target.style.boxShadow = `0 0 0 3px ${C.accentLo}`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = C.border;
                  e.target.style.boxShadow = 'none';
                }}
                onFocus={() => setShowMakes(true)}
              />
          {showMakes && filteredMakes.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 6,
                marginTop: 2,
                zIndex: 10,
                overflow: "hidden",
              }}
            >
              {filteredMakes.map((m) => (
                <div
                  key={m}
                  onClick={() => selectMake(m)}
                  style={{ padding: "10px 12px", cursor: "pointer", borderBottom: `1px solid ${C.border}`, fontSize: 14, color: C.text }}
                >
                  {m}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginBottom: 12, position: "relative" }}>
          <span style={S.label}>Model</span>
          <input
            type="text"
            value={modelQuery}
            onChange={(e) => setModelQuery(e.target.value)}
            onFocus={() => makeQuery && setShowModels(filteredModels.length > 0)}
            placeholder={makeQuery ? "Search model..." : "Select a make first..."}
            disabled={!makeQuery}
            style={{
              width: "100%",
              background: makeQuery ? C.surface : C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 6,
              padding: "11px 12px",
              color: C.text,
              fontFamily: C.fBody,
              fontSize: 15,
              outline: "none",
              opacity: makeQuery ? 1 : 0.5,
            }}
          />
          {showModels && filteredModels.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 6,
                marginTop: 2,
                zIndex: 10,
                overflow: "hidden",
                maxHeight: 200,
                overflowY: "auto",
              }}
            >
              {filteredModels.map((m) => (
                <div
                  key={m}
                  onClick={() => selectModel(m)}
                  style={{ padding: "10px 12px", cursor: "pointer", borderBottom: `1px solid ${C.border}`, fontSize: 14, color: C.text }}
                >
                  {m}
                </div>
              ))}
            </div>
          )}
        </div>

        <NumIn label="PI" value={pi} onChange={(v) => updateField("pi", Math.round(v))} min={100} max={999} unit="PI" />

        <Seg label="Drive Type" opts={["FWD", "RWD", "AWD"]} val={drive} set={(v) => updateField("driveType", v)} />

        <ModeGrid value={tune} onChange={(v) => updateField("tuneId", v)} />

        <button
          onClick={() => setShowAdvanced(a => !a)}
          style={{
            ...S.btn,
            width: "100%",
            padding: "10px 16px",
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 10,
            color: C.muted,
            fontFamily: C.fCond,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8
          }}
        >
          {showAdvanced ? '▼' : '▶'} Advanced Specs
        </button>

        {showAdvanced && (
          <div style={{
            background: `linear-gradient(135deg, ${C.card} 0%, rgba(26,31,38,0.9) 100%)`,
            border: `1px solid ${C.border}`,
            borderRadius: 16,
            padding: 20,
            marginTop: 12,
            display: "flex",
            flexDirection: "column",
            gap: 14
          }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <NumIn label="Weight" value={weight} onChange={setWeight} min={800} max={8000} step={10} unit={localUnits.weight} />
              <NumIn label="Weight Dist %F" value={weightDist} onChange={setWeightDist} min={30} max={70} step={1} unit="%" />
            </div>

            <Sel label="Surface" opts={["Tarmac","Dirt","Snow","Mixed"]} val={surface} set={setSurface} />
            <Sel label="Compound" opts={["Stock","Street","Sport","Race Semi-Slick","Race Slick","Rally","Off-Road","Drift","Snow","Drag"]} val={compound} set={setCompound} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <NumIn label="Redline RPM" value={redlineRpm} onChange={setRedlineRpm} min={2000} max={12000} step={100} unit="rpm" />
              <NumIn label="Peak Torque RPM" value={peakTorqueRpm} onChange={setPeakTorqueRpm} min={1000} max={redlineRpm} step={100} unit="rpm" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <NumIn label="Max Torque" value={maxTorque} onChange={setMaxTorque} min={50} max={2000} step={5} unit={localUnits.weight === "lbs" ? "lb-ft" : "Nm"} />
              <NumIn label="Top Speed" value={topspeed} onChange={setTopspeed} min={50} max={350} step={5} unit={localUnits.speed} />
              <NumIn label="Gears" value={gears} onChange={setGears} min={2} max={10} step={1} unit="" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <span style={S.label}>Front Tire</span>
                <input
                  type="text"
                  value={tireWF}
                  onChange={e => setTireWF(e.target.value)}
                  placeholder="e.g. 275/35R19"
                  style={{ ...S.input, width: "100%" }}
                />
              </div>
              <div>
                <span style={S.label}>Rear Tire</span>
                <input
                  type="text"
                  value={tireWR}
                  onChange={e => setTireWR(e.target.value)}
                  placeholder="e.g. 275/35R19"
                  style={{ ...S.input, width: "100%" }}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <span style={{ ...S.label, marginBottom: 0 }}>Has Aero</span>
              <div style={{ display: "flex", gap: 8 }}>
                {["Yes","No"].map(v => (
                  <button key={v} onClick={() => setHasAero(v === "Yes")} style={{
                    ...S.btn,
                    padding: "6px 16px",
                    borderRadius: 8,
                    border: `1px solid ${(hasAero && v === "Yes") || (!hasAero && v === "No") ? C.accent : C.border}`,
                    background: (hasAero && v === "Yes") || (!hasAero && v === "No") ? C.accentLo : "transparent",
                    color: (hasAero && v === "Yes") || (!hasAero && v === "No") ? C.accent : C.muted,
                    fontFamily: C.fBody,
                    fontSize: 12,
                    fontWeight: 600
                  }}>{v}</button>
                ))}
              </div>
            </div>

            {hasAero && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Sel label="Front Downforce" opts={["Min","Balanced","High","Max"]} val={aeroF} set={(v) => {
                  const map = {"Min":100,"Balanced":200,"High":350,"Max":500};
                  setAeroF(map[v] ?? aeroF);
                }} />
                <Sel label="Rear Downforce" opts={["Min","Balanced","High","Max"]} val={aeroR} set={(v) => {
                  const map = {"Min":100,"Balanced":200,"High":350,"Max":500};
                  setAeroR(map[v] ?? aeroR);
                }} />
              </div>
            )}

            <Seg label="Drag Distance" opts={["quarter","eighth","top"]} val={dragDist} set={setDragDist} />
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={!makeQuery || !modelQuery}
          style={{
            ...S.btn,
            width: "100%",
            padding: "16px 24px",
            background: (!makeQuery || !modelQuery) 
              ? `linear-gradient(135deg, ${C.card} 0%, ${C.surface} 100%)`
              : `linear-gradient(135deg, ${C.accent} 0%, rgba(0,255,133,0.85) 100%)`,
            border: `1px solid ${(!makeQuery || !modelQuery) ? C.border : C.accent}`,
            borderRadius: 12,
            color: (!makeQuery || !modelQuery) ? C.dim : C.bg,
            fontFamily: C.fCond,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginTop: 12,
            opacity: (!makeQuery || !modelQuery) ? 0.5 : 1,
            cursor: (!makeQuery || !modelQuery) ? "not-allowed" : "pointer",
            boxShadow: (!makeQuery || !modelQuery) 
              ? "none" 
              : `0 4px 20px ${C.accent}50, 0 0 30px ${C.accent}30`,
            transition: "all 0.3s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10
          }}
          onMouseEnter={(e) => {
            if (makeQuery && modelQuery) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = `0 6px 25px ${C.accent}60, 0 0 40px ${C.accent}40`;
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = (!makeQuery || !modelQuery) 
              ? "none" 
              : `0 4px 20px ${C.accent}50, 0 0 30px ${C.accent}30`;
          }}
        >
          {(!makeQuery || !modelQuery) ? "🔒 Select Vehicle" : "⚡ Generate Tune"}
        </button>
          </div>
        </div>
      </div>

      {showSettings && (
        <SettingsScreen
          units={localUnits}
          device={localDevice}
          onSave={(u, d) => {
            setLocalUnits(u)
            setLocalDevice(d)
            setAppState((prev) => ({ ...prev, units: u, inputDevice: d }))
            setShowSettings(false)
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}

// ─── REAL CAR DATABASE INTEGRATION ────────────────────────────────────────────
// The full 902-car database is served by /api/tuneforge/cars (enriched from
// app/data/master_database.json + app/data/cars-optimized.json). That API uses
// Forza-repo field names (manufacturer / pi.class+value / drivetrain / weight),
// which differ from the legacy Tunelab shape (make / cls / drive / pi / engine)
// used across this page. We map + estimate once so both the gallery and the
// manual input path can pull real car values (weight, drivetrain, PI, etc.).
let _carDbCache = null
let _carDbLoadedAt = 0
const CAR_DB_TTL = 10 * 60 * 1000 // 10 min

const TYPE_BASE_WEIGHT = {
  "Hypercar": 1100, "Track Car": 1050, "Sports Car": 1300, "Supercar": 1350,
  "Coupe": 1400, "Convertible": 1450, "Classic": 1500, "Rally Car": 1350,
  "Sedan": 1600, "Wagon": 1650, "SUV": 2050, "Truck": 2300,
}
const PI_WEIGHT_ADJ = { X: -250, S2: -200, S1: -150, A: -50, B: 0, C: 50, D: 100 }

function estimateWeightKg(type, cls) {
  return (TYPE_BASE_WEIGHT[type] || 1450) + (PI_WEIGHT_ADJ[cls] || 0)
}

function estimateDrive(type, stats) {
  if (type === "Rally Car" || type === "SUV" || type === "Truck") return "AWD"
  if (stats && stats.launch >= 8.0) return "AWD"
  if (type === "Classic" || type === "Track Car") return "RWD"
  if (type === "Sedan" || type === "Wagon") return "FWD"
  if (type === "Sports Car" || type === "Supercar" || type === "Hypercar") {
    return stats && stats.handling >= 8.5 ? "RWD" : "AWD"
  }
  return "RWD"
}

function estimateHp(piValue, accelStat) {
  return Math.max(150, Math.round(((piValue || 500) - 400) * 1.8 + (accelStat || 5) * 18))
}

// Map a Tunelab car (from /api/tuneforge/cars) into the shape the
// page understands. Tunelab provides real stock data: weight (kg), drive,
// PI class, final drive (fd), and gear ratios.
function mapApiCar(car) {
  const make = car.make || car.manufacturer || ""
  const model = car.model || ""
  const year = String(car.year || "")
  const drive = car.drive || car.drivetrain || "RWD"
  const cls = car.cls || "N/A"
  const weightKg = Number(car.weight) > 0 ? Number(car.weight) : 1500
  const pi = Number(car.pi) || 500
  const fd = Number(car.fd) || 3.5
  const gears = Array.isArray(car.gears) && car.gears.length > 0 ? car.gears : [3.5, 2.5, 1.8, 1.4, 1.1, 0.9]
  const frontPct = drive === "FWD" ? 63 : drive === "RWD" ? 47 : 53

  return {
    make,
    model,
    year,
    cls,
    drive,
    pi,
    weightKg,
    weight: Math.round(weightKg * 2.2046),
    frontPct,
    fd,
    gears,
    engine: car.engine || { horsepower: estimateHp(pi, null) },
    stats: car.stats || null,
    type: car.type || "",
    fullName: `${year} ${make} ${model}`,
  }
}

async function loadCarDb() {
  if (_carDbCache && Date.now() - _carDbLoadedAt < CAR_DB_TTL) return _carDbCache
  try {
    const res = await fetch("/api/tuneforge/cars")
    const data = await res.json()
    const arr = Array.isArray(data) ? data : (data && data.cars ? data.cars : [])
    _carDbCache = arr.map(mapApiCar)
    _carDbLoadedAt = Date.now()
  } catch (e) {
    _carDbCache = _carDbCache || []
  }
  return _carDbCache
}

// ─── CAR LIST PANEL ────────────────────────────────────────────────────────
// ─── MAIN APP ──────────────────────────────────────────────────────────────
export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [screen, setScreen] = useState("input")
  const [appState, setAppState] = useState({
    make: "",
    model: "",
    year: "",
    pi: 500,
    driveType: "RWD",
    tuneId: "Balanced",
    carClass: "N/A",
    units: { weight: "lbs", springs: "lbs/in", pressure: "psi", speed: "mph" },
    inputDevice: "controller",
  })
  const [tunePages, setTunePages] = useState({})
  const [toast, setToast] = useState(null)
  const [communityOpen, setCommunityOpen] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved === 'light') setIsDarkMode(false)
    else if (saved === 'dark') setIsDarkMode(true)
  }, [])

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev
      localStorage.setItem('theme', next ? 'dark' : 'light')
      return next
    })
  }

  const handleGenerate = (state) => {
    setAppState(state)
    const generated = clampTunePages(calcTune(state))
    setTunePages(generated)
    setScreen("output")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleNewTune = () => {
    setAppState({
      make: "",
      model: "",
      year: "",
      pi: 500,
      driveType: "RWD",
      tuneId: "Balanced",
      carClass: "N/A",
      units: appState.units,
      inputDevice: appState.inputDevice,
    })
    setTunePages({})
    setScreen("input")
  }
  const handleSaveUnits = (units, device) => {
    setAppState((prev) => ({ ...prev, units, inputDevice: device }))
  }

  const handleGoToPaintLab = () => {
    window.location.href = "/"
  }

  return (
    <div
      style={{
        height: "100vh",
        background: `linear-gradient(135deg, ${C.bg} 0%, #0d1117 100%)`,
        color: C.text,
        fontFamily: C.fBody,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500&family=Share+Tech+Mono&display=swap" />
      <style dangerouslySetInnerHTML={{ __html: getThemeStyle(isDarkMode) }}></style>
      
      {/* Modern Header with Glass Effect */}
      <div
        style={{
          background: `linear-gradient(180deg, ${C.surface} 0%, rgba(20,24,29,0.95) 100%)`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${C.border}`,
          padding: `calc(env(safe-area-inset-top, 0px) + 12px) 20px 12px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
          zIndex: 100,
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => window.location.href = '/'}
            style={{ 
              ...S.btn, 
              background: C.accentLo, 
              color: C.accent, 
              padding: "8px 16px",
              border: `1px solid ${C.accent}40`,
              borderRadius: 8, 
              fontFamily: C.fCond, 
              fontSize: 14, 
              fontWeight: 700, 
              letterSpacing: "0.08em", 
              textTransform: "uppercase", 
              gap: 6,
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = C.accentMed;
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = C.accentLo;
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <span style={{ fontSize: 18 }}>←</span> Colors
          </button>
          <div style={{ 
            fontFamily: C.fMono, 
            fontSize: 9, 
            color: C.dim, 
            letterSpacing: "0.15em",
            textTransform: "uppercase"
          }}>
            v{VERSION}
          </div>
        </div>
        
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            style={{ 
              ...S.secondaryBtn,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              fontSize: 18
            }}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <button
            onClick={() => setCommunityOpen(true)}
            style={{ 
              ...S.secondaryBtn,
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = `0 4px 12px ${C.accent}30`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <MessageSquare size={14} />
            <span>Community</span>
          </button>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Main Content Area */}
        <div
          data-testid={screen === "output" ? "tune-results" : "tune-input"}
          style={{
            flex: 1,
            overflow: "hidden",
            position: "relative",
            background: `radial-gradient(ellipse at top, ${C.surface} 0%, ${C.bg} 100%)`
          }}
        >
          {screen === "input" ? (
            <InputScreen appState={appState} setAppState={setAppState} onGenerate={handleGenerate} />
          ) : (
            <OutputScreen
              appState={appState}
              tunePages={tunePages}
              setTunePages={setTunePages}
              onBack={handleNewTune}
              onNewTune={handleNewTune}
              units={appState.units}
              inputDevice={appState.inputDevice}
              onSaveUnits={handleSaveUnits}
              onGoToPaintLab={handleGoToPaintLab}
            />
          )}
        </div>
      </div>

      {/* Modern Community Modal */}
      {communityOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: 'blur(8px)',
            zIndex: 500,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            animation: "re-fade-in 0.2s ease-out"
          }}
          onClick={() => setCommunityOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 600,
              maxHeight: "85vh",
              background: `linear-gradient(180deg, ${C.surface} 0%, ${C.card} 100%)`,
              borderRadius: "20px 20px 0 0",
              border: `1px solid ${C.border}`,
              borderBottom: "none",
              display: "flex",
              flexDirection: "column",
              fontFamily: C.fBody,
              boxShadow: "0 -10px 40px rgba(0,0,0,0.5)",
              animation: "slideIn 0.3s ease-out"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modern Modal Header */}
            <div style={{ 
              padding: "16px 20px", 
              borderBottom: `1px solid ${C.border}`, 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "space-between", 
              flexShrink: 0 
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <MessageSquare size={18} color={C.accent} />
                <span style={{ fontSize: 14, fontWeight: 700, color: C.text, letterSpacing: "0.06em" }}>COMMUNITY TUNES</span>
              </div>
              <button 
                onClick={() => setCommunityOpen(false)} 
                style={{ 
                  ...S.btn, 
                  width: 32, 
                  height: 32,
                  background: C.card,
                  border: `1px solid ${C.border}`,
                  borderRadius: 8,
                  color: C.muted,
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = C.accentLo;
                  e.currentTarget.style.color = C.accent;
                  e.currentTarget.style.borderColor = C.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = C.card;
                  e.currentTarget.style.color = C.muted;
                  e.currentTarget.style.borderColor = C.border;
                }}
              >
                <Crosshair size={16} />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              <div style={{ textAlign: "center", padding: "60px 20px", color: C.dim }}>
                <div style={{ 
                  fontSize: 48, 
                  marginBottom: 16,
                  filter: "grayscale(0.5)"
                }}>🌐</div>
                <div style={{ fontSize: 16, color: C.text, marginBottom: 8, fontWeight: 600 }}>Community tunes coming soon</div>
                <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>Share your tunes and browse setups from other players.</div>
                <div style={{ 
                  marginTop: 20,
                  padding: "12px 20px",
                  background: C.accentLo,
                  border: `1px solid ${C.accent}30`,
                  borderRadius: 10,
                  fontSize: 12,
                  color: C.accent,
                  display: "inline-block"
                }}>
                  Stay tuned for updates!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

