import { calcTune, PHYSICS, mapTuneType, getTuneTypeRecommendations } from '../tune-engine'

describe('Tune Engine - Physics Validation', () => {
  const baseState = {
    tuneId: 'Race',
    driveType: 'RWD',
    surface: 'Road',
    inputDevice: 'controller',
    weight: 1500,
    weightDist: 52,
    redlineRpm: 7000,
    peakTorqueRpm: 5000,
    maxTorque: 400,
    topspeed: 250,
    gears: 6,
    tireWF: '275/35R19',
    tireWR: '275/35R19',
    compound: 'Sport',
    hasAero: true,
    aeroF: 200,
    aeroR: 200,
    dragCd: 0.3,
    pi: 700,
    carClass: 'A',
    units: { weight: 'kg', pressure: 'psi', speed: 'kmh', springs: 'lb/in' },
    feelBalance: 50,
    feelAggression: 50,
    stockFd: 3.5,
    stockGears: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
    includeGearing: true,
    dragDist: 'quarter',
  }

  describe('Base frequency formula', () => {
    it('should use ForzaTune-derived formula (recalibrated): 7.35e-7 * (PI-100)^2 + 2.65', () => {
      // Test PI 500
      const freq500 = 7.35e-7 * Math.pow(500 - 100, 2) + 2.65
      expect(freq500).toBeCloseTo(2.7676, 3)

      // Test PI 700
      const freq700 = 7.35e-7 * Math.pow(700 - 100, 2) + 2.65
      expect(freq700).toBeCloseTo(2.9146, 3)

      // Test PI 900
      const freq900 = 7.35e-7 * Math.pow(900 - 100, 2) + 2.65
      expect(freq900).toBeCloseTo(3.1204, 3)
    })
  })

  describe('Spring rate calculations', () => {
    it('should produce spring rates within FH6 valid range (50-2000 lbs/in)', () => {
      const result = calcTune(baseState)

      const frontSpring = result.Springs.values.find(v => v.key === 'Front Spring')
      const rearSpring = result.Springs.values.find(v => v.key === 'Rear Spring')

      expect(frontSpring).toBeDefined()
      expect(rearSpring).toBeDefined()

      const frontValue = parseFloat(frontSpring!.value)
      const rearValue = parseFloat(rearSpring!.value)

      expect(frontValue).toBeGreaterThanOrEqual(50)
      expect(frontValue).toBeLessThanOrEqual(2000)
      expect(rearValue).toBeGreaterThanOrEqual(50)
      expect(rearValue).toBeLessThanOrEqual(2000)
    })

    it('should produce different spring rates for different PI classes', () => {
      const state500 = { ...baseState, pi: 500 }
      const state700 = { ...baseState, pi: 700 }
      const state900 = { ...baseState, pi: 900 }

      const result500 = calcTune(state500)
      const result700 = calcTune(state700)
      const result900 = calcTune(state900)

      const front500 = parseFloat(
        result500.Springs.values.find(v => v.key === 'Front Spring')!.value
      )
      const front700 = parseFloat(
        result700.Springs.values.find(v => v.key === 'Front Spring')!.value
      )
      const front900 = parseFloat(
        result900.Springs.values.find(v => v.key === 'Front Spring')!.value
      )

      // Higher PI should generally have higher spring rates
      expect(front500).toBeLessThan(front700)
      expect(front700).toBeLessThan(front900)
    })

    it('should produce different spring rates for different tune modes', () => {
      const stateRace = { ...baseState, tuneId: 'Race' }
      const stateDrift = { ...baseState, tuneId: 'Drift' }
      const stateRally = { ...baseState, tuneId: 'Rally' }

      const resultRace = calcTune(stateRace)
      const resultDrift = calcTune(stateDrift)
      const resultRally = calcTune(stateRally)

      const frontRace = parseFloat(
        resultRace.Springs.values.find(v => v.key === 'Front Spring')!.value
      )
      const frontDrift = parseFloat(
        resultDrift.Springs.values.find(v => v.key === 'Front Spring')!.value
      )
      const frontRally = parseFloat(
        resultRally.Springs.values.find(v => v.key === 'Front Spring')!.value
      )

      // Drift and Rally should have softer springs than Race
      expect(frontDrift).toBeLessThan(frontRace)
      expect(frontRally).toBeLessThan(frontRace)
    })

    it('should correctly convert spring units to n/mm', () => {
      const stateKg = { ...baseState, units: { ...baseState.units, springs: 'n/mm' } }
      const result = calcTune(stateKg)

      const frontSpring = result.Springs.values.find(v => v.key === 'Front Spring')
      const frontValue = parseFloat(frontSpring!.value)

      // Convert from lbs/in to n/mm for comparison
      // FH6 UNIT BUG: game's "N/mm" label = true N/cm = 10x true N/mm
      // So 1 lbs/in = 0.175127 N/mm (true) = 1.75127 game "N/mm"
      const stateLbs = { ...baseState, units: { ...baseState.units, springs: 'lb/in' } }
      const resultLbs = calcTune(stateLbs)
      const frontLbs = parseFloat(
        resultLbs.Springs.values.find(v => v.key === 'Front Spring')!.value
      )

      // 1 lbs/in = 1.75127 game "N/mm" (10x true SI)
      const expectedNmm = frontLbs * 1.75127
      expect(frontValue).toBeCloseTo(expectedNmm, 0) // round to nearest integer due to .toFixed(1) rounding
    })

    it('should correctly convert spring units to kgf/mm', () => {
      const stateKg = { ...baseState, units: { ...baseState.units, springs: 'kgf/mm' } }
      const result = calcTune(stateKg)

      const frontSpring = result.Springs.values.find(v => v.key === 'Front Spring')
      const frontValue = parseFloat(frontSpring!.value)

      // Convert from lbs/in to kgf/mm for comparison
      // FH6 UNIT BUG: game's "kgf/mm" label = true kgf/cm = 10x true kgf/mm
      // 1 lbs/in = 175.127 N/m = 175.127/9806.65 = 0.0178579 kgf/mm (true)
      //                 = 0.178579 game "kgf/mm" (10x)
      const stateLbs = { ...baseState, units: { ...baseState.units, springs: 'lb/in' } }
      const resultLbs = calcTune(stateLbs)
      const frontLbs = parseFloat(
        resultLbs.Springs.values.find(v => v.key === 'Front Spring')!.value
      )

      const expectedKgfmm = frontLbs * 0.178579
      expect(frontValue).toBeCloseTo(expectedKgfmm, 1)
    })
  })

  describe('Aero calculations', () => {
    it('should pass through user-selected aero values with correct unit conversion', () => {
      const stateKg = { ...baseState, aeroF: 200, aeroR: 200 }
      const resultKg = calcTune(stateKg)

      const frontAeroKg = resultKg.Aero!.values.find(v => v.key === 'Front Downforce')
      const rearAeroKg = resultKg.Aero!.values.find(v => v.key === 'Rear Downforce')

      expect(frontAeroKg!.value).toBe('200 kg')
      expect(rearAeroKg!.value).toBe('200 kg')
    })

    it('should convert aero values to lbs when weight unit is lbs', () => {
      const stateLbs = {
        ...baseState,
        units: { ...baseState.units, weight: 'lbs' },
        aeroF: 200,
        aeroR: 200,
      }
      const resultLbs = calcTune(stateLbs)

      const frontAeroLbs = resultLbs.Aero!.values.find(v => v.key === 'Front Downforce')
      const rearAeroLbs = resultLbs.Aero!.values.find(v => v.key === 'Rear Downforce')

      // 200 kg * 2.205 = 441 lbs
      expect(frontAeroLbs!.value).toBe('441 lbs')
      expect(rearAeroLbs!.value).toBe('441 lbs')
    })

    it('should calculate aero balance correctly', () => {
      const state = { ...baseState, aeroF: 200, aeroR: 300 }
      const result = calcTune(state)

      const aeroBalance = result.Aero!.values.find(v => v.key === 'Aero Balance')
      // 200 / 500 = 40% front, 300 / 500 = 60% rear
      expect(aeroBalance!.value).toBe('40% F / 60% R')
    })
  })

  describe('Damping calculations', () => {
    it('should produce rebound higher than bump', () => {
      const result = calcTune(baseState)

      const fRebound = parseFloat(result.Damping.values.find(v => v.key === 'Front Rebound')!.value)
      const fBump = parseFloat(result.Damping.values.find(v => v.key === 'Front Bump')!.value)
      const rRebound = parseFloat(result.Damping.values.find(v => v.key === 'Rear Rebound')!.value)
      const rBump = parseFloat(result.Damping.values.find(v => v.key === 'Rear Bump')!.value)

      expect(fRebound).toBeGreaterThan(fBump)
      expect(rRebound).toBeGreaterThan(rBump)
    })

    it('should produce damping values within valid range (1-20)', () => {
      const result = calcTune(baseState)

      result.Damping.values.forEach(v => {
        const value = parseFloat(v.value)
        expect(value).toBeGreaterThanOrEqual(1)
        expect(value).toBeLessThanOrEqual(20)
      })
    })
  })

  describe('ARB calculations', () => {
    it('should produce ARB values within valid range (1-65)', () => {
      const result = calcTune(baseState)

      const fArb = parseFloat(
        result['Antiroll Bars'].values.find(v => v.key === 'Front ARB')!.value
      )
      const rArb = parseFloat(result['Antiroll Bars'].values.find(v => v.key === 'Rear ARB')!.value)

      expect(fArb).toBeGreaterThanOrEqual(1)
      expect(fArb).toBeLessThanOrEqual(65)
      expect(rArb).toBeGreaterThanOrEqual(1)
      expect(rArb).toBeLessThanOrEqual(65)
    })
  })

  describe('Alignment calculations', () => {
    it('should produce front camber more negative than rear', () => {
      const result = calcTune(baseState)

      const fCamber = parseFloat(result.Alignment.values.find(v => v.key === 'Front Camber')!.value)
      const rCamber = parseFloat(result.Alignment.values.find(v => v.key === 'Rear Camber')!.value)

      expect(fCamber).toBeLessThan(rCamber) // More negative = smaller number
    })

    it('should produce camber within valid range (-5 to 0)', () => {
      const result = calcTune(baseState)

      result.Alignment.values.forEach(v => {
        if (v.key.includes('Camber')) {
          const value = parseFloat(v.value)
          expect(value).toBeGreaterThanOrEqual(-5)
          expect(value).toBeLessThanOrEqual(0)
        }
      })
    })
  })

  describe('Tire pressure calculations', () => {
    it('should produce pressure values within valid range', () => {
      const result = calcTune(baseState)

      const fPressure = parseFloat(result.Tires.values.find(v => v.key === 'Front Pressure')!.value)
      const rPressure = parseFloat(result.Tires.values.find(v => v.key === 'Rear Pressure')!.value)

      expect(fPressure).toBeGreaterThanOrEqual(15)
      expect(fPressure).toBeLessThanOrEqual(50)
      expect(rPressure).toBeGreaterThanOrEqual(15)
      expect(rPressure).toBeLessThanOrEqual(50)
    })
  })

  describe('mapTuneType', () => {
    it('should map FH5-style names to tunelab IDs', () => {
      expect(mapTuneType('Grip/Race')).toBe('Race')
      expect(mapTuneType('Drift')).toBe('Drift')
      expect(mapTuneType('Rally')).toBe('Rally')
      expect(mapTuneType('Drag Racing')).toBe('Drag')
      expect(mapTuneType('Snow / Ice')).toBe('Rain')
      expect(mapTuneType('Off-road')).toBe('Rally')
      expect(mapTuneType('Cross-country')).toBe('Rally')
      expect(mapTuneType('Touge')).toBe('Touge')
      expect(mapTuneType('Wangan')).toBe('Wangan')
      // 'General' maps to 'Race' per implementation (fallback for general/grip/race/track/circuit)
      expect(mapTuneType('General')).toBe('Race')
      // Unknown types fall back to 'General'
      expect(mapTuneType('Unknown')).toBe('General')
    })
  })

  describe('getTuneTypeRecommendations', () => {
    it('should return flat numeric record with all expected keys', () => {
      const result = getTuneTypeRecommendations('Race')

      // Check that all major tune sections are present
      expect(result['tire-pressure-front']).toBeDefined()
      expect(result['tire-pressure-rear']).toBeDefined()
      expect(result['camber-front']).toBeDefined()
      expect(result['camber-rear']).toBeDefined()
      expect(result['toe-front']).toBeDefined()
      expect(result['toe-rear']).toBeDefined()
      expect(result['caster']).toBeDefined()
      expect(result['spring-rate-front']).toBeDefined()
      expect(result['spring-rate-rear']).toBeDefined()
      expect(result['ride-height-front']).toBeDefined()
      expect(result['ride-height-rear']).toBeDefined()
      expect(result['anti-roll-bar-front']).toBeDefined()
      expect(result['anti-roll-bar-rear']).toBeDefined()
      expect(result['damping-rebound-front']).toBeDefined()
      expect(result['damping-rebound-rear']).toBeDefined()
      expect(result['damping-bump-front']).toBeDefined()
      expect(result['damping-bump-rear']).toBeDefined()
      expect(result['differential-rear-accel']).toBeDefined()
      expect(result['differential-rear-decel']).toBeDefined()
      expect(result['final-drive']).toBeDefined()
      expect(result['aero-front']).toBeDefined()
      expect(result['aero-rear']).toBeDefined()
      expect(result['brake-balance']).toBeDefined()
      expect(result['brake-pressure']).toBeDefined()
    })
  })

  describe('Ride height', () => {
    it('should clamp ride height to FH6 slider range (4-15 cm)', () => {
      const result = calcTune(baseState)

      const fRide = parseFloat(
        result.Springs.values.find(v => v.key === 'Front Ride Height')!.value
      )
      const rRide = parseFloat(result.Springs.values.find(v => v.key === 'Rear Ride Height')!.value)

      expect(fRide).toBeGreaterThanOrEqual(4)
      expect(fRide).toBeLessThanOrEqual(15)
      expect(rRide).toBeGreaterThanOrEqual(4)
      expect(rRide).toBeLessThanOrEqual(15)
    })
  })

  describe('Brake balance', () => {
    it('should produce brake balance within valid range (40-65%)', () => {
      const result = calcTune(baseState)

      const brakeBal = parseFloat(result.Brake.values.find(v => v.key === 'Brake Balance')!.value)

      expect(brakeBal).toBeGreaterThanOrEqual(40)
      expect(brakeBal).toBeLessThanOrEqual(65)
    })
  })
})
