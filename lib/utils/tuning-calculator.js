import { FH5Calculator } from './fh5-calculator'
import { FH6Calculator } from './fh6-calculator'
import { clampTuneRecord } from './tuneLimits'

export class TuningCalculator {
  constructor(carData, options = {}) {
    this.gameVersion = options.gameVersion || 'FH6'
    this.compound = options.compound || 'Sport'
    if (this.gameVersion === 'FH5') {
      this.calculator = new FH5Calculator(carData, options)
    } else {
      this.calculator = new FH6Calculator(carData, options)
    }
  }

  _withCompound(record) {
    return { ...record, compound: this.compound }
  }

  _mapTuneType(tuneId) {
    const map = {
      'Race': 'Track',
      'Touge': 'Track',
      'Wangan': 'Track',
      'Drift': 'Drift',
      'Drag': 'Drag Racing',
      'Rally': 'Rally',
      'General': 'Basic (General)',
      'Rain': 'Snow / Ice',
      'Grip/Race': 'Track',
      'Drag Racing': 'Drag Racing',
      'Off-road': 'Off-road',
      'Cross-country': 'Cross-country',
      'Snow / Ice': 'Snow / Ice',
      'Buggy / Truck': 'Buggy / Truck',
    }
    return map[tuneId] || 'Basic (General)'
  }

  calculateTune(tuneId = 'General') {
    const mappedType = this._mapTuneType(tuneId)
    return this._withCompound(clampTuneRecord(this.calculator.getTuneTypeRecommendations(mappedType)))
  }

  calculateBaseTune() {
    return this._withCompound(clampTuneRecord(this.calculator.calculateBaseTune()))
  }

  getTrackRecommendations(trackType) {
    return this._withCompound(clampTuneRecord(this.calculator.getTrackRecommendations(trackType)))
  }

  getStyleRecommendations(style) {
    return this._withCompound(clampTuneRecord(this.calculator.getStyleRecommendations(style)))
  }

  getTuneTypeRecommendations(tuneType) {
    return this._withCompound(clampTuneRecord(this.calculator.getTuneTypeRecommendations(tuneType)))
  }

  // Delegate advanced FH6 physics methods to the underlying calculator
  calculateAsymmetricDamping(position) {
    return this.calculator.calculateAsymmetricDamping(position)
  }
  calculateEffectiveSpringRate(position) {
    return this.calculator.calculateEffectiveSpringRate(position)
  }
  calculateRollStiffness(position) {
    return this.calculator.calculateRollStiffness(position)
  }
  calculateDeflection(position) {
    return this.calculator.calculateDeflection(position)
  }
  calculateAeroCompression(position, aeroFrontKg, aeroRearKg) {
    return this.calculator.calculateAeroCompression(position, aeroFrontKg, aeroRearKg)
  }
  getTireSpringRate() {
    return this.calculator.getTireSpringRate()
  }
}

// Re-export TRACK_TYPES and TRACKS from fh5-calculator (shared logic/constants)
export { TRACK_TYPES, TRACKS } from './fh5-calculator'
