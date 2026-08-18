const fs = require('fs');
const cars = JSON.parse(fs.readFileSync('cars.json', 'utf8')).cars;

function getPriorForCar(car) {
  const key = `${car.make} ${car.model}`.toLowerCase();
  const makeLower = car.make.toLowerCase();
  const modelLower = car.model.toLowerCase();
  const cls = car.cls || 'A';
  const drive = car.drive || 'RWD';
  const weight = car.weight || 1500;

  let bias = 'neutral';
  let arbFront = 0, arbRear = 0;
  let camberFront = 0, camberRear = 0;
  let rideFront = 0, rideRear = 0;
  let note = '';

  // Specific car overrides
  if (makeLower.includes('porsche') && modelLower.includes('911')) {
    bias = 'neutral';
    arbFront = -2; arbRear = +2;
    camberFront = -0.2; camberRear = -0.1;
    rideFront = -0.5; rideRear = -0.3;
    note = 'Rear-engine: extra rear ride height and ARB prevents snap oversteer.';
  } else if (makeLower.includes('ferrari')) {
    bias = 'neutral';
    arbFront = -1; arbRear = +1;
    camberFront = -0.2; camberRear = -0.1;
    note = 'Mid/rear-engine: balanced setup with slight rear stability bias.';
  } else if (makeLower.includes('lamborghini')) {
    bias = 'understeer';
    arbFront = +2; arbRear = -1;
    camberFront = -0.3;
    note = 'AWD/Lambo tends to understeer: soften front ARB, add front camber.';
  } else if (makeLower.includes('nissan') && modelLower.includes('skyline')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -2;
    camberRear = -0.2;
    note = 'RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation.';
  } else if (makeLower.includes('mazda') && modelLower.includes('rx-7')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Front-mid engine RWD: prone to lift-off oversteer, increase rear toe-in.';
  } else if (makeLower.includes('toyota') && modelLower.includes('supra')) {
    bias = 'understeer';
    arbFront = -2; arbRear = +1;
    camberFront = -0.2;
    note = 'Front-engine RWD: tends to push, soften front ARB for rotation.';
  } else if (makeLower.includes('ford') && modelLower.includes('mustang')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine RWD muscle car: reduce understeer with softer front ARB.';
  } else if (makeLower.includes('honda') && modelLower.includes('civic')) {
    bias = 'understeer';
    arbFront = -2; arbRear = +1;
    camberFront = -0.3; camberRear = -0.1;
    note = 'FWD: reduce understeer with less front ARB, more rear camber.';
  } else if (makeLower.includes('bmw') && modelLower.includes('m3')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Balanced RWD: slight front camber for turn-in, standard ARB split.';
  } else if (makeLower.includes('subaru') && modelLower.includes('impreza')) {
    bias = 'neutral';
    arbFront = -1; arbRear = +1;
    note = 'AWD: balanced setup, slight rear bias for stability.';
  } else if (makeLower.includes('mclaren')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap.';
  } else if (makeLower.includes('aston martin')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'GT cruiser: balanced, prioritize stability over ultimate turn-in.';
  } else if (makeLower.includes('mercedes') && modelLower.includes('amg gt')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine V8: tends to push, soften front ARB for rotation.';
  } else if (makeLower.includes('mercedes') && modelLower.includes('a 45')) {
    bias = 'understeer';
    arbFront = -2; arbRear = +1;
    camberFront = -0.3;
    note = 'Hot hatch FWD: reduce understeer with softer front ARB, more rear camber.';
  } else if (makeLower.includes('volkswagen') && modelLower.includes('golf')) {
    bias = 'understeer';
    arbFront = -2; arbRear = +1;
    camberFront = -0.3; camberRear = -0.1;
    note = 'FWD hatchback: reduce understeer with less front ARB, more rear camber.';
  } else if (makeLower.includes('audi') && modelLower.includes('r8')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Mid-engine AWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('audi') && (modelLower.includes('quattro') || modelLower.includes('rs'))) {
    bias = 'understeer';
    arbFront = +1; arbRear = -1;
    camberFront = -0.2;
    note = 'AWD sedan: tends to understeer, soften front ARB for rotation.';
  } else if (makeLower.includes('chevrolet') && modelLower.includes('corvette')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -1;
    camberRear = -0.1;
    note = 'Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly.';
  } else if (makeLower.includes('chevrolet') && modelLower.includes('camaro')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine RWD muscle: tends to push, soften front ARB.';
  } else if (makeLower.includes('dodge') && modelLower.includes('challenger')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine RWD muscle: heavy front end, soften front ARB.';
  } else if (makeLower.includes('dodge') && modelLower.includes('charger')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine RWD sedan: tends to push, soften front ARB.';
  } else if (makeLower.includes('mitsubishi') && modelLower.includes('evo')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'AWD rally legend: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('subaru') && modelLower.includes('wrx')) {
    bias = 'neutral';
    arbFront = -1; arbRear = +1;
    note = 'AWD rally: balanced setup, slight rear bias for stability.';
  } else if (makeLower.includes('mazda') && modelLower.includes('mx-5')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2; camberRear = -0.1;
    note = 'Lightweight RWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('honda') && modelLower.includes('nsx')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Mid-engine AWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('toyota') && modelLower.includes('ae86')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight RWD: prone to lift-off oversteer, reduce rear ARB.';
  } else if (makeLower.includes('lexus') && modelLower.includes('lfa')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Mid-engine V10: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('koenigsegg')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap.';
  } else if (makeLower.includes('pagani')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -1;
    camberRear = -0.1;
    note = 'Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction.';
  } else if (makeLower.includes('bugatti')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'AWD hypercar: heavy, tends to understeer, soften front ARB.';
  } else if (makeLower.includes('hennessey')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -1;
    note = 'Extreme power RWD: reduce rear ARB to manage traction.';
  } else if (makeLower.includes('rimac')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'AWD EV: heavy battery, tends to understeer, soften front ARB.';
  } else if (makeLower.includes('porsche') && modelLower.includes('cayman')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Mid-engine RWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('porsche') && modelLower.includes('boxster')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Mid-engine RWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('porsche') && modelLower.includes('panamera')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine AWD sedan: tends to push, soften front ARB.';
  } else if (makeLower.includes('porsche') && (modelLower.includes('macan') || modelLower.includes('cayenne'))) {
    bias = 'understeer';
    arbFront = -1; arbRear = +1;
    camberFront = -0.2;
    note = 'SUV AWD: tall and heavy, soften front ARB for turn-in.';
  } else if (makeLower.includes('bmw') && modelLower.includes('m4')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Balanced RWD: slight front camber for turn-in, standard ARB split.';
  } else if (makeLower.includes('bmw') && modelLower.includes('m5')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine RWD sedan: tends to push, soften front ARB.';
  } else if (makeLower.includes('audi') && modelLower.includes('tt')) {
    bias = 'understeer';
    arbFront = +1; arbRear = -1;
    camberFront = -0.2;
    note = 'AWD sports car: tends to understeer, soften front ARB.';
  } else if (makeLower.includes('mercedes') && modelLower.includes('c 63')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine V8 sedan: tends to push, soften front ARB.';
  } else if (makeLower.includes('mercedes') && modelLower.includes('sls')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -1;
    camberRear = -0.1;
    note = 'Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly.';
  } else if (makeLower.includes('aston martin') && modelLower.includes('vantage')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Front-engine RWD GT: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('aston martin') && modelLower.includes('db11')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Front-engine RWD GT: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('jaguar')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'GT cruiser: balanced, prioritize stability over ultimate turn-in.';
  } else if (makeLower.includes('land rover') || makeLower.includes('range rover')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +1;
    camberFront = -0.2;
    note = 'SUV AWD: tall and heavy, soften front ARB for turn-in.';
  } else if (makeLower.includes('jeep')) {
    bias = 'understeer';
    arbFront = 0; arbRear = 0;
    rideFront = 1; rideRear = 1;
    note = 'SUV: prioritize ground clearance, soft ARB for off-road compliance.';
  } else if (makeLower.includes('ram')) {
    bias = 'understeer';
    arbFront = 0; arbRear = 0;
    rideFront = 2; rideRear = 2;
    note = 'Truck: prioritize ground clearance and stability, soft ARB.';
  } else if (makeLower.includes('lotus')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap.';
  } else if (makeLower.includes('alfa romeo') && modelLower.includes('giulia')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Front-engine RWD sedan: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('alfa romeo') && modelLower.includes('4c')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Mid-engine RWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('maserati')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'GT cruiser: balanced, prioritize stability over ultimate turn-in.';
  } else if (makeLower.includes('bentley')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine AWD luxury GT: tends to push, soften front ARB.';
  } else if (makeLower.includes('rolls-royce') || makeLower.includes('bentley')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +1;
    camberFront = -0.2;
    note = 'Luxury sedan: prioritize comfort, soft ARB, slight front camber.';
  } else if (makeLower.includes('cadillac') && modelLower.includes('cts-v')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine V8 sedan: tends to push, soften front ARB.';
  } else if (makeLower.includes('cadillac') && modelLower.includes('ats-v')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Front-engine V6 sedan: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('lexus') && modelLower.includes('rc f')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +2;
    camberFront = -0.2;
    note = 'Front-engine V8 coupe: tends to push, soften front ARB.';
  } else if (makeLower.includes('infiniti') && modelLower.includes('q60')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Front-engine RWD coupe: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('acura') && modelLower.includes('nsx')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'Mid-engine AWD: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('acura') && modelLower.includes('integra')) {
    bias = 'understeer';
    arbFront = -2; arbRear = +1;
    camberFront = -0.3; camberRear = -0.1;
    note = 'FWD: reduce understeer with less front ARB, more rear camber.';
  } else if (makeLower.includes('hyundai') && modelLower.includes('veloster')) {
    bias = 'understeer';
    arbFront = -2; arbRear = +1;
    camberFront = -0.3;
    note = 'FWD hot hatch: reduce understeer with softer front ARB, more rear camber.';
  } else if (makeLower.includes('hyundai') && modelLower.includes('genesis')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +1;
    camberFront = -0.2;
    note = 'RWD coupe: tends to push, soften front ARB for rotation.';
  } else if (makeLower.includes('kia') && modelLower.includes('stinger')) {
    bias = 'understeer';
    arbFront = -1; arbRear = +1;
    camberFront = -0.2;
    note = 'RWD sedan: tends to push, soften front ARB for rotation.';
  } else if (makeLower.includes('volvo')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.1;
    note = 'FWD/AWD sedan: balanced, prioritize stability and comfort.';
  } else if (makeLower.includes('polestar')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'AWD performance EV: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes('formula drift')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -2;
    camberRear = -0.3;
    rideFront = -0.5; rideRear = -0.5;
    note = 'Drift build: maximum rear camber, soft front ARB for initiation.';
  } else if (makeLower.includes('formula dr')) {
    bias = 'oversteer';
    arbFront = +1; arbRear = -2;
    camberRear = -0.3;
    note = 'Drift build: maximum rear camber, soft front ARB for initiation.';
  } else if (makeLower.includes(' Ariel') || makeLower.includes('ariel')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap.';
  } else if (makeLower.includes('bac')) {
    bias = 'neutral';
    arbFront = 0; arbRear = 0;
    camberFront = -0.2;
    note = 'Lightweight RWD track car: balanced, slight front camber for turn-in.';
  } else if (makeLower.includes(' Caterham') || makeLower.includes('caterham')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap.';
  } else if (makeLower.includes('donkervoort')) {
    bias = 'oversteer';
    arbFront = +2; arbRear = -1;
    camberRear = -0.2;
    note = 'Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap.';
  } else if (drive === 'FWD') {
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

const priors = {};
cars.forEach(c => {
  const key = `${c.make} ${c.model}`.toLowerCase();
  if (!priors[key]) {
    priors[key] = getPriorForCar(c);
  }
});

console.log('Generated priors for', Object.keys(priors).length, 'unique cars');

// Output as JS object
let output = 'const CAR_PRIORS = {\n';
for (const [key, prior] of Object.entries(priors)) {
  const displayKey = key.charAt(0).toUpperCase() + key.slice(1);
  output += `  "${displayKey}": {\n`;
  output += `    bias: "${prior.bias}",\n`;
  output += `    arbFront: ${prior.arbFront},\n`;
  output += `    arbRear: ${prior.arbRear},\n`;
  output += `    camberFront: ${prior.camberFront},\n`;
  output += `    camberRear: ${prior.camberRear},\n`;
  output += `    rideHeightFront: ${prior.rideHeightFront},\n`;
  output += `    rideHeightRear: ${prior.rideHeightRear},\n`;
  output += `    note: "${prior.note}"\n`;
  output += `  },\n`;
}
output += '};\n';

fs.writeFileSync('scripts/car-priors-generated.js', output);
console.log('Saved to scripts/car-priors-generated.js');
