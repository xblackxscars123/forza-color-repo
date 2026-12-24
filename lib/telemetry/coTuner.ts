// Co-Tuner analysis engine - suggests tune changes based on telemetry
import { ForzaTelemetry } from './forzaParser'

export interface TireAnalysis {
  temps: { fl: number, fr: number, rl: number, rr: number }
  tempSpread: { front: number, rear: number }
  optimal: boolean
  suggestion: string | null
}

export interface BalanceAnalysis {
  understeer: number // 0-1
  oversteer: number // 0-1
  suggestion: string | null
  confidence: number
}

export interface SuspensionAnalysis {
  bumpVelocities: { fl: number, fr: number, rl: number, rr: number }
  tooSoft: boolean
  tooStiff: boolean
  suggestion: string | null
}

export interface CoTunerSuggestion {
  category: 'tires' | 'arbs' | 'springs' | 'dampers' | 'alignment' | 'brake' | 'diff'
  priority: 'high' | 'medium' | 'low'
  issue: string
  suggestion: string
  action: string
  confidence: number
  applyKey?: string
  applyDelta?: number
}

export class CoTuner {
  private history: ForzaTelemetry[] = []
  private maxHistory = 500
  
  addFrame(frame: ForzaTelemetry) {
    this.history.push(frame)
    if (this.history.length > this.maxHistory) {
      this.history.shift()
    }
  }
  
  analyzeTires(): TireAnalysis {
    const recent = this.history.slice(-50)
    if (recent.length === 0) {
      return {
        temps: { fl: 0, fr: 0, rl: 0, rr: 0 },
        tempSpread: { front: 0, rear: 0 },
        optimal: true,
        suggestion: null
      }
    }
    
    const avg = recent[recent.length - 1]
    const temps = {
      fl: avg.tireTempFrontLeft,
      fr: avg.tireTempFrontRight,
      rl: avg.tireTempRearLeft,
      rr: avg.tireTempRearRight
    }
    
    const frontAvg = (temps.fl + temps.fr) / 2
    const rearAvg = (temps.rl + temps.rr) / 2
    const tempSpread = {
      front: Math.abs(temps.fl - temps.fr),
      rear: Math.abs(temps.rl - temps.rr)
    }
    
    let suggestion = null
    // Optimal range ~80-95°C for race tires
    if (frontAvg < 70) {
      suggestion = 'Tire pressures too high or cold - lower pressures or build more heat'
    } else if (frontAvg > 105) {
      suggestion = 'Tire pressures too low - increase pressures to reduce temps'
    } else if (tempSpread.front > 10) {
      suggestion = 'Front tire pressure imbalance - adjust pressures for even temps'
    }
    
    return { temps, tempSpread, optimal: !suggestion, suggestion }
  }
  
  analyzeBalance(): BalanceAnalysis {
    const recent = this.history.slice(-100)
    if (recent.length < 10) {
      return { understeer: 0, oversteer: 0, suggestion: null, confidence: 0 }
    }
    
    // Simple analysis based on slip angles and G-forces
    let understeerCount = 0
    let oversteerCount = 0
    
    for (let i = 1; i < recent.length; i++) {
      const frame = recent[i]
      const gForce = Math.sqrt(frame.accelerationX * frame.accelerationX + frame.accelerationZ * frame.accelerationZ)
      
      // High slip on front = understeer tendency
      if (Math.abs(frame.tireSlipAngleFrontLeft) > 0.1 && gForce > 0.5) {
        understeerCount++
      }
      // High slip on rear = oversteer tendency  
      if (Math.abs(frame.tireSlipAngleRearLeft) > 0.15 && gForce > 0.5) {
        oversteerCount++
      }
    }
    
    const understeer = understeerCount / recent.length
    const oversteer = oversteerCount / recent.length
    
    let suggestion = null
    if (understeer > 0.3 && oversteer < 0.2) {
      suggestion = 'Understeer detected - increase rear ARB, soften front springs, or increase rear tire pressure'
    } else if (oversteer > 0.3 && understeer < 0.2) {
      suggestion = 'Oversteer detected - increase front ARB, soften rear springs, or increase front tire pressure'
    }
    
    return {
      understeer,
      oversteer,
      suggestion,
      confidence: Math.min(recent.length / 50, 1)
    }
  }
  
  getSuggestions(): CoTunerSuggestion[] {
    const suggestions: CoTunerSuggestion[] = []
    const tireAnalysis = this.analyzeTires()
    const balanceAnalysis = this.analyzeBalance()
    
if (tireAnalysis.suggestion) {
      suggestions.push({
        category: 'tires',
        priority: 'high',
        issue: 'Tire temperature issues',
        suggestion: tireAnalysis.suggestion,
        action: 'Adjust compound',
        confidence: 0.8,
        applyKey: 'compound',
        applyDelta: 0
      })
    }
    
    if (balanceAnalysis.suggestion) {
      const understeer = balanceAnalysis.understeer > balanceAnalysis.oversteer
      suggestions.push({
        category: 'arbs',
        priority: 'high',
        issue: understeer ? 'Understeer' : 'Oversteer',
        suggestion: balanceAnalysis.suggestion,
        action: 'Adjust balance',
        confidence: balanceAnalysis.confidence,
        applyKey: 'feelBalance',
        applyDelta: understeer ? -15 : 15
      })
      suggestions.push({
        category: 'arbs',
        priority: 'medium',
        issue: understeer ? 'Understeer overall stiffness' : 'Oversteer overall stiffness',
        suggestion: understeer
          ? 'Increase overall stiffness to grip more - raise feel aggression slightly'
          : 'Reduce overall stiffness for more stability - lower feel aggression slightly',
        action: 'Adjust aggression',
        confidence: balanceAnalysis.confidence,
        applyKey: 'feelAggression',
        applyDelta: understeer ? 10 : -10
      })
    }
    
    return suggestions.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 }
      return priority[b.priority] - priority[a.priority]
    })
  }
  
  clear() {
    this.history = []
  }
}
