// @ts-nocheck
'use client'

import React, { useState, useEffect, useCallback, useRef, Component, useMemo, Suspense } from "react"
import {
  Settings,
  RefreshCw,
  Sparkles,
  Car,
  Wind,
  MessageSquare,
  Lightbulb,
  Upload,
  Scale
} from 'lucide-react'
// FH6 in-game slider limits -- guarantees generated tunes stay enterable.
import { clampTuneRecord } from "../../lib/utils/tuneLimits"
import { calcTune as calcTuneEngine, PHYSICS } from "../../lib/utils/tune-engine"
import { getDefaultTransmission, type TransmissionSpec } from "../../lib/utils/transmissionEstimates"
import { fetchCarData, findCar } from "../../lib/utils/carDataCache"
import { useSearchParams } from "next/navigation"
import { PaintLabScreen, PaintLabErrorBoundary } from "./PaintLab"
import { getThemeStyle } from "../../lib/utils/themeStyles"
import TokyoBackground from "../../components/backgrounds/TokyoBackground"
import { getSecureAssetUrl } from "../../lib/utils/assetProtection"
import GearRatioCalculator, { type GearRatioState } from "./components/GearRatioCalculator"
import GearLadderChart from "./components/GearLadderChart"
import ShiftPointVisualizer from "./components/ShiftPointVisualizer"
import BalanceReadout from "./components/BalanceReadout"
import ShareCodeModal from "./components/ShareCodeModal"
import { decodeShareCode } from "../../lib/utils/shareCode"
import CoTunerPanel from "./components/CoTunerPanel"
import TirePresetSelector from "./components/TirePresetSelector"
import DifferentialVisualizer from "./components/DifferentialVisualizer"
import SuspensionDiagnosticPanel from "./components/SuspensionDiagnosticPanel"
import TuneCheckPanel from "./components/TuneCheckPanel"
import ShortcutHelp from "./components/ShortcutHelp"
import useTuneShortcuts from "../../hooks/useTuneShortcuts"
import {
  convertSpringRate,
  formatSpringRate,
  clampSpringRate,
  tuneDisplayToLbPerIn,
  readStoredSpringUnit,
  storeSpringUnit,
} from "../../lib/utils/springUnits"
import { useTirePresets } from "../../hooks/useTirePresets"
import { barToPsi, formatTirePressureWithUnit } from "../../lib/utils/pressureUnits"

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

const TIRE_FRONT_RE = /^front\s*(tire\s*)?pressure/i;
const TIRE_REAR_RE = /^rear\s*(tire\s*)?pressure/i;
const TIRE_COMPOUND_RE = /^compound/i;
// Only these tune modes have a matching preset discipline -- Balanced, Touge and
// Wangan have none, so the selector falls back to showing every preset.
const TIRE_PRESET_TUNE_TYPES = ["Race","Drift","Drag","Rain","Rally"];
const tireNumber = v => { const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")); return Number.isFinite(n) ? n : NaN; };
const pressureToPsi = (v, unit) => unit === "bar" ? barToPsi(v) : v;
const roundTenths = v => Math.round(v * 10) / 10;

const TUNE_PAGES = ["Tires", "Gearing", "Alignment", "Antiroll Bars", "Springs", "Damping", "Aero", "Differential", "Brake", "Build"]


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
  return calcTuneEngine(s)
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


// ─── SPRING DISPLAY UNITS (FH6 10x convention) ─
// The engine's own Springs rows already carry FH6's mislabelled per-CENTIMETRE
// "kgf/mm" / "N/mm" numbers, which are 10x the true SI rate (see calcSpring in
// lib/utils/tune-engine.ts and the header of lib/utils/springUnits.ts); lbs/in is
// correct imperial and NOT inflated. formatSpringForUnit re-renders one of those
// rows in a different unit: tuneDisplayToLbPerIn undoes the engine's 10x to get
// true lb/in, convertSpringRate converts that in true SI, and the game's 10x is
// re-applied for a metric target, so the result is what calcSpring itself emits.
const SPRING_ROW_KEYS = ["Front Spring", "Rear Spring"];

// Display-only conversion. The stored tune value is never touched. The clamp runs
// on the TRUE SI value, against the per-unit limits derived from the lb/in source
// range, and the game's 10x is re-applied AFTER it for a metric target -- clamping
// an already-inflated number would pin every metric spring to the ceiling.
const formatSpringForUnit = (display, unit) => {
  if(unit === "lbs/in") return display;
  const lbPerIn = tuneDisplayToLbPerIn(display);
  if(lbPerIn === null || !Number.isFinite(lbPerIn)) return display;
  const trueSi = clampSpringRate(convertSpringRate(lbPerIn, "lbs/in", unit), unit);
  // The engine's metric display is 10x true SI (its "N/mm" is really N/cm), so
  // re-apply that inflation here; lbs/in is 1:1. Omitting it showed ~10x-too-soft
  // metric rates (-90%) next to the engine's own Springs page.
  const inflated = unit === "N/mm" || unit === "kgf/mm" ? trueSi * 10 : trueSi;
  return formatSpringRate(inflated, unit);
};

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
      try { r = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts:[{text:sys+"\n\n"+usr}]}],generationConfig:{temperature:0.7,maxOutputTokens:8192}})}); }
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
        for(let attempt=1; attempt<=3; attempt++){
          const wait = attempt * 5000;
          console.log(`TuneLab AI: 503 on ${model} — waiting ${wait/1000}s (attempt ${attempt}/3)`);
          await new Promise(res=>setTimeout(res,wait));
          const r2 = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts:[{text:sys+"\n\n"+usr}]}],generationConfig:{temperature:0.7,maxOutputTokens:8192}})}).catch(()=>null);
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
    const r = await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+apiKey},body:JSON.stringify({model:"gpt-4o-mini",messages:[{role:"system",content:sys},{role:"user",content:usr}],temperature:0.7,max_tokens:6000})});
    if(!r.ok) throw new Error("OpenAI "+r.status);
    const d = await r.json(); return d.choices?.[0]?.message?.content||"";
  }
  if (providerId === "claude") {
    const r = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:6000,system:sys,messages:[{role:"user",content:usr}]})});
    if(!r.ok) throw new Error("Claude "+r.status);
    const d = await r.json(); return d.content?.[0]?.text||"";
  }
  throw new Error("Unknown provider");
}

function buildEnhancePrompt(s, tune, mode = "optimize") {
  const tm = TUNE_MODES.find(t=>t.id===s.tuneId);
  
  // Build rich tune data with tips/notes
  const tuneDetails = [];
  TUNE_PAGES.forEach(pg=>{
    const d = tune[pg]; if(!d) return;
    const lines = (d.values||[]).map(r=>`  ${r.key}: ${r.value}${r.note ? ` (${r.note})` : ''}`);
    tuneDetails.push(`[${pg}]\n${lines.join('\n')}${d.tip ? `\n  TIP: ${d.tip}` : ''}`);
  });
  const sections = TUNE_PAGES.filter(pg=>tune[pg]).join(", ");

  // Car physics context
  const wKg    = s.units?.weight === "lbs" ? (s.weight||1500)/2.205 : (s.weight||1500);
  const wLbs   = s.units?.weight === "lbs" ? (s.weight||1500) : Math.round((s.weight||1500)*2.205);
  const torqNm = s.units?.weight === "lbs" ? (s.maxTorque||400)*1.356 : (s.maxTorque||400);
  const torqLbFt = s.maxTorque || 400;
  const hp     = s.horsepower || Math.round(torqNm * wKg / 2250);
  const pwrWt  = torqNm / wKg;
  const dt = s.driveType || "AWD";
  
  const bal = s.feelBalance ?? 50;
  const agg = s.feelAggression ?? 50;
  const balLabel = bal < 40 ? "stable/planted (understeer-biased)" : bal > 60 ? "tail-happy/rotational (oversteer-biased)" : "neutral";
  const aggLabel = agg < 40 ? "conservative/predictable" : agg > 60 ? "aggressive/sharp" : "moderate";
  
  const compound = s.compound || "Sport";
  const tirePsi = compound==="Race Slick" ? "28–32.5" : compound==="Semi-Slick" ? "27–29.5" : compound==="Sport" ? "25–28" : compound==="Off-Road" ? "15.5–21" : compound==="Rally" ? "24–26.5" : compound==="Drift" ? "26–30" : "24–26.5";
  
  const modeLabel = tm?.id || "General";
  const surface = s.surface || "Road";
  const arbRanges = dt==="AWD" ? "front 22–30, rear 28–38" : dt==="RWD" ? "front 18–25, rear 25–35" : "front 8–15, rear 25–40";
  const diffInfo = dt==="AWD" ? "AWD: accel 25–40%, decel 0–15%, center ~65%" : dt==="RWD" ? "RWD: accel 25–65% road, decel 0–15%. Drift: accel 80–100%" : "FWD: accel 15–30%, decel 0–10%";

  const isRegenerate = mode === "regenerate";

  const sys = `You are an expert Forza Horizon 6 tuner. Your job is to ${isRegenerate ? 'build an optimal tune from scratch' : 'analyze and improve an existing tune'}.

${isRegenerate ? 'MODE: FULL REGENERATE — Design the best possible tune for this car from first principles. Ignore the current values and start fresh with optimal settings for the car, mode, and user preferences.' : 'MODE: OPTIMIZE — Review the current tune and make meaningful improvements. Focus on the biggest gains first.'}

CRITICAL RULES:
1. Think holistically — suspension, gearing, aero, and diffs must work together as a system
2. Heavier cars need proportionally stiffer springs/damping (not just linearly scaled)
3. Higher power/torque requires more rear bias in diffs and more traction-oriented setup
4. Always respect drivetrain characteristics (RWD = rotation, AWD = stability, FWD = front grip)
5. Spring frequencies: road 2.4–2.7 Hz, rally/offroad lower, drag stiffer rear
6. Damping ratio: rebound ~1.6–2.0× bump
7. Gear ratios: keep RPM in power band between shifts (~0.85–0.95 of next gear at redline)
8. Tire pressures: respect compound ranges, adjust for car weight and style
9. Brake bias: road AWD/FWD 48–52%, RWD 50–55%. Drift 45–48%.
10. Camber: front MUST be more negative than rear
11. Caster: 5.5–7.0° for road/track

VALIDATED RANGES (forza.guide, forzafire.com):
- Tires: ${compound} → ${tirePsi} psi. Heavier cars toward upper end.
- ARB: ${arbRanges}. Stiffer front = understeer. Stiffer rear = oversteer/rotation.
- Diff: ${diffInfo}
- Camber road: front -1.0° to -2.0°, rear -0.5° to -1.0°
- Caster: 5.5–7.0°

USER PREFERENCES:
- Handling balance: ${balLabel}
- Aggression: ${aggLabel}
- Torque/weight: ${pwrWt.toFixed(2)} Nm/kg (${pwrWt>0.35?"high power — wheelspin risk":pwrWt<0.15?"low power — conservative":"moderate/strong power"})
- Mode: ${modeLabel} on ${surface}`;

  const usr = `CAR: ${s.make||"Unknown"} ${s.model||""} ${s.year||""} | ${dt} | ${s.carClass||"B"} class | ${s.pi||500} PI
WEIGHT: ${Math.round(wKg)}kg (${wLbs} lbs) | Front axle: ${s.weightDist||50}% | Wheelbase: ${s.wheelbase ? s.wheelbase + 'm' : '~2.5m'}
ENGINE: ${hp} hp | ${Math.round(torqNm)} Nm (${torqLbFt} lb-ft) torque | Peak @ ${s.peakTorqueRpm||4000} rpm | Redline ${s.redlineRpm||7000} rpm | Top ${s.topspeed||200} ${s.units?.speed||"mph"}
GEARS: ${s.gears || 6}-speed ${s.transmission || 'Manual'}
TIRES: ${compound} (${s.tireWF || '275/35R19'} front, ${s.tireWR || '275/35R19'} rear)
AERO: ${s.hasAero !== false ? `Front ${s.aeroF||150} / Rear ${s.aeroR||150}` : 'Stock'}
DRAG: ${s.dragCd || 0.3} Cd | ${s.dragDist || 'Quarter mile'}

${isRegenerate ? '' : `CURRENT TUNE:
${tuneDetails.join('\n\n')}`}

${isRegenerate ? 'Design the optimal tune for this car. Include EVERY tuning section with specific values.' : 'Review this tune holistically. Identify the 3-5 biggest improvements and provide specific values.'}

Respond ONLY as raw JSON — no markdown, no backticks, no explanation text. Start with { end with }:
{
  "changes": { "Section/Key": newValue, ... },
  "notes": { "Section/Key": "why this change helps, max 20 words" },
  "tips":  { "Section": "one concrete actionable tip for this section" },
  "summary": "2-3 sentences: what this tune achieves, what style it suits, top 1-2 adjustments remaining"
}

RULES:
- changes keys MUST be exactly "Section/Key" matching the TUNE VALUES section
- Include ALL sections: Tires, Compound, Aero, Gearing, Differential, Springs, Alignment, Antiroll Bars, Damping, Braking
- ${isRegenerate ? 'Every section MUST have at least 3-5 changes — do NOT leave sections untouched' : 'Focus on the highest-impact changes first — do NOT make trivial adjustments'}
- All numeric values must be within the validated ranges above
- Gear ratios: ensure proper spacing for the engine power band
- Spring rates: weight-appropriate, front/rear bias matches handling intent
- Diff settings: must match drivetrain and mode (drift = high accel, drag = high accel + high center)
- When user requests handling changes (oversteer, understeer, rotation, etc.), directly change the relevant values
- Prefer fewer high-impact changes over many tiny tweaks`;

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
  "dragDist","tuneId","arbMode","gameVersion",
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
                <input type={show[prov.id]?"text":"password"} value={keys[prov.id]||""} onChange={e=>{setKeys(k=>({...k,[prov.id]:e.target.value}));setValResult(r=>({...r,[prov.id]:null}));}} placeholder={prov.hint} aria-label="API key"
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
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Tune name…" aria-label="Tune name"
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
  const [mode, setMode] = useState("optimize");
  const [locks, setLocks] = useState({Tires:false,Compound:false,Aero:false,Gearing:false,Differential:false,Springs:false,Alignment:false});
  const toggleLock = (k) => setLocks(l=>({...l,[k]:!l[k]}));
  const lockKeys = Object.keys(locks);
  return (
    <div style={{position:"fixed",inset:0,zIndex:50,display:"flex",flexDirection:"column",justifyContent:"flex-end"}} onClick={onClose}>
      <div style={{background:C.bg,borderTop:`2px solid ${accentColor}30`,borderRadius:"20px 20px 0 0",padding:"20px 18px 40px",maxHeight:"80vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <div style={{width:36,height:3,background:"#333",borderRadius:2,margin:"0 auto 16px"}}/>
         <div style={{fontFamily:C.fMono,fontSize:11,color:accentColor,letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:14}}>✦ AI~Enhanced</div>

        <div style={{fontFamily:C.fMono,fontSize:10,color:C.muted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>Mode</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
          <button onClick={()=>setMode("optimize")} style={{...S.btn,padding:"10px",borderRadius:8,border:`1px solid ${mode==="optimize"?accentColor+"60":C.border}`,background:mode==="optimize"?accentColor+"14":"transparent",color:mode==="optimize"?accentColor:C.muted,fontFamily:C.fMono,fontSize:12,fontWeight:600,letterSpacing:"0.08em"}}>
            {mode==="optimize"?"●":"○"} Optimize
          </button>
          <button onClick={()=>setMode("regenerate")} style={{...S.btn,padding:"10px",borderRadius:8,border:`1px solid ${mode==="regenerate"?accentColor+"60":C.border}`,background:mode==="regenerate"?accentColor+"14":"transparent",color:mode==="regenerate"?accentColor:C.muted,fontFamily:C.fMono,fontSize:12,fontWeight:600,letterSpacing:"0.08em"}}>
            {mode==="regenerate"?"●":"○"} Full Regenerate
          </button>
        </div>
        <div style={{fontSize:11,color:C.muted,marginBottom:14,lineHeight:1.5}}>
          {mode === "optimize" 
            ? "Review current tune and make targeted improvements (3–5 high-impact changes)." 
            : "Build an entirely new optimal tune from scratch for this car and mode."}
        </div>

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

        <button onClick={()=>onEnhance(prompt, locks, mode)}
          style={{...S.btn,width:"100%",padding:14,background:`${accentColor}14`,border:`1px solid ${accentColor}44`,borderRadius:8,color:accentColor,fontFamily:C.fMono,fontSize:15,fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase"}}>
          ✦ {mode === "regenerate" ? "Regenerate" : "Generate"}
        </button>
      </div>
    </div>
  );
}

function OutputScreen({appState, setAppState, tunePages, setTunePages, onBack, onNewTune, units, inputDevice, onSaveUnits, onGoToPaintLab, onLoadTune, onLoadSaved, onOpenCommunity, overlay, setOverlay, setScreen}) {
  const [tunePage,    setTunePage]    = useState("Tires");
  const [toast,       setToast]       = useState(null);
  const [aiEnhancing, setAiEnhancing] = useState(false);
  // FH6 rewards stable/planted setups — default slightly toward stable per Kireth feedback
  const [feelBalance,  setFeelBalance]  = useState(40);
  const [feelAggress,  setFeelAggress]  = useState(45);
  const [arbMode,      setArbMode]      = useState("standard");
  const [showPaste,    setShowPaste]    = useState(false);
  const [pasteText,    setPasteText]    = useState("");
  const [pasteError,   setPasteError]   = useState("");
  const [showBalance,  setShowBalance]  = useState(false);
  const [shareOpen,    setShareOpen]    = useState(false);
  const [helpOpen,     setHelpOpen]     = useState(false);

  const balancePages    = ["Springs","Antiroll Bars","Aero"];
  const balanceRelevant = balancePages.includes(tunePage);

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

  // Apply live telemetry gearing suggestion to appState and regenerate tune pages
  const applyGearing = useCallback((fd: number, ratios: number[]) => {
    setAppState((prev) => {
      const next = { ...prev, customFinalDrive: fd, customGearRatios: ratios }
      const newTune = clampTunePages(calcTune({ ...next, feelBalance, feelAggression: feelAggress }))
      setTunePages((p) => {
        const merged = { _summary: p._summary || newTune._summary, _priorNote: p._priorNote || newTune._priorNote }
        Object.keys(newTune).forEach((pg) => {
          if (pg.startsWith('_')) return
          merged[pg] = {
            ...newTune[pg],
            values: (newTune[pg]?.values || []).map((row, i) => ({
              ...row,
              note: p[pg]?.values?.[i]?.note || row.note,
            })),
            tip: p[pg]?.tip || newTune[pg]?.tip,
          }
        })
        return merged
      })
      return next
    })
  }, [appState, feelBalance, feelAggress])

  useEffect(()=>{recalc(feelBalance,feelAggress);},[feelBalance,feelAggress,arbMode]);

  // Sprint 3.9 -- window-level keyboard shortcuts. Tabs are driven by TUNE_PAGES,
  // so Alt+1..Alt+0 always match the visible tab strip. The ?, Esc and Ctrl keys
  // here do not collide with components/system/KeyboardShortcuts.tsx, which owns
  // Ctrl+D / Ctrl+K / Ctrl+C / Ctrl+/.
  const { shortcuts } = useTuneShortcuts({
    tabs: TUNE_PAGES,
    activeTab: tunePage,
    onSelectTab: setTunePage,
    onGenerate: ()=>recalc(feelBalance,feelAggress),
    onSave: ()=>setOverlay("save"),
    onShowHelp: ()=>setHelpOpen(v=>!v),
    enabled: true,
  });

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
      const {sys,usr} = buildEnhancePrompt(appState,tunePages,"optimize");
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
  const handleAIEnhanceWithPrompt = useCallback(async(extraPrompt="", mode="optimize") => {
    if(aiEnhancing) return;
    if(!hasAI){setOverlay("ai");return;}
    setAiEnhancing(true);
    try {
      const {sys, usr} = buildEnhancePrompt(appState, tunePages, mode);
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

  const data = useMemo(()=>tunePages[tunePage] || tunePages[TUNE_PAGES.find(p=>tunePages[p])] || {values:[],tip:""},[tunePages, tunePage]);

  // Sprint 3.8 -- spring display unit. Persisted in localStorage; internal tune
  // storage always stays lb/in (game units) and only the rendered Springs rows
  // are converted, so share codes, saved tunes, clampTunePages and the AI prompt
  // builder are never affected.
  const [springUnit, setSpringUnit] = useState(()=>readStoredSpringUnit());

  const handleSpringUnitChange = useCallback((next)=>{
    setSpringUnit(next);
    storeSpringUnit(next);
  },[]);

  const displayData = useMemo(()=>{
    if(tunePage!=="Springs" || springUnit==="lbs/in" || !Array.isArray(data?.values)) return data;
    return {
      ...data,
      values: data.values.map(row=>(
        row && SPRING_ROW_KEYS.includes(row.key)
          ? {...row, value: formatSpringForUnit(row.value, springUnit)}
          : row
      )),
    };
  },[data, tunePage, springUnit]);

  // Stock gearbox for the selected car, pulled from the car database so the
  // Gearing Lab can reset to real factory ratios / final drive.
  const [stockTransmission, setStockTransmission] = useState(null);

  // How the stock-transmission lookup was served, so a degraded read is visible
  // next to the Gearing Lab instead of silently removing "Reset to Stock".
  // null = live data, "cache" = served from the offline car cache,
  // "unavailable" = neither the network nor the cache had this car.
  const [stockDataNotice, setStockDataNotice] = useState(null);

  useEffect(()=>{
    const make = appState?.make;
    const model = appState?.model;
    const year = String(appState?.year ?? "");
    if(!make || !model){ setStockTransmission(null); setStockDataNotice(null); return; }

    let cancelled = false;
    // One cache-through read of the whole database, then filter locally: the
    // offline cache only ever holds the full list, so deriving the make/model
    // answer from it keeps both call sites on a single code path.
    fetchCarData()
      .then(({ cars, fromCache })=>{
        const spec = toTransmissionSpec(findCar(cars, make, model, year));
        if(cancelled) return;
        setStockTransmission(spec);
        setStockDataNotice(fromCache ? "cache" : (spec ? null : "unavailable"));
      })
      .catch(e => {
        console.error("Stock transmission fetch failed:", e);
        if(!cancelled){ setStockTransmission(null); setStockDataNotice("unavailable"); }
      });

    return ()=>{ cancelled = true; };
  }, [appState?.make, appState?.model, appState?.year]);

  const gearing = useMemo(()=>{
    const rows = tunePages?.Gearing?.values || [];
    const num = v => {
      const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, ""));
      return Number.isFinite(n) ? n : NaN;
    };
    const fdRow = rows.find(r => /final\s*drive/i.test(r?.key || ""));
    const finalDrive = num(fdRow?.value);
    const ratios = rows
      .map((r, i) => ({ r, i, m: (r?.key || "").match(/(\d+)\s*(?:st|nd|rd|th)\s*gear/i) }))
      .filter(x => x.m)
      .sort((a, b) => Number(a.m[1]) - Number(b.m[1]))
      .map(x => num(x.r.value))
      .filter(n => Number.isFinite(n) && n > 0);
    const tire = String(appState?.tireWF || "275/35R19");
    const t = tire.match(/(\d+)\s*\/\s*(\d+)\s*[rR]?\s*(\d+)/);
    return {
      ratios,
      finalDrive: Number.isFinite(finalDrive) && finalDrive > 0 ? finalDrive : NaN,
      tireWidth: t ? Number(t[1]) : 275,
      tireAspectRatio: t ? Number(t[2]) : 35,
      rimDiameter: t ? Number(t[3]) : 19,
      redlineRpm: Number(appState?.redlineRpm) || 7000,
      peakTorqueRpm: Number(appState?.peakTorqueRpm) || 4500,
      units: appState?.units?.speed === "mph" ? "imperial" : "metric",
    };
  }, [tunePages, appState]);

  const handleGearingChange = useCallback((next: GearRatioState)=>{
    setTunePages(prev=>{
      const cur = prev?.Gearing;
      if(!cur) return prev;
      const values = (cur.values || []).map(row=>{
        if(/final\s*drive/i.test(row?.key || "")) return {...row, value: String(Number(next.finalDrive).toFixed(2))};
        const m = (row?.key || "").match(/(\d+)\s*(?:st|nd|rd|th)\s*gear/i);
        if(m){
          const idx = Number(m[1]) - 1;
          const v = next.ratios?.[idx];
          if(v !== undefined && v !== null) return {...row, value: String(Number(v).toFixed(2))};
        }
        return row;
      });
      return {...prev, Gearing: {...cur, values}};
    });
  }, [setTunePages]);

  const {presets: tirePresets, createPreset: createTirePreset, deletePreset: deleteTirePreset} = useTirePresets();

  const tirePressureUnit = units?.pressure === "bar" ? "bar" : "psi";
  const tirePresetTuneType = TIRE_PRESET_TUNE_TYPES.includes(appState?.tuneId) ? appState.tuneId : undefined;

  const currentTires = useMemo(()=>{
    const rows = tunePages?.Tires?.values || [];
    const front = tireNumber(rows.find(r=>TIRE_FRONT_RE.test(r?.key||""))?.value);
    const rear  = tireNumber(rows.find(r=>TIRE_REAR_RE.test(r?.key||""))?.value);
    return {
      // Tires tab stores values in the display unit -- presets are always psi.
      frontPressure: Number.isFinite(front) ? roundTenths(pressureToPsi(front, tirePressureUnit)) : 28,
      rearPressure:  Number.isFinite(rear)  ? roundTenths(pressureToPsi(rear,  tirePressureUnit)) : 28,
      compound: String(rows.find(r=>TIRE_COMPOUND_RE.test(r?.key||""))?.value||"").trim() || "Sport",
    };
  }, [tunePages, tirePressureUnit]);

  const handleApplyTirePreset = useCallback((preset) => {
    setTunePages(prev=>{
      const cur = prev?.Tires;
      if(!cur) return prev;
      const values = (cur.values||[]).map(row=>{
        const k = row?.key || "";
        if(TIRE_FRONT_RE.test(k))    return {...row, value: formatTirePressureWithUnit(preset.frontPressure, tirePressureUnit)};
        if(TIRE_REAR_RE.test(k))     return {...row, value: formatTirePressureWithUnit(preset.rearPressure,  tirePressureUnit)};
        if(TIRE_COMPOUND_RE.test(k) && preset.compound) return {...row, value: preset.compound};
        return row;
      });
      return {...prev, Tires: {...cur, values}};
    });
    setToast(`Applied tire preset: ${preset.name}`);
  }, [setTunePages, tirePressureUnit]);

  const handleSaveTirePreset = useCallback(async () => {
    const base = `${currentTires.compound} ${appState?.tuneId||"Setup"}`.trim();
    const taken = new Set(tirePresets.map(p=>p.name));
    let name = base;
    let n = 2;
    while(taken.has(name)) name = `${base} ${n++}`;
    // Tune data has no target-temperature rows, so presets start on a neutral 90F.
    const created = await createTirePreset({
      name,
      compound: currentTires.compound,
      frontPressure: currentTires.frontPressure,
      rearPressure: currentTires.rearPressure,
      frontTempTarget: 90,
      rearTempTarget: 90,
      tuneType: appState?.tuneId,
      carKey: [appState?.make, appState?.model].filter(Boolean).join(" ") || undefined,
    });
    setToast(created ? `Saved tire preset: ${created.name}` : "Couldn't save tire preset");
  }, [appState, createTirePreset, currentTires, tirePresets]);

  const handleDeleteTirePreset = useCallback((preset) => {
    deleteTirePreset(preset.id);
  }, [deleteTirePreset]);

    return (
    <React.Fragment>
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
      {overlay==="save"&&<SaveDrawer appState={appState} tunePages={tunePages} onLoad={onLoadSaved} onClose={()=>setOverlay(null)}/>}
      {overlay==="mytunes"&&<SaveDrawer browseOnly appState={appState} tunePages={tunePages} onLoad={onLoadSaved} onClose={()=>setOverlay(null)}/>}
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
        onEnhance={(customPrompt, locks, mode="optimize")=>{
          setOverlay(null);
          const lockList = Object.entries(locks).filter(([,v])=>v).map(([k])=>k);
          const lockNote = lockList.length ? `

IMPORTANT — do NOT change these settings: ${lockList.join(", ")}.` : "";
          const modeNote = mode === "regenerate" ? `

MODE: FULL REGENERATE — Design an entirely new optimal tune from first principles. Ignore the current values and build the best possible setup for this car, mode, and preferences. Include ALL tuning sections with specific values.` : "";
          const fullPrompt = modeNote + (customPrompt||"") + lockNote;
          handleAIEnhanceWithPrompt(fullPrompt.trim(), mode);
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
            <button onClick={() => setShareOpen(true)} style={{...S.btn,padding:"6px 11px",background:C.green+"22",border:`1px solid ${C.green}44`,borderRadius:8,color:C.green,fontFamily:C.fBody,fontSize:11,fontWeight:600,gap:4}}>↑ Share</button>
            <button onClick={()=>setOverlay("save")} style={{...S.btn,padding:"6px 11px",background:C.accentLo,border:`1px solid ${C.accent}44`,borderRadius:8,color:C.accent,fontFamily:C.fBody,fontSize:11,fontWeight:600,gap:4}}>💾 Save</button>
            <button onClick={()=>setOverlay("menu")} data-testid="menu-button" style={{...S.btn,width:32,height:32,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,color:C.muted,fontSize:17,letterSpacing:1}}>☰</button>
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
              {(displayData.values||[]).map((row,i)=>(
                <div key={i} style={{
                  padding:"12px 16px",
                  borderBottom:i<(displayData.values||[]).length-1?`1px solid ${C.border}`:"none",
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
              {displayData.tip&&(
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

            {tunePage==="Springs"&&(
              <div style={{
                ...S.card,
                padding:"12px 16px",
                borderRadius:12,
                marginBottom:12,
                borderLeft:`3px solid ${accentColor}`,
                display:"flex",
                alignItems:"center",
                justifyContent:"space-between",
                gap:12,
                flexWrap:"wrap"
              }}>
                <div style={{minWidth:0}}>
                  <div style={{fontFamily:C.fMono,fontSize:9,color:accentColor,letterSpacing:"0.25em",textTransform:"uppercase",fontWeight:600,marginBottom:3}}>
                    Spring units
                  </div>
                  <div style={{fontFamily:C.fBody,fontSize:11,fontWeight:300,color:C.dim,lineHeight:1.5}}>
                    Display only -- the tune stays in lbs/in so share codes and saved tunes are untouched.
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:4,background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",flexShrink:0}}>
                  {["lbs/in","kgf/mm","N/mm"].map(u=>(
                    <button key={u} onClick={()=>handleSpringUnitChange(u)} style={{...S.btnHover,padding:"6px 12px",
                      background:springUnit===u?`${accentColor}18`:"transparent",
                      color:springUnit===u?accentColor:C.muted,
                      fontFamily:C.fMono,fontSize:9,letterSpacing:"0.06em",
                      borderRight:u==="N/mm"?"none":`1px solid ${C.border}`,
                      transition:"all 0.2s"}}>
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tunePage==="Tires"&&(

              <div style={{marginBottom:12}}>
                <TirePresetSelector
                  appState={{tuneType: tirePresetTuneType}}
                  presets={tirePresets}
                  onApply={handleApplyTirePreset}
                  onSaveCurrent={handleSaveTirePreset}
                  onDelete={handleDeleteTirePreset}
                  pressureUnit={tirePressureUnit}
                />
              </div>
            )}

            {tunePage==="Gearing"&&gearing.ratios.length>0&&Number.isFinite(gearing.finalDrive)&&(
              <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:12}}>
                <div style={{
                  ...S.card,
                  padding:"12px 16px",
                  borderRadius:12,
                  borderLeft:`3px solid ${accentColor}`
                }}>
                  <div style={{fontFamily:C.fMono,fontSize:10,color:accentColor,letterSpacing:"0.25em",textTransform:"uppercase",fontWeight:600,marginBottom:4}}>
                    Gearing Lab
                  </div>
                  <div style={{fontFamily:C.fBody,fontSize:12,fontWeight:300,color:C.muted,lineHeight:1.6}}>
                    Edit ratios and final drive -- speed, rpm and shift points recalculate live.
                  </div>
                </div>

                <DataNoticeStrip
                  state={stockDataNotice}
                  message={stockDataNotice==="cache"
                    ? "Using cached car data -- stock ratios are from an earlier session, not the live database."
                    : "Stock ratios unavailable -- edit ratios and final drive manually above."}
                />

                <GearRatioCalculator
                  ratios={gearing.ratios}
                  finalDrive={gearing.finalDrive}
                  tireWidth={gearing.tireWidth}
                  tireAspectRatio={gearing.tireAspectRatio}
                  rimDiameter={gearing.rimDiameter}
                  redlineRpm={gearing.redlineRpm}
                  peakTorqueRpm={gearing.peakTorqueRpm}
                  targetTopSpeed={320}
                  units={gearing.units}
                  stockTransmission={stockTransmission}
                  onChange={handleGearingChange}
                />

                <GearLadderChart
                  ratios={gearing.ratios}
                  finalDrive={gearing.finalDrive}
                  tireWidth={gearing.tireWidth}
                  tireAspectRatio={gearing.tireAspectRatio}
                  rimDiameter={gearing.rimDiameter}
                  redlineRpm={gearing.redlineRpm}
                  peakTorqueRpm={gearing.peakTorqueRpm}
                  units={gearing.units}
                />

                <ShiftPointVisualizer
                  ratios={gearing.ratios}
                  redlineRpm={gearing.redlineRpm}
                  peakTorqueRpm={gearing.peakTorqueRpm}
                  units={gearing.units}
                />
              </div>
            )}

            {tunePage==="Differential"&&(
              <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:12}}>
                <div style={{
                  ...S.card,
                  padding:"12px 16px",
                  borderRadius:12,
                  borderLeft:`3px solid ${accentColor}`
                }}>
                  <div style={{fontFamily:C.fMono,fontSize:10,color:accentColor,letterSpacing:"0.25em",textTransform:"uppercase",fontWeight:600,marginBottom:4}}>
                    Differential Lab
                  </div>
                  <div style={{fontFamily:C.fBody,fontSize:12,fontWeight:300,color:C.muted,lineHeight:1.6}}>
                    Torque split and lock behaviour from the diff settings above -- move throttle and braking to see the split react.
                  </div>
                </div>

                <DifferentialVisualizer appState={appState} tunePages={tunePages} />
              </div>
            )}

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

            {/* Balance readout — mechanical/aero balance analysis */}
            {balanceRelevant && (
              <div style={{...S.cardHover, marginBottom:12}}>
                <button onClick={()=>setShowBalance(v=>!v)} style={{
                  ...S.btnHover,
                  width:"100%",
                  padding:"10px 14px",
                  display:"flex",
                  alignItems:"center",
                  justifyContent:"space-between",
                  gap:8,
                  background:"transparent",
                  border:"none",
                  cursor:"pointer",
                  textAlign:"left"
                }}>
                  <span style={{fontFamily:C.fMono,fontSize:9,color:accentColor,letterSpacing:"0.25em",textTransform:"uppercase",display:"flex",alignItems:"center",gap:6}}>
                    <Scale size={12} />
                    Balance readout
                  </span>
                  <span style={{fontFamily:C.fMono,fontSize:9,letterSpacing:"0.12em",textTransform:"uppercase",color:C.dim}}>
                    {showBalance ? "Hide" : "Show"}
                  </span>
                </button>
                {showBalance && (
                  <div style={{padding:"4px 14px 14px"}}>
                    <BalanceReadout appState={appState} tunePages={tunePages} />
                  </div>
                )}
              </div>
            )}

            {tunePage==="Springs"&&(
              <div style={{marginBottom:12}}>
                <SuspensionTravelChart appState={appState} tunePages={tunePages} />
                <div style={{marginTop:12}}>
                  <SuspensionDiagnosticPanel />
                </div>
                <div style={{marginTop:12}}>
                  <CoTunerPanel
                    appState={appState}
                    onApplyGearing={applyGearing}
                    onApplySuggestion={(key, delta) => {
                      if (key === 'feelBalance') {
                        const v = Math.max(0, Math.min(100, feelBalance + delta))
                        setFeelBalance(v)
                        recalc(v, feelAggress)
                      } else if (key === 'feelAggression') {
                        const v = Math.max(0, Math.min(100, feelAggress + delta))
                        setFeelAggress(v)
                        recalc(feelBalance, v)
                      }
                    }} />
                </div>
                <div style={{marginTop:12}}>
                  <TuneCheckPanel />
                </div>
              </div>
            )}

            {/* Action buttons */}

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7,marginBottom:7}}>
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
              <button onClick={onOpenCommunity} style={{...S.btnHover,padding:"12px",background:C.card,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontFamily:C.fBody,fontSize:12,fontWeight:500,gap:5,transition:"all 0.2s"}}>
                <MessageSquare size={14} color={accentColor} />
                Community
              </button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:7}}>
              <button onClick={onLoadTune} style={{...S.btnHover,padding:"12px",background:C.card,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontFamily:C.fBody,fontSize:12,fontWeight:500,gap:5,transition:"all 0.2s"}}>
                <Upload size={14} color={accentColor} />
                Load Tune
              </button>
              <button onClick={()=>{
                if(Object.keys(tunePages||{}).length && !window.confirm("Start a new tune? This one won't be saved unless you save it first.")) return;
                onNewTune();
              }} style={{...S.btnHover,padding:"12px",background:`linear-gradient(135deg, ${C.accentLo} 0%, transparent 100%)`,border:`1px solid ${C.accent}30`,borderRadius:10,color:C.text,fontFamily:C.fBody,fontSize:12,transition:"all 0.2s"}}>
                ↺ New tune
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
          </>
        ) : (
          <div style={{textAlign:"center",paddingTop:40,color:C.dim,fontSize:13}}>No data for this page</div>
        )}
      </div>
    </div>
    <ShareCodeModal
      isOpen={shareOpen}
      onClose={() => setShareOpen(false)}
      appState={appState}
      tunePages={tunePages}
      onImportSuccess={(decodedAppState, decodedTunePages) => {
        setAppState(decodedAppState);
        setTunePages(decodedTunePages);
        setShareOpen(false);
        setScreen("output");
      }} />
    <ShortcutHelp
      isOpen={helpOpen}
      onClose={()=>setHelpOpen(false)}
      shortcuts={shortcuts}
    />
    </React.Fragment>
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
function InputScreen({ appState, setAppState, onGenerate, onLoadTune }) {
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
  const [gameVersion, setGameVersion] = useState(appState.gameVersion || "FH6")
  const [redlineRpm, setRedlineRpm] = useState(appState.redlineRpm || 7000)
  const [peakTorqueRpm, setPeakTorqueRpm] = useState(appState.peakTorqueRpm || 4500)
  const [maxTorque, setMaxTorque] = useState(appState.maxTorque || 400)
  const [topspeed, setTopspeed] = useState(appState.topspeed || 180)
  const [induction, setInduction] = useState(appState.induction || "Naturally Aspirated")
  const [diffType, setDiffType] = useState(appState.diffType || "Stock")
  const [gears, setGears] = useState(appState.gears || 6)
  const [tireWF, setTireWF] = useState(appState.tireWF || "275/35R19")
  const [tireWR, setTireWR] = useState(appState.tireWR || "275/35R19")
  const [hasAero, setHasAero] = useState(appState.hasAero ?? true)
  const [aeroF, setAeroF] = useState(appState.aeroF || 200)
  const [aeroR, setAeroR] = useState(appState.aeroR || 200)
  const [dragCd, setDragCd] = useState(appState.dragCd || 0.3)
  const [dragDist, setDragDist] = useState(appState.dragDist || "quarter")
  const [feelBalance, setFeelBalance] = useState(appState.feelBalance || 50)
  const [feelAggression, setFeelAggression] = useState(appState.feelAggression || 50)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // ── TUNE PRESETS BY SURFACE/CLASS ─────────────────────────────────────────────
  const [tunePreset, setTunePreset] = useState("None")
  const PRESETS: Record<string, Record<string, any>> = {
    "None": {},
    "Tarmac / Sport": {
      surface: "Tarmac", compound: "Sport", hasAero: true, aeroF: 200, aeroR: 200,
      dragCd: 0.3, feelBalance: 50, feelAggression: 50,
    },
    "Tarmac / Race": {
      surface: "Tarmac", compound: "Race Slick", hasAero: true, aeroF: 350, aeroR: 350,
      dragCd: 0.28, feelBalance: 55, feelAggression: 65,
    },
    "Dirt / Rally": {
      surface: "Dirt", compound: "Rally", hasAero: false, aeroF: 0, aeroR: 0,
      dragCd: 0.45, feelBalance: 45, feelAggression: 55,
    },
    "Snow / Winter": {
      surface: "Snow", compound: "Snow", hasAero: false, aeroF: 0, aeroR: 0,
      dragCd: 0.5, feelBalance: 40, feelAggression: 45,
    },
    "Drag Strip": {
      surface: "Tarmac", compound: "Drag", hasAero: true, aeroF: 500, aeroR: 100,
      dragCd: 0.35, feelBalance: 60, feelAggression: 70,
    },
    "Drift": {
      surface: "Tarmac", compound: "Drift", hasAero: true, aeroF: 150, aeroR: 150,
      dragCd: 0.4, feelBalance: 50, feelAggression: 60,
    },
  }

  const applyPreset = (key: string) => {
    const p = PRESETS[key]
    if (!p) return
    setTunePreset(key)
    if (p.surface !== undefined) setSurface(p.surface)
    if (p.compound !== undefined) setCompound(p.compound)
    if (p.hasAero !== undefined) setHasAero(p.hasAero)
    if (p.aeroF !== undefined) setAeroF(p.aeroF)
    if (p.aeroR !== undefined) setAeroR(p.aeroR)
    if (p.dragCd !== undefined) setDragCd(p.dragCd)
    if (p.feelBalance !== undefined) setFeelBalance(p.feelBalance)
    if (p.feelAggression !== undefined) setFeelAggression(p.feelAggression)
  }

  // Real 902-car database (loaded once, shared with the garage gallery). When
  // available it supplies the make/model pickers and pre-fills car values.
  const [dbCars, setDbCars] = useState(null)
  // How that list was served, so a degraded read is visible instead of silently
  // dropping the picker onto the static MAKES/CAR_DB constants. Same three-state
  // shape as the Gearing Lab's stockDataNotice: null = live, "cache" = served
  // from the IndexedDB car cache, "unavailable" = neither source answered.
  const [carDbNotice, setCarDbNotice] = useState(null)
  useEffect(() => {
    let mounted = true
    loadCarDb()
      .then(({ cars, fromCache }) => {
        if (!mounted) return
        if (cars && cars.length) setDbCars(cars)
        setCarDbNotice(fromCache ? "cache" : (cars && cars.length ? null : "unavailable"))
      })
      .catch(() => { if (mounted) setCarDbNotice("unavailable") })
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

  const allMakes = useMemo(() => dbCars && dbCars.length
    ? [...new Set(dbCars.map((c) => c.make))].sort((a, b) => a.localeCompare(b))
    : MAKES, [dbCars])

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
         pi: pi,
        driveType: found ? found.drive : drive,
        carClass: found ? found.cls : "N/A",
        tuneId: tune,
        units: localUnits,
        inputDevice: localDevice,
        surface,
        gameVersion,
        induction,
        diffType,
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
          <button
            onClick={onLoadTune}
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
            <Upload size={14} />
            <span>Load Tune</span>
          </button>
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

            <div style={{ marginBottom: 16 }}>
              <DataNoticeStrip
                state={carDbNotice}
                message={carDbNotice==="cache"
                  ? "Using cached car data -- makes and models are from an earlier session, not the live database."
                  : "Car database unavailable -- showing the built-in make and model list only."}
              />
            </div>
            
            <Sel label="Game Version" opts={["FH5","FH6"]} val={gameVersion} set={setGameVersion} hint="Affects physics ranges" />

            <div style={{ height: 8 }} />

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

        <Seg label="Induction" opts={["Naturally Aspirated", "Turbo", "Supercharged", "Twin Turbo", "Hybrid", "Electric"]} val={induction} set={setInduction} />

        <Seg label="Differential" opts={["Open", "Limited Slip", "Locked", "Stock"]} val={diffType} set={setDiffType} />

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
            <Sel label="Tune Preset" opts={Object.keys(PRESETS)} val={tunePreset} set={setTunePreset} hint="Applies surface/class preset values" />
            <button onClick={() => applyPreset(tunePreset)} style={{ padding: "6px 12px", background: "#141820", border: "1px solid #2a2f36", borderRadius: 6, color: "#e8eaed", fontSize: 11, cursor: "pointer" }}>Apply Preset</button>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <NumIn label="Redline RPM" value={redlineRpm} onChange={setRedlineRpm} min={2000} max={12000} step={100} unit="rpm" />
              <NumIn label="Peak Torque RPM" value={peakTorqueRpm} onChange={setPeakTorqueRpm} min={1000} max={redlineRpm} step={100} unit="rpm" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
               <NumIn label="Max Torque" value={maxTorque} onChange={setMaxTorque} min={50} max={2000} step={5} unit={localUnits.weight === "lbs" ? "lb-ft" : "Nm"} />
               <NumIn label="Top Speed" value={topspeed} onChange={setTopspeed} min={50} max={350} step={5} unit={localUnits.speed} />
               <div>
                 <span style={S.label}>Gears</span>
                 <select value={gears} onChange={e => setGears(Number(e.target.value))} style={{ ...S.input, width: "100%" }}>
                   {[2,3,4,5,6,7,8,9,10].map(g => <option key={g} value={g}>{g}</option>)}
                 </select>
               </div>
             </div>

             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
               <div>
                 <span style={S.label}>Front Tire</span>
                 <select value={tireWF} onChange={e => setTireWF(e.target.value)} style={{ ...S.input, width: "100%" }}>
                   {["185/65R15","195/55R16","205/55R16","215/45R17","225/45R17","225/40R18","235/40R18","245/40R18","255/35R19","265/35R19","275/35R19","285/30R20","295/30R20","305/30R20","315/30R20","325/30R20","345/30R20"].map(t => <option key={t} value={t}>{t}</option>)}
                 </select>
               </div>
               <div>
                 <span style={S.label}>Rear Tire</span>
                 <select value={tireWR} onChange={e => setTireWR(e.target.value)} style={{ ...S.input, width: "100%" }}>
                   {["185/65R15","195/55R16","205/55R16","215/45R17","225/45R17","225/40R18","235/40R18","245/40R18","255/35R19","265/35R19","275/35R19","285/30R20","295/30R20","305/30R20","315/30R20","325/30R20","345/30R20"].map(t => <option key={t} value={t}>{t}</option>)}
                 </select>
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
                <NumIn label="Front Downforce" value={aeroF} onChange={setAeroF} min={0} max={2000} step={5} unit="kg" />
                <NumIn label="Rear Downforce" value={aeroR} onChange={setAeroR} min={0} max={2000} step={5} unit="kg" />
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
// The list itself, its memoisation and the offline fallback live in
// lib/utils/carDataCache. // 10 min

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
  const cls = car.cls || car.piClass || "N/A"
  const weightKg = Number(car.weight) > 0 ? Number(car.weight) : 1500
  const pi = Number(car.pi?.value ?? car.piValue ?? car.pi) || 500
  const fd = Number(car.fd) || 3.5
  const gears = Array.isArray(car.gears) && car.gears.length > 0 ? car.gears : [3.5, 2.5, 1.8, 1.4, 1.1, 0.9]
  const frontPct = Number(car.frontPct) > 0
    ? Number(car.frontPct)
    : drive === "FWD" ? 63 : drive === "RWD" ? 47 : 53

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

// Convert the car database's `transmission` blob into a TransmissionSpec. The
// database stores { gearCount, ratios, finalDrive, source }; driveType and
// piClass are filled in from the car record (normalised through the estimates
// module) so the result is directly usable by the gear ratio calculator.
function toTransmissionSpec(car) {
  const t = car?.transmission;
  if(!t) return null;
  const ratios = (Array.isArray(t.ratios) ? t.ratios : []).map(Number).filter(n => Number.isFinite(n) && n > 0);
  if(ratios.length === 0) return null;
  const finalDrive = Number(t.finalDrive);
  const baseline = getDefaultTransmission(car?.drive || "RWD", car?.cls || "");
  const source = t.source === "factory" ? "Factory" : t.source === "community" ? "Community" : "Estimated";
  const spec = {
    driveType: baseline.driveType,
    piClass: baseline.piClass,
    gearCount: ratios.length,
    finalDrive: Number.isFinite(finalDrive) && finalDrive > 0 ? finalDrive : baseline.finalDrive,
    ratios,
    description: source + " " + ratios.length + "-speed, " + baseline.driveType,
  };
  return spec;
}

// ─── DEGRADED-DATA NOTICE ────────────────────────────────────────
// One presentational strip for every cache-through read of the car database, so
// the Gearing Lab and the car picker cannot drift apart as two inline blocks in
// this file. The three-state shape is shared as well: null = live, "cache" =
// served from the IndexedDB car cache, "unavailable" = neither the network nor
// the cache answered. Badge and colour live in one map; the wording stays with
// the caller that knows what is missing.
const OFFLINE_NOTICE = {
  cache: { badge: "Offline", bg: "rgba(0,168,255,0.06)", border: "rgba(0,168,255,0.28)", label: "#5ec8ff" },
  unavailable: { badge: "Limited", bg: "rgba(255,193,7,0.06)", border: "rgba(255,193,7,0.28)", label: "#ffc94d" },
};

function DataNoticeStrip({ state, message }) {
  const notice = state ? OFFLINE_NOTICE[state] : null;
  if (!notice) return null;
  return (
    <div role="status" style={{
      display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 14px", borderRadius: 8,
      background: notice.bg,
      border: `1px solid ${notice.border}`
    }}>
      <span style={{
        fontFamily: C.fMono, fontSize: 9, fontWeight: 600, letterSpacing: "0.2em",
        textTransform: "uppercase", color: notice.label, whiteSpace: "nowrap", paddingTop: 1
      }}>
        {notice.badge}
      </span>
      <span style={{ fontFamily: C.fBody, fontSize: 11, fontWeight: 300, color: C.dim, lineHeight: 1.5 }}>
        {message}
      </span>
    </div>
  );
}

// Cache-through read of the full car database: network first, the IndexedDB
// carCache when the network is down, and [] only when neither answers. An
// offline read still populates the car picker instead of silently emptying it.
// Reports which source answered so the picker can raise the notice above rather
// than fall back to the static MAKES/CAR_DB constants without saying so.
async function loadCarDb() {
  const { cars, fromCache } = await fetchCarData()
  return { cars: cars.map(mapApiCar), fromCache }
}

// ─── COMMUNITY TUNES PANEL ────────────────────────────────────────────────
function CommunityTunesPanel({ onClose, appState, tunePages }) {
  const [tunes, setTunes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showSubmit, setShowSubmit] = useState(false)
  const [submitName, setSubmitName] = useState("")
  const [submitTuner, setSubmitTuner] = useState("")
  const [submitCode, setSubmitCode] = useState("")
  const [submitDiscipline, setSubmitDiscipline] = useState("General")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadTunes()
  }, [])

  const loadTunes = async () => {
    try {
      const res = await fetch('/api/tuneforge/community-tunes')
      const data = await res.json()
      setTunes(Array.isArray(data) ? data : [])
    } catch {
      setError("Failed to load community tunes")
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (id, direction) => {
    try {
      const res = await fetch('/api/tuneforge/community-tunes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, direction })
      })
      const data = await res.json()
      if (data.success) {
        setTunes(prev => prev.map(t => t.id === id ? { ...t, votes: data.votes } : t))
      }
    } catch {
      // silent
    }
  }

  const handleSubmit = async () => {
    if (!submitName.trim()) return
    setSubmitting(true)
    setError("")
    try {
      const id = `ct-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      const payload = {
        id,
        car_make: appState?.make || "",
        car_model: appState?.model || "",
        tune_name: submitName.trim(),
        tuner_name: submitTuner.trim() || 'Anonymous',
        share_code: submitCode.trim() || null,
        discipline: submitDiscipline,
        pi_class: appState?.carClass || null,
        pi_value: appState?.pi || null,
        tune_data: JSON.stringify(tunePages || {})
      }
      const res = await fetch('/api/tuneforge/community-tunes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        setError("")
        setShowSubmit(false)
        setSubmitName("")
        setSubmitTuner("")
        setSubmitCode("")
        loadTunes()
      } else {
        // The API answers { error: "..." } on 400/500/503. Surface that text
        // instead of leaving the form open with no sign it was rejected.
        const body = await res.json().catch(() => null)
        setError(body?.error || `HTTP ${res.status}`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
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
      onClick={onClose}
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
            onClick={onClose}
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
              e.currentTarget.style.background = C.accentLo
              e.currentTarget.style.color = C.accent
              e.currentTarget.style.borderColor = C.accent
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = C.card
              e.currentTarget.style.color = C.muted
              e.currentTarget.style.borderColor = C.border
            }}
          >
            ✕
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {!showSubmit && (
            <button
              onClick={() => setShowSubmit(true)}
              style={{ ...S.btn, width: "100%", padding: "12px", background: C.accentLo, border: `1px solid ${C.accent}50`, borderRadius: 10, color: C.accent, fontFamily: C.fBody, fontSize: 13, fontWeight: 600, marginBottom: 16 }}
            >
              + Submit your tune
            </button>
          )}

          {showSubmit && (
            <div style={{ ...S.card, padding: 16, marginBottom: 16, borderRadius: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 12 }}>Submit Tune to Community</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input
                  placeholder="Tune name *"
                  value={submitName}
                  onChange={e => setSubmitName(e.target.value)}
                  style={{ ...S.btn, padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontFamily: C.fBody, fontSize: 12 }}
                />
                <input
                  placeholder="Your name (optional)"
                  value={submitTuner}
                  onChange={e => setSubmitTuner(e.target.value)}
                  style={{ ...S.btn, padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontFamily: C.fBody, fontSize: 12 }}
                />
                <input
                  placeholder="Share code (9 digits, optional)"
                  value={submitCode}
                  onChange={e => setSubmitCode(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  maxLength={9}
                  style={{ ...S.btn, padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontFamily: C.fBody, fontSize: 12 }}
                />
                {submitCode && submitCode.length !== 9 && (
                  <div style={{ fontSize: 11, color: C.red }}>Share code must be exactly 9 digits</div>
                )}
                <select
                  value={submitDiscipline}
                  onChange={e => setSubmitDiscipline(e.target.value)}
                  style={{ ...S.btn, padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontFamily: C.fBody, fontSize: 12 }}
                >
                  {['Road Racing', 'Dirt Racing', 'Cross Country', 'Drag Racing', 'Street Racing', 'Drift', 'Rally'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <button
                  onClick={handleSubmit}
                  disabled={!submitName.trim() || submitting}
                  style={{ ...S.btn, padding: "12px", background: submitName.trim() ? C.accent : C.card, border: `1px solid ${submitName.trim() ? C.accent : C.border}`, borderRadius: 10, color: submitName.trim() ? "#fff" : C.muted, fontFamily: C.fBody, fontSize: 13, fontWeight: 600, opacity: submitting ? 0.6 : 1 }}
                >
                  {submitting ? 'Submitting...' : 'Submit tune'}
                </button>
              </div>
            </div>
          )}

          {loading && (
            <div style={{ textAlign: "center", padding: 40, color: C.muted }}>Loading community tunes...</div>
          )}
          {error && (
            <div style={{ textAlign: "center", padding: 40, color: C.red }}>{error}</div>
          )}
          {!loading && !error && tunes.length === 0 && (
            <div style={{ textAlign: "center", padding: 40, color: C.muted }}>No community tunes yet. Be the first to submit!</div>
          )}

          {tunes.map(tune => (
            <div key={tune.id} style={{ ...S.card, padding: 14, marginBottom: 10, borderRadius: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{tune.tune_name}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>
                    {tune.car_make} {tune.car_model}
                    {tune.pi_class ? ` · ${tune.pi_class}${tune.pi_value}` : ''}
                  </div>
                  <div style={{ fontSize: 11, color: C.dim, marginTop: 2 }}>
                    by {tune.tuner_name || 'Anonymous'} · {tune.discipline}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: 8 }}>
                  <button
                    onClick={() => handleVote(tune.id, 'up')}
                    style={{ ...S.btn, padding: "4px 8px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, color: C.green, fontSize: 12, cursor: "pointer" }}
                  >
                    ▲
                  </button>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.text, minWidth: 20, textAlign: "center" }}>
                    {tune.votes || 0}
                  </span>
                  <button
                    onClick={() => handleVote(tune.id, 'down')}
                    style={{ ...S.btn, padding: "4px 8px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, color: C.red, fontSize: 12, cursor: "pointer" }}
                  >
                    ▼
                  </button>
                </div>
              </div>
              {tune.share_code && (
                <div style={{ fontSize: 11, color: C.ice2, fontFamily: C.fMono, marginTop: 4 }}>
                  Share: {tune.share_code}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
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
  const [overlay, setOverlay] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved === 'light') setIsDarkMode(false)
    else if (saved === 'dark') setIsDarkMode(true)
  }, [])

  // Auto-import a tune from ?code= URL parameter on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    if (!code) return
    try {
      const decoded = decodeShareCode(code)
      if (decoded && decoded.appState) {
        setAppState(decoded.appState)
        setTunePages(decoded.tunePages || {})
        setScreen('output')
        window.scrollTo({ top: 0, behavior: 'smooth' })
        const url = new URL(window.location.href)
        url.searchParams.delete('code')
        window.history.replaceState({}, '', url.toString())
      }
    } catch (e) {
      console.error('Auto-import from ?code= failed:', e)
    }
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
    setOverlay(null)
    setScreen("input")
  }
  const handleSaveUnits = (units, device) => {
    setAppState((prev) => ({ ...prev, units, inputDevice: device }))
  }

  const handleGoToPaintLab = () => {
    setScreen('paintlab')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openSavedTunes = () => {
    const saved = LS.get("tl_v1_saves", [])
    if (!Array.isArray(saved) || saved.length === 0) {
      setToast("No saved tunes yet — generate and save one first.")
    }
    setOverlay("mytunes")
  }

  const handleLoadSavedTune = (saved) => {
    if (!saved || !saved.appState) return
    try {
      const defaultState = {
        make: "",
        model: "",
        year: "",
        pi: 500,
        driveType: "RWD",
        tuneId: "Balanced",
        carClass: "N/A",
        units: { weight: "lbs", springs: "lbs/in", pressure: "psi", speed: "mph" },
        inputDevice: "controller",
        surface: "Road",
        weight: 3500,
        weightDist: 50,
        redlineRpm: 7000,
        peakTorqueRpm: 4000,
        maxTorque: 400,
        topspeed: 155,
        gears: 6,
        tireWF: "275/35R19",
        tireWR: "275/35R19",
        compound: "Sport",
        hasAero: false,
        aeroF: 150,
        aeroR: 150,
        dragCd: 0.32,
        feelBalance: 50,
        feelAggression: 50,
        stockFd: null,
        stockGears: null,
        includeGearing: true,
        customFinalDrive: null,
        customGearRatios: null,
        dragDist: "quarter",
        arbMode: "standard",
        gameVersion: "FH6",
      }
      const savedUnits = saved.appState.units ?? {}
      const mergedUnits = {
        weight: savedUnits.weight ?? defaultState.units.weight,
        springs: savedUnits.springs ?? defaultState.units.springs,
        pressure: savedUnits.pressure ?? defaultState.units.pressure,
        speed: savedUnits.speed ?? defaultState.units.speed,
      }
      const normalizeDragDist = (val) => {
        if (!val) return "quarter"
        const v = val.toLowerCase().trim()
        if (v.includes("quarter") || v.includes("1/4")) return "quarter"
        if (v.includes("eighth") || v.includes("1/8")) return "eighth"
        if (v.includes("top") || v.includes("half") || v.includes("mile")) return "top"
        return "quarter"
      }
      const normalizedDragDist = normalizeDragDist(saved.appState.dragDist ?? defaultState.dragDist)
      const appState = {
        ...defaultState,
        ...saved.appState,
        units: mergedUnits,
        dragDist: normalizedDragDist,
        gameVersion: "FH6",
      }
      setAppState(appState)
      if (saved.tunePages && Object.keys(saved.tunePages).length) {
        setTunePages(saved.tunePages)
      } else {
        const generated = clampTunePages(calcTune(appState))
        setTunePages(generated)
      }
      setScreen('output')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setToast('Tune loaded!')
    } catch (e) {
      console.error('Load tune failed:', e)
      setToast('Failed to load tune — see console for details')
    }
  }

  return (
    <div
      style={{
        height: "100vh",
        position: "relative",
        background: `radial-gradient(ellipse at top, rgba(10, 14, 23, 0.85) 0%, #0a0e17 100%)`,
        color: C.text,
        fontFamily: C.fBody,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <TokyoBackground isDarkMode={true} getSecureAssetUrl={getSecureAssetUrl} />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500&family=Share+Tech+Mono&display=swap" />
      <style dangerouslySetInnerHTML={{ __html: getThemeStyle(isDarkMode) }}></style>
      
      {/* Modern Header with Glass Effect */}
      <div
        style={{
          background: `linear-gradient(180deg, rgba(10, 14, 23, 0.92) 0%, rgba(10, 14, 23, 0.88) 100%)`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid rgba(148, 163, 184, 0.2)`,
          padding: `calc(env(safe-area-inset-top, 0px) + 12px) 20px 12px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
          zIndex: 100,
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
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
            onClick={() => setOverlay("mytunes")}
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
            <Upload size={14} />
            <span>Load Tune</span>
          </button>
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
            <Suspense fallback={<div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontFamily: C.fBody, background: `radial-gradient(ellipse at center, ${C.surface}20 0%, transparent 70%)` }}>Loading tune input...</div>}>
              <InputScreen appState={appState} setAppState={setAppState} onGenerate={handleGenerate} onLoadTune={() => setOverlay("mytunes")} />
            </Suspense>
          ) : screen === "paintlab" ? (
            <PaintLabErrorBoundary fallback={<div style={{padding:40,textAlign:"center",color:C.red}}>PaintLab error — please reload</div>}>
              <PaintLabScreen
                onBack={() => setScreen("output")}
                accentColor={TUNE_MODES.find(t=>t.id===appState.tuneId)?.color||C.accent}
                isDarkMode={isDarkMode}
              />
            </PaintLabErrorBoundary>
          ) : (
            <OutputScreen
              appState={appState}
              setAppState={setAppState}
              tunePages={tunePages}
              setTunePages={setTunePages}
              onBack={handleNewTune}
              onNewTune={handleNewTune}
              units={appState.units}
              inputDevice={appState.inputDevice}
              onSaveUnits={handleSaveUnits}
              onGoToPaintLab={handleGoToPaintLab}
              onLoadTune={() => setOverlay("mytunes")}
              onLoadSaved={handleLoadSavedTune}
              onOpenCommunity={() => setCommunityOpen(true)}
              overlay={overlay}
              setOverlay={setOverlay}
              setScreen={setScreen}
            />
          )}
        </div>
      </div>

      {/* Modern Community Modal */}
      {communityOpen && (
        <CommunityTunesPanel
          onClose={() => setCommunityOpen(false)}
          appState={appState}
          tunePages={tunePages}
        />
      )}
    </div>
  )
}






