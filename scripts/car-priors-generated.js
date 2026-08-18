const CAR_PRIORS = {
  "Abarth 595 esseesse": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Abarth 695 biposto": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Abarth fiat 131": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Acura integra a-spec": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Acura integra type-r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Acura nsx type s": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Acura rsx type s": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Alfa romeo 155 q4": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Alfa romeo 33 stradale": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Alfa romeo 4c": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Alfa romeo 8c competizione": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Alfa romeo giulia gtam": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD sedan: balanced, slight front camber for turn-in."
  },
  "Alfa romeo giulia quadrifoglio": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD sedan: balanced, slight front camber for turn-in."
  },
  "Alfa romeo giulia sprint gta stradale": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Front-engine RWD sedan: balanced, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Alfa romeo giulia tz2": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Front-engine RWD sedan: balanced, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Alfa romeo se 048sp": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Alumicraft #122 class 1 buggy": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Alumicraft #6165 trick truck": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Alumicraft class 10 race car": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Amg transport dynamics m12s warthog cst": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Apollo intensa emozione": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Ariel atom 500 v8": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Ariel nomad": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Lightweight RWD track car: extremely agile, reduce rear ARB to prevent snap. Light: lower ride height for aero/platform."
  },
  "Aston martin db11": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Aston martin db5": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Aston martin dbs superleggera": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Aston martin dbx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. Heavy: extra ride height for compliance."
  },
  "Aston martin valhalla concept car": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Aston martin valkyrie": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Aston martin valkyrie amr pro": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Aston martin vantage": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Aston martin vulcan": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Aston martin vulcan amr pro": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Audi #2 audi sport quattro s1": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi #2 sport quattro s1": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi r8 coupe v10 gt rwd": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Audi r8 coupe v10 plus": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Audi r8 coupé v10 plus": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Audi r8 lms": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Audi r8 v10 performance": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Audi r8 v10 plus": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Audi rs 3 sedan": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 3 sportback": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 4": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 4 avant": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 5 coupe": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 5 coupé": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 6": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi rs 6 avant": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Audi rs 7 sportback": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Audi rs e-tron gt": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Audi s1": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Audi sport quattro": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Audi tt rs coupé": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD sedan: tends to understeer, soften front ARB for rotation."
  },
  "Austin-healey 3000 mkiii": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Autozam az-1": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Bac mono": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Lightweight RWD track car: balanced, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Bentley bentayga": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "Front-engine AWD luxury GT: tends to push, soften front ARB. Heavy: extra ride height for compliance."
  },
  "Bentley continental gt convertible": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "Front-engine AWD luxury GT: tends to push, soften front ARB. Heavy: extra ride height for compliance."
  },
  "Bmw 2002 turbo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Bmw 850csi": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Bmw i8": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Bmw isetta 300 export": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Bmw ix xdrive50": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Bmw m1": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw m2": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw m2 competition coupé": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw m2 forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw m3": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split. Lower PI class: prioritize grip over ultimate response."
  },
  "Bmw m3 gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "Bmw m4 competition coupé": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "Bmw m4 competition coupé 'welcome pack'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "Bmw m4 coupe": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "Bmw m4 coupé": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "Bmw m4 gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Balanced RWD: slight front camber for turn-in, standard ARB split."
  },
  "Bmw m5": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD sedan: tends to push, soften front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Bmw m5 cs": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD sedan: tends to push, soften front ARB."
  },
  "Bmw m8 competition coupe": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw x5 m": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Bmw x6 m competition": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Bmw z4 m coupe": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw z4 m coupé": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Bmw z4 roadster": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Buick regal gnx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Cadillac ats-v": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine V6 sedan: balanced, slight front camber for turn-in."
  },
  "Cadillac ct4-v blackwing": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Cadillac ct5-v blackwing": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Cadillac cts-v sedan": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine V8 sedan: tends to push, soften front ARB."
  },
  "Cadillac xts limousine": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Can-am maverick x rs turbo r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Casey currie #4402 ultra 4 'trophy jeep'": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Casey currie motorsports #4402 ultra 4 trophy jeep": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Chevrolet 150 utility sedan": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet bel air": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet camaro super sport coupe": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: tends to push, soften front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet camaro z/28": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: tends to push, soften front ARB."
  },
  "Chevrolet camaro z28": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: tends to push, soften front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet camaro zl1": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: tends to push, soften front ARB."
  },
  "Chevrolet camaro zl1 1le": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: tends to push, soften front ARB."
  },
  "Chevrolet chevelle super sport 454": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet corvette": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet corvette e-ray": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Chevrolet corvette stingray 427": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Chevrolet corvette stingray coupé": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Chevrolet corvette z06": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Chevrolet corvette zr-1": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet corvette zr1": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: balanced but can snap, reduce rear ARB slightly."
  },
  "Chevrolet el camino super sport 454": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet impala super sport": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet impala super sport 409": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet k-10 custom": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet k10 custom": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet monte carlo super sport": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet nova super sport 396": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Chevrolet silverado lt trail boss": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Datsun 2000 roadster": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Datsun 240z hill climb beast": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Datsun 510": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Deberti chevrolet silverado 1500 drift truck": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Deberti ford super duty f-250 lariat 'transformer'": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Deberti jeep wrangler unlimited": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Deberti toyota tacoma trd 'the performance truck'": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Deberti wrangler unlimited": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Delorean dmc-12": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Dodge challenger r/t": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: heavy front end, soften front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Dodge challenger srt demon": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle: heavy front end, soften front ARB."
  },
  "Dodge challenger srt hellcat": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "Front-engine RWD muscle: heavy front end, soften front ARB. Heavy: extra ride height for compliance."
  },
  "Dodge challenger srt super stock": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "Front-engine RWD muscle: heavy front end, soften front ARB. Heavy: extra ride height for compliance."
  },
  "Dodge charger daytona hemi": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD sedan: tends to push, soften front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Dodge charger r/t": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD sedan: tends to push, soften front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Dodge charger srt hellcat": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "Front-engine RWD sedan: tends to push, soften front ARB. Heavy: extra ride height for compliance."
  },
  "Dodge coronet super bee": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Dodge dart hemi super stock": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Dodge durango srt hellcat": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Dodge ram srt-10": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Heavy: extra ride height for compliance."
  },
  "Dodge srt viper gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Dodge viper acr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Dodge viper gts acr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Dodge viper gts acr forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Dodge viper srt-10 acr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Dodge viper srt10 acr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Ferrari 250 gt berlinetta lusso": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. Lower PI class: prioritize grip over ultimate response."
  },
  "Ferrari 250 gto": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. Lower PI class: prioritize grip over ultimate response."
  },
  "Ferrari 275 gtb4 spider": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. Lower PI class: prioritize grip over ultimate response."
  },
  "Ferrari 288 gto": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari 296 gtb": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari 430 scuderia": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari 458 italia": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari 458 speciale": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari 488 pista": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari 512 s": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. Light: lower ride height for aero/platform."
  },
  "Ferrari 512 tr": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari 599xx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari dino 246 gt": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. Lower PI class: prioritize grip over ultimate response."
  },
  "Ferrari enzo ferrari": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari f355 berlinetta": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari f40": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari f40 competizione": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari f50": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari f50 gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Ferrari f80": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari fxx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari fxx k": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari fxx-k evo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari fxx-k evo 'welcome pack'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari j50": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari laferrari": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias. High PI class: extra stability for extreme performance."
  },
  "Ferrari monza sp2": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ferrari portofino": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid/rear-engine: balanced setup with slight rear stability bias."
  },
  "Ford #11 rockstar f-150 trophy truck": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Heavy: extra ride height for compliance."
  },
  "Ford #14 rahal grc fiesta": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Ford #2 gt40 mk ii le mans": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Ford #2069 ford performance bronco r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford #25 'brocky' ultra4 bronco rtr": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Ford #5 escort rs1800 mk ii": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Ford bronco r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford bronco raptor": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Ford capri rs3100": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford crown victoria police interceptor": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford de luxe five-window coupe": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford escort rs cosworth": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford f-150 lightning platinum": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Ford f-150 raptor r": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Heavy: extra ride height for compliance."
  },
  "Ford f-150 raptor r 'welcome pack'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Ford f-150 svt lightning": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Ford f-150 trophy truck": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Ford f-150 xlt lariat": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford f-150 xlt lariat forza edition": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Ford fiesta st": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford focus rs": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford focus st": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Ford gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Ford mustang 2+2 fastback": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang 2+2 fastback forza edition": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang boss 302": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford mustang dark horse": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang gt": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang gt coupe": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford mustang gt fastback": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford mustang rtr spec 5": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang shelby gt350r": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang shelby gt500": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB."
  },
  "Ford mustang svt cobra r": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD muscle car: reduce understeer with softer front ARB. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford racing puma": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford ranger t6 rally raid": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Ford rs200 evolution": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Ford sierra cosworth rs500": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford super duty f-450 drw platinum": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Ford supervan 3": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Ford supervan 4": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Ford svt cobra r": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Ford transit supersportvan": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Ford xb falcon gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Formula drift #117 599 gtb fiorano": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #13 ford mustang": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #151 toyota gr supra": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #34 toyota supra mkiv": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #411 toyota corolla hatchback": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #43 dodge viper srt10": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #530 hsv maloo gen-f": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #64 forsberg racing nissan z": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #777 chevrolet corvette": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #777 nissan 240sx": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #91 bmw m2": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #98 bmw 325i": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Formula drift #99 mazda rx-8": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.3,
    rideHeightFront: -0.5,
    rideHeightRear: -0.5,
    note: "Drift build: maximum rear camber, soft front ARB for initiation."
  },
  "Funco motorsports f9": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Gmc hummer ev pickup": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Gmc jimmy": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Gmc syclone": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Gmc typhoon": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Gordon murray t.50": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Gordon murray automotive t.50": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Gr gt prototype": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Hennessey ford f-150 velociraptor 6x6": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Extreme power RWD: reduce rear ARB to manage traction."
  },
  "Hennessey venom f5": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Extreme power RWD: reduce rear ARB to manage traction. High PI class: extra stability for extreme performance."
  },
  "Hennessey venom gt": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Extreme power RWD: reduce rear ARB to manage traction. High PI class: extra stability for extreme performance."
  },
  "Holden torana a9x": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda #19 crx wtac": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Honda #21 hardrace civic wtac": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. High PI class: extra stability for extreme performance."
  },
  "Honda #33 integra wtac": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. High PI class: extra stability for extreme performance."
  },
  "Honda #52 evasive s2000 wtac": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda acty": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Honda acty 'rakuraku express'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda beat": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Honda city e ii": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Honda civic crx mugen": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Honda civic rs": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Honda civic si": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda civic type r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda civic type-r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda cr-x sir": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Honda e": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda nsx-r": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Honda nsx-r gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine AWD: balanced, slight front camber for turn-in."
  },
  "Honda prelude si": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Honda ridgeline baja trophy truck": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Honda s2000": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Honda s2000 touge edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Honda s800": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Hsv gen-f gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Hsv limited edition gen-f gts maloo": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Hyundai i20 n": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Hyundai i30 n": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Hyundai ioniq 5 n": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Hyundai n vision 74": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Hyundai veloster n": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD hot hatch: reduce understeer with softer front ARB, more rear camber."
  },
  "Jaguar c-x75": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Jaguar d-type": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. Light: lower ride height for aero/platform."
  },
  "Jaguar e-type": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Jaguar lightweight e-type": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Jaguar sport xjr-15": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Jaguar xj220": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Jaguar xj220 twr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Jaguar xj220s twr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Jeep gladiator rubicon (jt)": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 1,
    rideHeightRear: 1,
    note: "SUV: prioritize ground clearance, soft ARB for off-road compliance."
  },
  "Jeep grand cherokee trackhawk": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 1.5,
    rideHeightRear: 1.5,
    note: "SUV: prioritize ground clearance, soft ARB for off-road compliance. Heavy: extra ride height for compliance."
  },
  "Jeep jt": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 1,
    rideHeightRear: 1,
    note: "SUV: prioritize ground clearance, soft ARB for off-road compliance. Lower PI class: prioritize grip over ultimate response."
  },
  "Jeep trailcat": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 1.5,
    rideHeightRear: 1.5,
    note: "SUV: prioritize ground clearance, soft ARB for off-road compliance. Heavy: extra ride height for compliance."
  },
  "Jeep wrangler rubicon": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 1,
    rideHeightRear: 1,
    note: "SUV: prioritize ground clearance, soft ARB for off-road compliance. Lower PI class: prioritize grip over ultimate response."
  },
  "Jimco #179 hammerhead class 1": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Jimco #240 fastball racing spec trophy truck": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Heavy: extra ride height for compliance."
  },
  "Koenigsegg agera": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Koenigsegg agera rs": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Koenigsegg ccgt": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Koenigsegg gemera": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Koenigsegg jesko": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Koenigsegg one:1": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Koenigsegg regera": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine hypercar: extremely responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Ktm x-bow gt4": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Lamborghini aventador lp 700-4": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini aventador lp 780-4 ultimae": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini aventador svj": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini centenario lp 770-4": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini countach lp5000 qv": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini countach lpi 800-4": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini diablo gtr": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber. High PI class: extra stability for extreme performance."
  },
  "Lamborghini diablo sv": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini essenza scv12": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber. High PI class: extra stability for extreme performance."
  },
  "Lamborghini gallardo lp 570-4 spyder performante": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracan evo": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracan lp 610-4": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracan sterrato": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracan sto": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracan tecnica": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracán lp 610-4": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracán sterrato": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracán sto": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini huracán tecnica": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini miura p400": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini murcielago lp 670-4 sv": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini murciélago lp 670-4 sv": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini revuelto": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber. High PI class: extra stability for extreme performance."
  },
  "Lamborghini sesto elemento": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Lamborghini sian roadster": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber."
  },
  "Lamborghini urus": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber. Heavy: extra ride height for compliance."
  },
  "Lamborghini veneno": {
    bias: "understeer",
    arbFront: 2,
    arbRear: -1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD/Lambo tends to understeer: soften front ARB, add front camber. High PI class: extra stability for extreme performance."
  },
  "Lancia delta hf integrale evo": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Lancia delta s4": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Lancia stratos hf stradale": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Land rover defender 110 x": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "SUV AWD: tall and heavy, soften front ARB for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Land rover range rover sport svr": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "SUV AWD: tall and heavy, soften front ARB for turn-in. Heavy: extra ride height for compliance."
  },
  "Lexus lc 500": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Lexus lfa": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine V10: balanced, slight front camber for turn-in."
  },
  "Lexus lfa forza edition": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine V10: balanced, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Lexus rc f": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine V8 coupe: tends to push, soften front ARB."
  },
  "Lincoln continental": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Lotus elise gt1": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap."
  },
  "Lotus elise series 1 sport 190": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap. Light: lower ride height for aero/platform."
  },
  "Lotus emira": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap."
  },
  "Lotus evija": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Lotus evija forza edition": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Lotus exige cup 430": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap."
  },
  "Lotus scura motorsport exige wtac": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight mid-engine RWD: extremely agile, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Lucid air sapphire": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Maserati ghibli cup": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Maserati mc12": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Maserati mc12 versione corsa": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.1,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in. High PI class: extra stability for extreme performance."
  },
  "Maserati mc20": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.1,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "GT cruiser: balanced, prioritize stability over ultimate turn-in."
  },
  "Mazda #55 mazda 787b": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Mazda 787b": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Mazda cosmo 110s series ii": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Mazda furai": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Mazda mazdaspeed 3": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Mazda mazdaspeed mx-5": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight RWD: balanced, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mazda mx-5": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight RWD: balanced, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mazda mx-5 cup": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight RWD: balanced, slight front camber for turn-in."
  },
  "Mazda mx-5 miata": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight RWD: balanced, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mazda mx-5 miata forza edition": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight RWD: balanced, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Mazda mx-5 miata rf": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Lightweight RWD: balanced, slight front camber for turn-in."
  },
  "Mazda rx-3": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Mazda rx-3 forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Mazda rx-7 gsl-se": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: prone to lift-off oversteer, increase rear toe-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mazda rx-7 type r": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: prone to lift-off oversteer, increase rear toe-in."
  },
  "Mazda rx-8 r3": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mazda savanna rx-7": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-mid engine RWD: prone to lift-off oversteer, increase rear toe-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mclaren 12c coupe": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren 12c coupé": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren 570s coupe": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren 570s coupé": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren 600lt coupé": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren 620r": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren 765lt": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Mclaren 765lt coupe": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Mclaren artura": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren f1": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren f1 gt": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren p1": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Mclaren sabre": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap."
  },
  "Mclaren speedtail": {
    bias: "oversteer",
    arbFront: 2,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine carbon tub: very responsive, reduce rear ARB to prevent snap. High PI class: extra stability for extreme performance."
  },
  "Mercedes-amg c 63 s coupé": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine V8 sedan: tends to push, soften front ARB."
  },
  "Mercedes-amg e 63 s": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Mercedes-amg gt 4-door coupé": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Mercedes-amg gt black series": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-amg gt black series 'welcome pack'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-amg gt r": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-amg gt s": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-amg one": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Mercedes-amg sl 63": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Mercedes-amg slc 43 final edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-benz 190e 2.5-16 evolution ii": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mercedes-benz 190e 2.5-16 evolution ii forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-benz 300 sl coupé": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mercedes-benz a 45 amg": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Hot hatch FWD: reduce understeer with softer front ARB, more rear camber."
  },
  "Mercedes-benz amg hammer coupe": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-benz c 63 amg coupé black series": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine V8 sedan: tends to push, soften front ARB."
  },
  "Mercedes-benz g 63 amg 6x6": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Mercedes-benz g 65 amg": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Mercedes-benz g 65 amg 6x6": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Mercedes-benz sl 65 amg black series": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mercedes-benz slc 43 final edition": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Mercedes-benz unimog u5023": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Mercedes-benz x-class": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Meyers manx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Meyers manx 2.0": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Meyers manx 2.0 ev": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Mg metro 6r4": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Mini cooper s": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Mini john cooper works gp": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Mini x-raid john cooper works buggy": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Mitsubishi #1 sierra lancer evolution time attack": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Mitsubishi #269 minicab time attack": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Mitsubishi eclipse gsx": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Mitsubishi galant vr-4": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Mitsubishi gto": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Mitsubishi lancer evolution iii gsr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi lancer evolution ix mr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi lancer evolution vi gsr tm edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi lancer evolution viii mr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi lancer evolution viii mr 'welcome pack'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi lancer evolution x gsr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in."
  },
  "Mitsubishi montero evolution": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally legend: balanced, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Mitsubishi montero exceed 2800 td": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Nissan #11 tomica skyline turbo super silhouette": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan #23 pennzoil nismo skyline gt-r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation."
  },
  "Nissan #32 skyline wtac 'xtreme gtr'": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan #36 silvia wtac": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Nissan 240sx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan 370z": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan 370z nismo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan be-1": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Nissan fairlady z": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan fairlady z 432": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan fairlady z version s twin turbo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan figaro": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Nissan gloria gran turismo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan gt-r (r35)": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Nissan gt-r black edition (r35)": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan gt-r black edition (r35) forza edition": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan gt-r black edition (r35) touge edition": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan gt-r nismo": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Nissan gt-r nismo (r35)": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Nissan gt-r r35": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan nismo gt-r lm": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan pao": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Nissan pennzoil nismo skyline gt-r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan pulsar gti-r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan r390 (gt1)": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan s-cargo": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Nissan s-cargo forza edition": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Light: lower ride height for aero/platform."
  },
  "Nissan safari turbo": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan silvia k's": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan silvia k's aero": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan silvia ks": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan silvia ks aero": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan silvia spec-r": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Nissan skyline 2000gt-r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan skyline gt-r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation."
  },
  "Nissan skyline gt-r v-spec": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan skyline gt-r v-spec ii": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation."
  },
  "Nissan skyline gts-r (hr31)": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan skyline h/t 2000gt-r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan stagea rs four v": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Nissan tomica skyline turbo super silhouette": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -2,
    camberFront: 0,
    camberRear: -0.2,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD ATTESSA: rear-biased handling, reduce rear ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Nissan z nismo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Noble m600": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Opel manta 400": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Pagani huayra bc coupe": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction. High PI class: extra stability for extreme performance."
  },
  "Pagani huayra r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction. High PI class: extra stability for extreme performance."
  },
  "Pagani zonda cinque roadster": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction. High PI class: extra stability for extreme performance."
  },
  "Pagani zonda r": {
    bias: "oversteer",
    arbFront: 1,
    arbRear: -1,
    camberFront: 0,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine手工: balanced but can be twitchy, slight rear ARB reduction. High PI class: extra stability for extreme performance."
  },
  "Peel p50": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Peel p50 trolli edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Penhall the cholla": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Peugeot 205 rallye": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Peugeot 205 turbo 16": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Peugeot 207 super 2000": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Plymouth barracuda formula-s": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Plymouth cuda 426 hemi": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Plymouth fury": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Polaris rzr pro xp factory racing limited edition": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Polaris rzr pro xp ultimate": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Pontiac firebird trans am": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Pontiac firebird trans am gta": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Porsche #185 959 prodrive rally raid": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Porsche #3 917 lh": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Porsche #70 porsche motorsport 935": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Porsche 718 cayman gt4 rs": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Porsche 718 cayman gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Mid-engine RWD: balanced, slight front camber for turn-in."
  },
  "Porsche 911 carrera rs": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.8,
    rideHeightRear: -0.6,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Porsche 911 carrera s": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt1 strassenversion": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt2": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt2 rs": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: -0.2,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer. High PI class: extra stability for extreme performance."
  },
  "Porsche 911 gt3": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt3 rs": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 gt3 rs 4.0": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 rallye": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 turbo 3.3": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 911 turbo s": {
    bias: "neutral",
    arbFront: -2,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.5,
    rideHeightRear: -0.3,
    note: "Rear-engine: extra rear ride height and ARB prevents snap oversteer."
  },
  "Porsche 917 lh": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Porsche 918 spyder": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Porsche 928 gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Porsche 959 prodrive rally raid": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Porsche 968 turbo s": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Porsche carrera gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Porsche macan lpr rally raid": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "SUV AWD: tall and heavy, soften front ARB for turn-in."
  },
  "Porsche mission r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Radical rxc turbo": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Ram 1500 trx": {
    bias: "understeer",
    arbFront: 0,
    arbRear: 0,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 2.5,
    rideHeightRear: 2.5,
    note: "Truck: prioritize ground clearance and stability, soft ARB. Heavy: extra ride height for compliance."
  },
  "Reliant supervan iii": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Renault 5 turbo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Renault 8 gordini": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Renault clio williams": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Renault megane r.s.": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Renault megane r26.r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Renault megane rs 250": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Renault mégane r.s.": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Rimac nevera": {
    bias: "understeer",
    arbFront: -1,
    arbRear: 2,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD EV: heavy battery, tends to understeer, soften front ARB. High PI class: extra stability for extreme performance. Heavy: extra ride height for compliance."
  },
  "Rivian r1t": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Heavy: extra ride height for compliance."
  },
  "Rj anderson #37 polaris rzr pro 4 truck": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Rj anderson #37 polaris rzr-rockstar pro 2 truck": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Saleen s7 lm": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Schuppan 962cr": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Shelby cobra 427 s/c": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Shelby cobra daytona coupé": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Sierra cars #23 yokohama alpha": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Sierra cars 700r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Sierra cars rx3": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. Light: lower ride height for aero/platform."
  },
  "Sierra cars yokohama alpha": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
  "Srt viper gts": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Subaru brat gl": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Subaru brz": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Subaru brz forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Subaru impreza 22b-sti version": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: balanced setup, slight rear bias for stability."
  },
  "Subaru impreza wrx sti": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: balanced setup, slight rear bias for stability."
  },
  "Subaru legacy b4 2.0 gt": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Subaru legacy rs": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Subaru sti s209": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Subaru svx": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Subaru vivio rx-r": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Subaru vivio rx-r forza edition": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Subaru wrx": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally: balanced setup, slight rear bias for stability."
  },
  "Subaru wrx sti": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally: balanced setup, slight rear bias for stability."
  },
  "Subaru wrx sti arx supercar": {
    bias: "neutral",
    arbFront: -1,
    arbRear: 1,
    camberFront: 0,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD rally: balanced setup, slight rear bias for stability."
  },
  "Toyota #1 baja t100 truck": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Toyota 2000gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota 4runner trd pro": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota 86": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota 86 'stories'": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota altezza rs200 z edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Toyota camry trd": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Toyota celica gt-four rc st185": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota celica gt-four st205": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota celica sport specialty ii": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota chaser 2.5 tourer v": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Toyota chaser gt twin turbo": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota corolla sr5": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Toyota crown super deluxe taxi": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota fj40": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota gr supra": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD: tends to push, soften front ARB for rotation."
  },
  "Toyota gr yaris": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Toyota gr86": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Toyota j&j motorsport supra wtac": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD: tends to push, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Toyota jpn taxi": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota land cruiser": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Toyota land cruiser arctic trucks at37": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0.5,
    rideHeightRear: 0.5,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response. Heavy: extra ride height for compliance."
  },
  "Toyota mr2 gt": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Toyota mr2 sc": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota sera": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Toyota soarer 2.5 gt-t": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota sports 800": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Toyota sports 800 fanta edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota sprinter trueno gt apex": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Toyota sprinter trueno gt apex forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Toyota sprinter trueno gt apex touge edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Toyota supra 2.0 gt": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD: tends to push, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota supra rz": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "Front-engine RWD: tends to push, soften front ARB for rotation."
  },
  "Toyota t100 baja truck": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Toyota tacoma trd pro": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. Lower PI class: prioritize grip over ultimate response."
  },
  "Toyota tacoma trd pro forza edition": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation. High PI class: extra stability for extreme performance."
  },
  "Tvr cerbera speed 12": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Light: lower ride height for aero/platform."
  },
  "Tvr griffith": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Tvr sagaris": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Ultima evolution coupe 1020": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance. Light: lower ride height for aero/platform."
  },
  "Volkswagen #34 volkswagen andretti rallycross beetle": {
    bias: "understeer",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "AWD: tends to understeer, soften front ARB for rotation."
  },
  "Volkswagen baja bug": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Volkswagen beetle": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Volkswagen class 5/1600 baja bug": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Volkswagen corrado vr6": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Volkswagen golf gti": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "FWD hatchback: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Volkswagen golf gti 16v mk2": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD hatchback: reduce understeer with less front ARB, more rear camber. Lower PI class: prioritize grip over ultimate response."
  },
  "Volkswagen golf r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD hatchback: reduce understeer with less front ARB, more rear camber."
  },
  "Volkswagen pickup lx": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Volkswagen scirocco r": {
    bias: "understeer",
    arbFront: -2,
    arbRear: 1,
    camberFront: -0.3,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD: reduce understeer with less front ARB, more rear camber."
  },
  "Volkswagen type 2 de luxe": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Volvo 242 turbo evolution": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "FWD/AWD sedan: balanced, prioritize stability and comfort. Lower PI class: prioritize grip over ultimate response."
  },
  "Wuling hongguang mini ev macaron": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: -0.3,
    rideHeightRear: -0.3,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response. Light: lower ride height for aero/platform."
  },
  "Wuling sunshine s": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.3,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. Lower PI class: prioritize grip over ultimate response."
  },
  "Wuling sunshine s forza edition": {
    bias: "neutral",
    arbFront: 0,
    arbRear: 0,
    camberFront: -0.2,
    camberRear: 0,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in."
  },
  "Zenvo tsr-s": {
    bias: "neutral",
    arbFront: 1,
    arbRear: -1,
    camberFront: -0.2,
    camberRear: -0.1,
    rideHeightFront: 0,
    rideHeightRear: 0,
    note: "RWD: balanced setup, slight front camber for turn-in. High PI class: extra stability for extreme performance."
  },
};
