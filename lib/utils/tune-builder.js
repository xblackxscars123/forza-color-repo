import { TuningCalculator } from "./tuning-calculator"
import { clampValue, TUNE_LIMITS } from "./tuneLimits"

export function buildTune(state, opts = {}) {
  const {
    tuneId, driveType, surface, inputDevice, gameVersion = "FH6",
    weight, weightDist, redlineRpm, peakTorqueRpm, maxTorque,
    topspeed, gears, tireWF = "275", tireWR = "275", compound = "Sport",
    hasAero = true, dragCd = 0.3, pi = 500, carClass = "N/A",
    units, feelBalance = 50, feelAggression = 50, stockFd = 3.5, stockGears = [3.5, 2.5, 1.8, 1.4, 1.1, 0.9], includeGearing = true, dragDist = "quarter",
    make = "", model = "",
  } = state;

  const { getCarPrior = () => null } = opts;

  const prior = getCarPrior(make, model, carClass, driveType, wKg * 2.205);

  const wKg        = units.weight === "lbs" ? weight / 2.205 : weight;
  const torqueNm   = units.weight === "lbs" ? maxTorque * 1.356 : maxTorque;
  const frontPct   = weightDist / 100;

  const carTypeMap = {
    Race: 'Sports Car', Touge: 'Sports Car', Wangan: 'Sports Car',
    Drift: 'Sports Car', Drag: 'Supercar', Rally: 'Rally Car',
    General: 'Sports Car', Rain: 'Sports Car',
  };

  const carData = {
    type: carTypeMap[tuneId] || 'Sports Car',
    drivetrain: driveType,
    weight: wKg,
    piValue: pi,
    frontWeight: frontPct,
    power: torqueNm,
    stats: null,
    year: '',
    manufacturer: make,
    model: model,
    price: 0,
    rarity: 'Common',
    country: '',
    pi: { class: carClass, value: pi },
  };

  const calculator = new TuningCalculator(carData, {
    gameVersion,
    compound,
    weight: wKg,
    frontWeight: frontPct,
    gearCount: gears,
    handlingBalance: 0,
    bumpStiffness: 60,
    springFrequency: 2.5,
  });

  const baseTune = calculator.calculateTune(tuneId);

  const pUnit      = units.pressure;
  const sUnit      = units.springs;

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
  const pwr2wt   = torqueNm / (wKg / 1000);

  let fSpring = baseTune['spring-rate-front'];
  let rSpring = baseTune['spring-rate-rear'];
  let fRide = baseTune['ride-height-front'];
  let rRide = baseTune['ride-height-rear'];
  const fRebound = baseTune['damping-rebound-front'];
  const rRebound = baseTune['damping-rebound-rear'];
  const fBump = baseTune['damping-bump-front'];
  const rBump = baseTune['damping-bump-rear'];

  // Calculate advanced physics values
  const fAsymDamp = calculator.calculateAsymmetricDamping('front');
  const rAsymDamp = calculator.calculateAsymmetricDamping('rear');
  const fEffectiveSpring = calculator.calculateEffectiveSpringRate('front');
  const rEffectiveSpring = calculator.calculateEffectiveSpringRate('rear');
  const fRollStiff = calculator.calculateRollStiffness('front');
  const rRollStiff = calculator.calculateRollStiffness('rear');
  const fDeflection = calculator.calculateDeflection('front');
  const rDeflection = calculator.calculateDeflection('rear');
  const aeroF = baseTune['aero-front'];
  const aeroR = baseTune['aero-rear'];
  const fAeroComp = calculator.calculateAeroCompression('front', aeroF, aeroR);
  const rAeroComp = calculator.calculateAeroCompression('rear', aeroF, aeroR);
  const tireRate = calculator.getTireSpringRate();
  let fARB = baseTune['anti-roll-bar-front'];
  let rARB = baseTune['anti-roll-bar-rear'];
  const fAccel = baseTune['differential-front-accel'] || 0;
  const fDecel = baseTune['differential-front-decel'] || 0;
  const rAccel = baseTune['differential-rear-accel'];
  const rDecel = baseTune['differential-rear-decel'];
  const center = baseTune['differential-center'] || 0;
  let brakeBal = baseTune['brake-balance'];
  let brakePressure = baseTune['brake-pressure'];

  const balanceMod = (feelBalance - 50) / 200;
  fSpring = +(fSpring * (1 + balanceMod)).toFixed(1);
  rSpring = +(rSpring * (1 - balanceMod)).toFixed(1);

  const arbFeel = (feelAggression - 50) / 10;
  fARB = +Math.max(1, Math.min(65, fARB - arbFeel)).toFixed(1);
  rARB = +Math.max(1, Math.min(65, rARB + arbFeel)).toFixed(1);

  const wtAdj = (frontPct - 0.5) * 6;
  fARB = +Math.max(1, Math.min(65, fARB + wtAdj)).toFixed(1);
  rARB = +Math.max(1, Math.min(65, rARB - wtAdj)).toFixed(1);

  if (prior) {
    const pa = prior.arbFront || 0;
    const pb = prior.arbRear || 0;
    fARB = +Math.max(1, Math.min(65, (+fARB + pa)).toFixed(1));
    rARB = +Math.max(1, Math.min(65, (+rARB + pb)).toFixed(1));
    if (prior.rideHeightFront) fRide = clampValue(fRide + prior.rideHeightFront, TUNE_LIMITS.rideHeightCm);
    if (prior.rideHeightRear) rRide = clampValue(rRide + prior.rideHeightRear, TUNE_LIMITS.rideHeightCm);
  }

  const isHighPower = pwr2wt > 600;
  const trailRating = isDrift ? 6 : isDrag ? 3 : isRain ? 7 : isRally ? 6 : isWheel ? 9 : 7;

  const caster = baseTune.caster;

  let fCamber = baseTune['camber-front'];
  let rCamber = baseTune['camber-rear'];
  const fToe = baseTune['toe-front'];
  const rToe = baseTune['toe-rear'];

  if (isFWD) { fCamber = Math.max(fCamber - 0.2, -2.0); rCamber = Math.min(rCamber + 0.3, -0.2); }
  if (isRWD) { fCamber = Math.max(fCamber - 0.3, -2.0); }
  if (isAWD) {
    const avg = (fCamber + rCamber) / 2;
    fCamber = +(avg - 0.1).toFixed(1);
    rCamber = +(avg + 0.1).toFixed(1);
    if (fCamber >= rCamber) rCamber = +(fCamber + 0.3).toFixed(1);
  }

  if (prior) {
    if (prior.camberFront) fCamber = Math.max(fCamber + prior.camberFront, -2.5);
    if (prior.camberRear)  rCamber = Math.max(rCamber + prior.camberRear, -2.5);
  }

  if (isTouge) {
    fCamber = Math.max(fCamber - 0.3, -2.5);
    rCamber = Math.max(rCamber - 0.4, -2.5);
  }
  if (isWangan) {
    fCamber = Math.max(fCamber + 0.2, -2.5);
    rCamber = Math.max(rCamber + 0.2, -2.5);
  }

  let fpsi = baseTune['tire-pressure-front'];
  let rpsi = baseTune['tire-pressure-rear'];
  if (compound==="Race Slick"||compound==="Race Semi-Slick") { fpsi+=pUnit==="bar"?0.10:1.5; rpsi+=pUnit==="bar"?0.05:0.8; }
  if (compound==="Street"||compound==="Stock") { fpsi-=pUnit==="bar"?0.10:1.5; rpsi-=pUnit==="bar"?0.10:1.5; }
  if (compound==="Rally")  { fpsi-=pUnit==="bar"?0.15:2.0; rpsi-=pUnit==="bar"?0.15:2.0; }
  if (compound==="Snow")   { fpsi-=pUnit==="bar"?0.20:3.0; rpsi-=pUnit==="bar"?0.20:3.0; }
  if (compound==="Drag")   { fpsi+=pUnit==="bar"?0.05:0.5; rpsi-=pUnit==="bar"?0.20:3.0; }
  fpsi = pUnit === "bar" ? +clampValue(fpsi, [1.0, 3.45]).toFixed(2) : +clampValue(fpsi, TUNE_LIMITS.tirePressure).toFixed(1);
  rpsi = pUnit === "bar" ? +clampValue(rpsi, [1.0, 3.45]).toFixed(2) : +clampValue(rpsi, TUNE_LIMITS.tirePressure).toFixed(1);

  brakeBal = clampValue(brakeBal + Math.round((frontPct - 0.5) * 20) + (isFWD ? 4 : isRWD ? -3 : 0) + (isWheel ? 2 : 0), [40, 65]);
  brakePressure = clampValue(brakePressure, TUNE_LIMITS.brakePressure);

  let gearingData = null;
  if (includeGearing && (redlineRpm > 0 && peakTorqueRpm > 0 && topspeed > 0)) {
    const [tw, ta, tr] = (tireWR||"275/35R19").split(/[\/R]/).map(Number);
    const sidewall_mm   = tw * (ta / 100);
    const wheel_radius_mm = (tr * 25.4 / 2) + sidewall_mm;
    const circumference_m = 2 * Math.PI * wheel_radius_mm / 1000;
    const topKmh = units.speed === "mph" ? topspeed * 1.609 : topspeed;
    const activeGears = Math.max(2, Math.min(10, gears));
    const dragDefaults = isDrag ? {D:{red:6500,peak:4500},C:{red:7000,peak:5000},B:{red:7500,peak:5200},A:{red:8000,peak:5500},S1:{red:8500,peak:6000},S2:{red:9000,peak:6500},R:{red:9500,peak:7000},X:{red:10000,peak:7500}}[carClass] : null;
    const effectiveRedline = redlineRpm > 0 ? redlineRpm : (dragDefaults ? dragDefaults.red : 0);
    const effectivePeakRpm = peakTorqueRpm > 0 ? peakTorqueRpm : (dragDefaults ? dragDefaults.peak : 0);
    const effectiveTopspeed = topspeed > 0 ? topspeed : (units.speed==="mph" ? 120 : 193);
    const hasRPM = effectiveRedline > 0 && effectivePeakRpm > 0 && effectiveTopspeed > 0;
    if (hasRPM || isDrag) {
      const isTechCircuit = activeGears >= 6 && topKmh > 250 && (tuneId === "Circuit" || tuneId === "General");
      let targetFrac = 0.82;
      if (isTechCircuit) targetFrac = 0.65;
      else if (isRally || isOffRoad) targetFrac = 0.75;
      else if (isDrift) targetFrac = 0.70;
      else if (isWangan || (isDrag && dragDist === "top")) targetFrac = 1.00;
      else if (isTouge || isSnow || (isDrag && (dragDist === "quarter" || dragDist === "eighth"))) targetFrac = 0.65;
      const targetKmh = topKmh * targetFrac;
      let ratios = [], gearsWereReduced = false;
      const finalDrive = +Math.max(2.20, Math.min(5.50,
        (effectiveRedline * 0.90 * circumference_m * 3.6) / (targetKmh * 60)
      )).toFixed(2);
      const ratioN_raw = (effectiveRedline * 0.90 * circumference_m * 3.6) / (targetKmh * finalDrive * 60);
      const peakFrac = effectivePeakRpm > 0 ? Math.max(0.2, Math.min(0.9, effectivePeakRpm / effectiveRedline)) : 0.5;
      let stepRatio = 0.70 + peakFrac * 0.16;
      if (isTouge)  stepRatio = Math.min(stepRatio + 0.04, 0.88);
      if (isWangan) stepRatio = Math.max(stepRatio - 0.04, 0.68);
      if (isDrift)  stepRatio = Math.max(stepRatio - 0.06, 0.65);
      const ratioN = Math.max(0.55, Math.min(3.5, ratioN_raw));
      const ratio1_step = ratioN / Math.pow(stepRatio, activeGears - 1);
      const torqueNm2 = units.weight === "lbs" ? maxTorque * 1.356 : maxTorque;
      const mu = isAWD ? 0.90 : isRWD ? 0.82 : 0.72;
      const wheelR = circumference_m / (2 * Math.PI);
      const ratio1_trac_max = (wKg * 9.81 * mu * wheelR * 2.0) / (torqueNm2 * finalDrive);
      const ratio1 = +Math.max(2.0, Math.min(4.5, Math.min(ratio1_step, ratio1_trac_max))).toFixed(2);
      const safeRatioN = +Math.max(0.55, Math.min(ratio1 * 0.88, ratioN_raw)).toFixed(2);
      const MAX_STEP = 0.895;
      let effectiveGears = activeGears;
      if (ratio1 > safeRatioN && safeRatioN > 0) {
        const maxSupportable = Math.max(2, Math.floor(1 + Math.log(safeRatioN / ratio1) / Math.log(MAX_STEP)));
        if (maxSupportable < activeGears) {
          effectiveGears = maxSupportable;
          gearsWereReduced = true;
        }
      }
      let spreadFactor = 1.0 + (1.0 - peakFrac) * 0.4;
      if (isTouge)              spreadFactor = Math.min(spreadFactor, 1.15);
      if (isWangan)             spreadFactor = Math.max(spreadFactor, 1.2);
      if (isRally || isOffRoad) spreadFactor = Math.min(Math.max(spreadFactor, 1.1), 1.3);
      ratios = Array.from({length: effectiveGears}, (_, i) => {
        const t = i / (effectiveGears - 1);
        const adjT = t === 0 ? 0 : Math.pow(t, 1.0 / spreadFactor);
        return +(ratio1 * Math.pow(safeRatioN / ratio1, adjT)).toFixed(2);
      });
      const applyGapGuard = () => {
        for (let pass = 0; pass < 2; pass++) {
          for (let i = ratios.length - 2; i >= 0; i--) {
            const maxAllowed = +(ratios[i+1] / MAX_STEP).toFixed(2);
            if (ratios[i] <= maxAllowed) ratios[i] = maxAllowed;
          }
        }
      };
      applyGapGuard();
      const topGearKmh = (effectiveRedline * circumference_m * 3.6) / (ratios[ratios.length-1] * finalDrive * 60);
      if (topGearKmh > topKmh * 1.05) {
        ratios[ratios.length-1] = +((effectiveRedline * circumference_m * 3.6) / (topKmh * finalDrive * 60)).toFixed(2);
        applyGapGuard();
      }
      if (ratios.length > 1) {
        const step1 = (ratios[0] - ratios[1]) / ratios[0];
        if (step1 > 0.30) ratios[1] = +(ratios[0] * 0.70).toFixed(2);
      }
      gearingData = { finalDrive, ratios, gearsWereReduced, requestedGears: activeGears };
    }
  }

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
      {key:"Tire Rate", value:`${tireRate} N/mm`},
      {key:"Front Effective Rate", value:`${fEffectiveSpring} N/mm`},
      {key:"Rear Effective Rate", value:`${rEffectiveSpring} N/mm`},
      {key:"Front Deflection", value:`${fDeflection} mm`},
      {key:"Rear Deflection", value:`${rDeflection} mm`},
      ...(fAeroComp !== null ? [{key:"Front Aero Comp.", value:`${fAeroComp} mm`}] : []),
      ...(rAeroComp !== null ? [{key:"Rear Aero Comp.", value:`${rAeroComp} mm`}] : []),
    ], tip: isRally?"Prioritise ground clearance over aero — ride height matters more than spring stiffness on dirt.":"Front equal to or slightly lower than rear for high-speed stability."},

    "Antiroll Bars": { values:[
      {key:"Front ARB", value:fARB.toFixed(1)},
      {key:"Rear ARB",  value:rARB.toFixed(1)},
      {key:"Front Roll Stiffness", value:`${fRollStiff.total} N·m/°`},
      {key:"Rear Roll Stiffness", value:`${rRollStiff.total} N·m/°`},
      {key:"Front ARB Contribution", value:`${fRollStiff.arb} N·m/°`},
      {key:"Rear ARB Contribution", value:`${rRollStiff.arb} N·m/°`},
    ], tip:"If the car snaps on entry: soften rear ARB. If it understeers: soften front ARB."},

    Damping: { values:[
      {key:"Front Rebound", value:fRebound.toFixed(1)},
      {key:"Rear Rebound",  value:rRebound.toFixed(1)},
      {key:"Front Bump",    value:fBump.toFixed(1)},
      {key:"Rear Bump",     value:rBump.toFixed(1)},
      {key:"Front LS Rebound", value:fAsymDamp.lsRebound.toFixed(1)},
      {key:"Front HS Rebound", value:fAsymDamp.hsRebound.toFixed(1)},
      {key:"Rear LS Rebound", value:rAsymDamp.lsRebound.toFixed(1)},
      {key:"Rear HS Rebound", value:rAsymDamp.hsRebound.toFixed(1)},
      {key:"Front LS Bump", value:fAsymDamp.lsBump.toFixed(1)},
      {key:"Front HS Bump", value:fAsymDamp.hsBump.toFixed(1)},
      {key:"Rear LS Bump", value:rAsymDamp.lsBump.toFixed(1)},
      {key:"Rear HS Bump", value:rAsymDamp.hsBump.toFixed(1)},
    ], tip:"LS = low-speed (body control). HS = high-speed (bump absorption). Rebound always higher than bump."},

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
        {key:"Priority",     value: opts.getBuildTips ? opts.getBuildTips(carClass) : "Tires → Brakes → Weight reduction → Power"},
        {key:"Car Note",     value: prior ? prior.note : "No specific prior for this car — using physics defaults."},
        {key:"Stock Gears",  value: `FD${stockFd} [${(stockGears||[]).join(",")}]`},
        {key:"Tune Source",  value: "Physics-derived + car priors"},
      ],
      tip: "Upgrade order: Tires → Brakes → Weight reduction → Power. Tune sliders don't change PI."
    },

    _priorNote: prior ? prior.note : "",
  };
}
