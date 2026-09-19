import { calcTune } from './lib/utils/tune-engine.ts'

// Simulate exactly what page.tsx's handleGenerate builds for "Porsche" + "911"
// (dbCars is null in tests, so found=null, weight=undefined, pi=500, etc.)
const state = {
  make: 'Porsche', model: '911', year: '',
  pi: 500, driveType: 'RWD', carClass: 'N/A',
  tuneId: 'Balanced',
  units: { weight: 'lbs', springs: 'lbs/in', pressure: 'psi', speed: 'mph' },
  inputDevice: 'controller', surface: 'Tarmac', gameVersion: 'FH6',
  weight: undefined, weightDist: 50,
  redlineRpm: 7000, peakTorqueRpm: 4500, maxTorque: 400, topspeed: 180,
  gears: 6, tireWF: '275/35R19', tireWR: '275/35R19', compound: 'Sport',
  hasAero: true, aeroF: 150, aeroR: 150, dragCd: 0.3, dragDist: 'quarter',
  feelBalance: 50, feelAggression: 50,
  stockFd: 3.5, stockGears: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9], includeGearing: true,
}

try {
  const pages = calcTune(state)
  console.log('OK pages:', Object.keys(pages))
} catch (e) {
  console.error('THREW:', (e as Error).message)
  console.error((e as Error).stack)
}