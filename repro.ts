// Reproduce the playwright test's state through the new engine.
import { calcTune } from './lib/utils/tune-engine.ts'

const state = {
  make: 'Porsche', model: '911', year: '2020',
  pi: 500, driveType: 'RWD', carClass: 'B',
  tuneId: 'Balanced', units: { weight: 'lbs', springs: 'lbs/in', pressure: 'psi', speed: 'mph' },
  inputDevice: 'controller', surface: 'Road', gameVersion: 'FH6',
  weight: 3200, weightDist: 40,
  redlineRpm: 7500, peakTorqueRpm: 4500, maxTorque: 350, topspeed: 190,
  gears: 6, tireWF: '235/40R18', tireWR: '235/40R18', compound: 'Sport',
  hasAero: false, aeroF: 150, aeroR: 150, dragCd: 0.32, dragDist: 'quarter',
  feelBalance: 50, feelAggression: 50,
  stockFd: 3.5, stockGears: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9], includeGearing: true,
}

try {
  const pages = calcTune(state)
  console.log('OK pages:', Object.keys(pages))
  for (const [k, v] of Object.entries(pages)) {
    console.log(' ', k, Array.isArray((v as any)?.values) ? `${(v as any).values.length} vals` : v)
  }
} catch (e) {
  console.error('THREW:', (e as Error).message)
  console.error((e as Error).stack)
}