# Forza Color Database Audit: 2020-2026 Coverage

**Date:** August 8, 2026  
**Database:** `public/carColors.json`  
**Total Entries:** 32,742  
**Total Makes:** 276  

---

## Executive Summary

The color database contains **32,742 entries** across **276 makes**, but only **1,014 entries (3.1%)** have year data, and those are all from **2024-2026**. The remaining **31,728 entries (96.9%)** have no year metadata, meaning the database is heavily weighted toward pre-2020 vehicles.

**Critical finding:** The database is **severely underpopulated for 2020-2026 vehicles**. Of 293 key 2020-2026 models checked, only **95 (32.4%)** are present. Of 194 key 2020-2026 OEM colors checked, only **167 (86.1%)** are present.

---

## Section 1: Database Structure

### Color Types Distribution
| Color Type | Count |
|---|---|
| Normal | 13,723 |
| Body | 8,125 |
| Metal Flake | 7,970 |
| Gloss | 785 |
| Solid | 392 |
| VIP Body | 231 |
| Special | 201 |
| Two-Tone Polished | 191 |
| Pearl | 157 |
| Aftermarket | 153 |
| Metallic | 134 |
| Two-Tone Matte | 122 |
| Brake Caliper | 118 |
| Two-Tone Semigloss | 118 |
| Matte | 109 |
| Wheel | 49 |
| Pearlescent | 38 |
| Carbon Fiber Polished | 28 |
| Semigloss | 25 |
| Chrome | 15 |
| Candy | 14 |
| Carbon Fibre Polished | 11 |
| Metal | 9 |
| Aluminum Polished | 5 |
| Two Tone Matte | 4 |
| Two Tone Semi Gloss | 3 |
| Two-Tone | 2 |
| Two Tone Polished | 2 |
| Aluminum Semigloss | 2 |
| Aluminum Brushed | 1 |
| Polished | 1 |
| Aluminum | 1 |
| Prismacolor White | 1 |
| Brushed Aluminum | 1 |
| Carbon Fibre | 1 |

### Year Distribution (2020-2026)
| Year | Entries |
|---|---|
| 2024 | 640 |
| 2025 | 360 |
| 2026 | 14 |
| **Total** | **1,014** |

### Top 20 Makes by Entry Count
| Make | Entries |
|---|---|
| Forza | 8,316 |
| The Coating Store | 1,085 |
| Volkswagen | 964 |
| Hyundai | 828 |
| Toyota | 777 |
| Nissan | 774 |
| Chevrolet | 743 |
| BMW | 709 |
| Honda | 647 |
| Fiat | 614 |
| Porsche | 586 |
| Ford | 574 |
| Mazda | 573 |
| Audi | 555 |
| Renault | 553 |
| Dodge | 456 |
| Peugeot | 425 |
| Mitsubishi | 405 |
| Mercedes | 404 |
| Subaru | 387 |

---

## Section 2: Missing 2020-2026 Models (198 Models)

### Electric Vehicles & New Brands (Critical Gaps)
| Model | Make | Status |
|---|---|---|
| Cybertruck | Tesla | ✅ Present |
| Model 3 | Tesla | ❌ **MISSING** |
| Model Y | Tesla | ❌ **MISSING** |
| Model S | Tesla | ❌ **MISSING** |
| Model X | Tesla | ❌ **MISSING** |
| Roadster | Tesla | ❌ **MISSING** |
| R1T | Rivian | ❌ **MISSING** |
| R1S | Rivian | ❌ **MISSING** |
| R2 | Rivian | ❌ **MISSING** |
| R3 | Rivian | ❌ **MISSING** |
| Air | Lucid | ❌ **MISSING** |
| Gravity | Lucid | ❌ **MISSING** |
| F-150 Lightning | Ford | ❌ **MISSING** |
| Mustang Mach-E | Ford | ❌ **MISSING** |
| Silverado EV | Chevrolet | ❌ **MISSING** |
| Hummer EV | GMC | ❌ **MISSING** |
| Lyriq | Cadillac | ❌ **MISSING** |
| Celestiq | Cadillac | ❌ **MISSING** |
| Escalade IQ | Cadillac | ❌ **MISSING** |
| IONIQ 5 | Hyundai | ✅ Present |
| IONIQ 6 | Hyundai | ❌ **MISSING** |
| IONIQ 7 | Hyundai | ❌ **MISSING** |
| EV6 | Kia | ❌ **MISSING** |
| EV9 | Kia | ❌ **MISSING** |
| EV3 | Kia | ❌ **MISSING** |
| EV4 | Kia | ❌ **MISSING** |
| EV5 | Kia | ❌ **MISSING** |
| GV60 | Genesis | ❌ **MISSING** |
| GV70 | Genesis | ❌ **MISSING** |
| GV80 | Genesis | ❌ **MISSING** |
| bZ4X | Toyota | ❌ **MISSING** |
| Prologue | Honda | ❌ **MISSING** |
| Ariya | Nissan | ❌ **MISSING** |
| i4 | BMW | ✅ Present |
| i5 | BMW | ❌ **MISSING** |
| i7 | BMW | ✅ Present |
| iX | BMW | ✅ Present |
| iX3 | BMW | ❌ **MISSING** |
| XM | BMW | ✅ Present |
| EQA | Mercedes | ❌ **MISSING** |
| EQB | Mercedes | ❌ **MISSING** |
| EQC | Mercedes | ✅ Present |
| EQE | Mercedes | ❌ **MISSING** |
| EQS | Mercedes | ✅ Present |
| EQG | Mercedes | ❌ **MISSING** |
| e-tron GT | Audi | ✅ Present |
| Q4 e-tron | Audi | ❌ **MISSING** |
| Q6 e-tron | Audi | ✅ Present |
| Q8 e-tron | Audi | ❌ **MISSING** |
| Taycan | Porsche | ✅ Present |
| Macan EV | Porsche | ❌ **MISSING** |
| EX30 | Volvo | ❌ **MISSING** |
| EX90 | Volvo | ✅ Present |
| EM90 | Volvo | ❌ **MISSING** |
| ES90 | Volvo | ❌ **MISSING** |
| Polestar 1 | Polestar | ❌ **MISSING** |
| Polestar 2 | Polestar | ✅ Present |
| Polestar 3 | Polestar | ❌ **MISSING** |
| Polestar 4 | Polestar | ❌ **MISSING** |
| Polestar 5 | Polestar | ❌ **MISSING** |
| Polestar 6 | Polestar | ❌ **MISSING** |
| Cooper SE | Mini | ❌ **MISSING** |
| Aceman | Mini | ❌ **MISSING** |
| 500e | Fiat | ❌ **MISSING** |
| 600e | Fiat | ❌ **MISSING** |
| ID.3 | VW | ❌ **MISSING** |
| ID.4 | VW | ❌ **MISSING** |
| ID.5 | VW | ❌ **MISSING** |
| ID.7 | VW | ❌ **MISSING** |
| ID.Buzz | VW | ✅ Present |
| ID. GTI | VW | ❌ **MISSING** |
| Solterra | Subaru | ❌ **MISSING** |
| MX-30 | Mazda | ❌ **MISSING** |
| RZ | Lexus | ❌ **MISSING** |
| LBX | Lexus | ❌ **MISSING** |
| TX | Lexus | ❌ **MISSING** |
| ZDX | Acura | ✅ Present |
| QX55 | Infiniti | ❌ **MISSING** |
| QX60 | Infiniti | ❌ **MISSING** |
| QX80 | Infiniti | ❌ **MISSING** |
| Envista | Buick | ❌ **MISSING** |
| Electra E5 | Buick | ❌ **MISSING** |
| Encore GX | Buick | ❌ **MISSING** |
| Pacifica | Chrysler | ❌ **MISSING** |
| Ocean | Fisker | ❌ **MISSING** |
| Pear | Fisker | ❌ **MISSING** |
| Ronin | Fisker | ❌ **MISSING** |
| Alaska | Fisker | ❌ **MISSING** |
| VF 3 | VinFast | ❌ **MISSING** |
| VF 5 | VinFast | ❌ **MISSING** |
| VF 6 | VinFast | ❌ **MISSING** |
| VF 7 | VinFast | ❌ **MISSING** |
| VF 8 | VinFast | ❌ **MISSING** |
| VF 9 | VinFast | ❌ **MISSING** |
| ET5 | NIO | ❌ **MISSING** |
| ET7 | NIO | ❌ **MISSING** |
| ET9 | NIO | ❌ **MISSING** |
| ES6 | NIO | ❌ **MISSING** |
| ES7 | NIO | ❌ **MISSING** |
| ES8 | NIO | ❌ **MISSING** |
| EL6 | NIO | ❌ **MISSING** |
| EL7 | NIO | ❌ **MISSING** |
| EL8 | NIO | ❌ **MISSING** |
| P7 | XPeng | ❌ **MISSING** |
| P5 | XPeng | ❌ **MISSING** |
| G6 | XPeng | ❌ **MISSING** |
| G9 | XPeng | ❌ **MISSING** |
| X9 | XPeng | ❌ **MISSING** |
| Atto 3 | BYD | ❌ **MISSING** |
| Dolphin | BYD | ❌ **MISSING** |
| Seal | BYD | ❌ **MISSING** |
| Han | BYD | ❌ **MISSING** |
| Tang | BYD | ❌ **MISSING** |
| Seagull | BYD | ❌ **MISSING** |
| Denza | BYD | ❌ **MISSING** |
| Yangwang | BYD | ❌ **MISSING** |
| 001 | Zeekr | ❌ **MISSING** |
| 007 | Zeekr | ❌ **MISSING** |
| 009 | Zeekr | ❌ **MISSING** |
| Z10 | Lynk & Co | ❌ **MISSING** |
| L6 | Li Auto | ❌ **MISSING** |
| L7 | Li Auto | ❌ **MISSING** |
| L8 | Li Auto | ❌ **MISSING** |
| L9 | Li Auto | ❌ **MISSING** |
| MEGA | Li Auto | ❌ **MISSING** |
| M5 | AITO | ❌ **MISSING** |
| M7 | AITO | ❌ **MISSING** |
| M9 | AITO | ❌ **MISSING** |
| Canoo | Canoo | ❌ **MISSING** |
| Bollinger | Bollinger | ❌ **MISSING** |
| Aptera | Aptera | ❌ **MISSING** |
| Nikola | Nikola | ❌ **MISSING** |
| Lordstown | Lordstown | ❌ **MISSING** |
| Mullen | Mullen | ❌ **MISSING** |
| Alpha | Alpha | ❌ **MISSING** |
| Superwolf | Alpha | ❌ **MISSING** |

### Supercars & Exotics (Critical Gaps)
| Model | Make | Status |
|---|---|---|
| Revuelto | Lamborghini | ✅ Present |
| Huracan STO | Lamborghini | ❌ **MISSING** |
| Huracan EVO | Lamborghini | ❌ **MISSING** |
| Huracan Tecnica | Lamborghini | ❌ **MISSING** |
| Urus Performante | Lamborghini | ❌ **MISSING** |
| Countach LPI | Lamborghini | ❌ **MISSING** |
| SF90 | Ferrari | ✅ Present |
| 296 GTB | Ferrari | ✅ Present |
| 296 GTS | Ferrari | ❌ **MISSING** |
| Purosangue | Ferrari | ❌ **MISSING** |
| Roma | Ferrari | ❌ **MISSING** |
| Portofino M | Ferrari | ❌ **MISSING** |
| 812 Competizione | Ferrari | ❌ **MISSING** |
| Daytona SP3 | Ferrari | ❌ **MISSING** |
| 750S | McLaren | ✅ Present |
| 765LT | McLaren | ❌ **MISSING** |
| Artura | McLaren | ❌ **MISSING** |
| Senna | McLaren | ❌ **MISSING** |
| Speedtail | McLaren | ❌ **MISSING** |
| Elva | McLaren | ❌ **MISSING** |
| W1 | McLaren | ❌ **MISSING** |
| DB12 | Aston Martin | ✅ Present |
| Vantage | Aston Martin | ✅ Present |
| DBX | Aston Martin | ❌ **MISSING** |
| DBX707 | Aston Martin | ❌ **MISSING** |
| Valhalla | Aston Martin | ❌ **MISSING** |
| Valkyrie | Aston Martin | ❌ **MISSING** |
| Valour | Aston Martin | ❌ **MISSING** |
| Continental GT | Bentley | ❌ **MISSING** |
| Bentayga | Bentley | ❌ **MISSING** |
| Batur | Bentley | ❌ **MISSING** |
| Bacalar | Bentley | ❌ **MISSING** |
| Ghost | Rolls-Royce | ❌ **MISSING** |
| Cullinan | Rolls-Royce | ❌ **MISSING** |
| Spectre | Rolls-Royce | ❌ **MISSING** |
| Chiron | Bugatti | ✅ Present |
| Divo | Bugatti | ❌ **MISSING** |
| Bolide | Bugatti | ❌ **MISSING** |
| Mistral | Bugatti | ❌ **MISSING** |
| Tourbillon | Bugatti | ❌ **MISSING** |
| Centodieci | Bugatti | ❌ **MISSING** |
| Jesko | Koenigsegg | ✅ Present |
| Gemera | Koenigsegg | ❌ **MISSING** |
| CC850 | Koenigsegg | ❌ **MISSING** |
| Utopia | Pagani | ❌ **MISSING** |
| Huayra | Pagani | ❌ **MISSING** |
| Zonda | Pagani | ❌ **MISSING** |
| MC20 | Maserati | ❌ **MISSING** |
| Grecale | Maserati | ❌ **MISSING** |
| GranTurismo | Maserati | ❌ **MISSING** |
| GranCabrio | Maserati | ❌ **MISSING** |
| Emira | Lotus | ❌ **MISSING** |
| Eletre | Lotus | ❌ **MISSING** |
| Emeya | Lotus | ❌ **MISSING** |
| Evija | Lotus | ❌ **MISSING** |
| 911 Dakar | Porsche | ❌ **MISSING** |
| 911 S/T | Porsche | ❌ **MISSING** |
| 718 GT4 RS | Porsche | ❌ **MISSING** |
| Cayenne Turbo GT | Porsche | ❌ **MISSING** |
| AMG C63 | Mercedes | ❌ **MISSING** |
| AMG SL | Mercedes | ❌ **MISSING** |
| G-Class | Mercedes | ❌ **MISSING** |
| G63 | Mercedes | ✅ Present |
| RS3 | Audi | ✅ Present |
| RS6 | Audi | ✅ Present |
| RS7 | Audi | ✅ Present |
| M3 | BMW | ✅ Present |
| M4 | BMW | ✅ Present |
| M5 | BMW | ✅ Present |
| M8 | BMW | ✅ Present |
| Corvette C8 | Chevrolet | ❌ **MISSING** |
| Viper | Dodge | ❌ **MISSING** |
| Hellcat | Dodge | ❌ **MISSING** |
| Demon | Dodge | ❌ **MISSING** |
| TRX | RAM | ❌ **MISSING** |
| Rapture | RAM | ❌ **MISSING** |
| Hornet | Dodge | ❌ **MISSING** |
| Grand Cherokee | Jeep | ❌ **MISSING** |
| Wagoneer | Jeep | ❌ **MISSING** |
| Grand Wagoneer | Jeep | ❌ **MISSING** |
| Defender 90 | Land Rover | ❌ **MISSING** |
| Defender 110 | Land Rover | ❌ **MISSING** |
| Defender 130 | Land Rover | ❌ **MISSING** |
| Range Rover | Land Rover | ❌ **MISSING** |
| F-Type | Jaguar | ❌ **MISSING** |
| I-Pace | Jaguar | ❌ **MISSING** |
| Type 00 | Jaguar | ❌ **MISSING** |
| Tonale | Alfa Romeo | ❌ **MISSING** |
| 33 Stradale | Alfa Romeo | ❌ **MISSING** |
| Alpine A110 | Alpine | ❌ **MISSING** |
| Alpine A290 | Alpine | ❌ **MISSING** |
| Alpine A390 | Alpine | ❌ **MISSING** |
| Cupra Born | Cupra | ❌ **MISSING** |
| Cupra Formentor | Cupra | ❌ **MISSING** |
| Cupra Tavascan | Cupra | ❌ **MISSING** |
| Enyaq | Skoda | ❌ **MISSING** |
| Enyaq Coupe | Skoda | ❌ **MISSING** |
| Elroq | Skoda | ❌ **MISSING** |
| T-Roc | VW | ❌ **MISSING** |
| Golf R | VW | ✅ Present |
| Golf GTI | VW | ✅ Present |
| BRZ | Subaru | ❌ **MISSING** |
| WRX | Subaru | ✅ Present |
| Crosstrek | Subaru | ❌ **MISSING** |
| CX-30 | Mazda | ❌ **MISSING** |
| CX-50 | Mazda | ❌ **MISSING** |
| CX-60 | Mazda | ❌ **MISSING** |
| CX-70 | Mazda | ❌ **MISSING** |
| CX-90 | Mazda | ❌ **MISSING** |
| GR Yaris | Toyota | ❌ **MISSING** |
| GR Corolla | Toyota | ✅ Present |
| GR86 | Toyota | ✅ Present |
| Grand Highlander | Toyota | ❌ **MISSING** |
| Land Cruiser | Toyota | ❌ **MISSING** |
| Crown | Toyota | ❌ **MISSING** |
| GX 550 | Lexus | ❌ **MISSING** |
| LX 600 | Lexus | ❌ **MISSING** |
| MDX Type S | Acura | ❌ **MISSING** |
| Integra | Acura | ✅ Present |
| CT4 | Cadillac | ❌ **MISSING** |
| CT5 | Cadillac | ✅ Present |
| CT5-V Blackwing | Cadillac | ❌ **MISSING** |
| Maverick | Ford | ❌ **MISSING** |
| Bronco | Ford | ✅ Present |
| F-150 | Ford | ✅ Present |
| Mustang | Ford | ✅ Present |
| GT | Ford | ✅ Present |
| GT500 | Ford | ✅ Present |
| GT350 | Ford | ✅ Present |
| Z | Nissan | ✅ Present |
| 400Z | Nissan | ❌ **MISSING** |
| 400ZX | Nissan | ❌ **MISSING** |
| GT-R | Nissan | ✅ Present |
| Supra | Toyota | ✅ Present |
| 911 | Porsche | ✅ Present |
| 718 | Porsche | ✅ Present |
| Cayman | Porsche | ✅ Present |
| Boxster | Porsche | ✅ Present |
| Cayenne | Porsche | ✅ Present |
| Macan | Porsche | ✅ Present |
| Panamera | Porsche | ✅ Present |
| Huracan | Lamborghini | ✅ Present |
| Urus | Lamborghini | ✅ Present |
| Aventador | Lamborghini | ✅ Present |
| F8 | Ferrari | ✅ Present |
| 812 | Ferrari | ✅ Present |
| 488 | Ferrari | ✅ Present |
| 458 | Ferrari | ✅ Present |
| LaFerrari | Ferrari | ❌ **MISSING** |
| F40 | Ferrari | ✅ Present |
| F50 | Ferrari | ❌ **MISSING** |
| Enzo | Ferrari | ❌ **MISSING** |
| 720S | McLaren | ✅ Present |
| GT | McLaren | ✅ Present |
| P1 | McLaren | ✅ Present |
| 918 | Porsche | ❌ **MISSING** |
| Dart | Dodge | ❌ **MISSING** |
| SC20 | Lamborghini | ❌ **MISSING** |
| SCV12 | Lamborghini | ❌ **MISSING** |
| Essenza | Lamborghini | ❌ **MISSING** |

### European Mainstream (Gaps)
| Model | Make | Status |
|---|---|---|
| e-C3 | Citroen | ❌ **MISSING** |
| C5 X | Citroen | ❌ **MISSING** |
| e-208 | Peugeot | ❌ **MISSING** |
| e-2008 | Peugeot | ❌ **MISSING** |
| e-3008 | Peugeot | ❌ **MISSING** |
| e-5008 | Peugeot | ❌ **MISSING** |
| 408 | Peugeot | ✅ Present |
| 9X8 | Peugeot | ❌ **MISSING** |
| Austral | Renault | ❌ **MISSING** |
| Rafale | Renault | ❌ **MISSING** |
| Symbioz | Renault | ❌ **MISSING** |
| Arkana | Renault | ❌ **MISSING** |
| Corsa-e | Vauxhall | ❌ **MISSING** |
| Astra-e | Vauxhall | ❌ **MISSING** |
| Mokka-e | Vauxhall | ❌ **MISSING** |
| Grandland-e | Vauxhall | ❌ **MISSING** |
| Frontera | Vauxhall | ❌ **MISSING** |

---

## Section 3: Missing 2020-2026 OEM Colors (27 Colors)

### Tesla / Rivian / Lucid
| Color | Make | Status |
|---|---|---|
| Cyber White | Tesla | ❌ **MISSING** |
| Cyber Black | Tesla | ❌ **MISSING** |
| Cyber Red | Tesla | ❌ **MISSING** |
| Cyber Blue | Tesla | ❌ **MISSING** |
| Black Mountain | Rivian | ❌ **MISSING** |
| Ocean Coast | Rivian | ❌ **MISSING** |

### Hyundai / Kia / Genesis
| Color | Make | Status |
|---|---|---|
| Atlas White | Hyundai | ✅ Present |
| Cyber Gray | Hyundai | ✅ Present |
| Digital Teal | Hyundai | ✅ Present |
| Gravity Gold Matte | Hyundai | ❌ **MISSING** |
| Lucida Blue | Hyundai | ❌ **MISSING** |
| Mystic Olive Green | Hyundai | ❌ **MISSING** |
| Phantom Black | Hyundai | ✅ Present |
| Shooting Star Gray Matte | Hyundai | ❌ **MISSING** |
| Serenity White Pearl | Hyundai | ❌ **MISSING** |
| Transcendent Pearl | Hyundai | ❌ **MISSING** |
| Nocturne Gray | Hyundai | ❌ **MISSING** |
| Digital Green Pearl | Hyundai | ❌ **MISSING** |

### Ford / Chevy / GM
| Color | Make | Status |
|---|---|---|
| Cyber Orange | Ford | ✅ Present |
| Area 51 | Ford | ✅ Present |
| Cactus Gray | Ford | ✅ Present |
| Eruption Green | Ford | ✅ Present |
| Riptide Blue | Chevrolet | ❌ **MISSING** |
| Radiant Red | Chevrolet | ✅ Present |
| Summit White | Chevrolet | ✅ Present |

### Toyota / Honda / Nissan
| Color | Make | Status |
|---|---|---|
| Blueprint | Toyota | ✅ Present |
| Cement | Toyota | ✅ Present |
| Lunar Rock | Toyota | ✅ Present |
| Moon Dust | Toyota | ❌ **MISSING** |
| Ruby Flare | Toyota | ✅ Present |
| Tidal Blue | Toyota | ❌ **MISSING** |
| Wind Chill Pearl | Toyota | ✅ Present |
| Morphic Blue | Honda | ❌ **MISSING** |
| Kajiki Blue | Nissan | ❌ **MISSING** |

### BMW / Mercedes / Audi
| Color | Make | Status |
|---|---|---|
| Brooklyn Grey | BMW | ✅ Present |
| Dravit Grey | BMW | ✅ Present |
| Thundernight | BMW | ✅ Present |
| Magnetite Black | Mercedes | ❌ **MISSING** |
| Tectonic Grey | Mercedes | ❌ **MISSING** |
| Chronos Grey | Audi | ❌ **MISSING** |
| Floret Silver | Audi | ❌ **MISSING** |
| Gotland Green | Audi | ❌ **MISSING** |
| Orbit Grey | Audi | ❌ **MISSING** |

### Porsche
| Color | Make | Status |
|---|---|---|
| Carrara White | Porsche | ❌ **MISSING** |
| Chalk | Porsche | ✅ Present |
| Crayon | Porsche | ✅ Present |
| Gentian Blue | Porsche | ✅ Present |
| Shark Blue | Porsche | ✅ Present |

### Jeep
| Color | Make | Status |
|---|---|---|
| Sting-Gray | Jeep | ❌ **MISSING** |

---

## Section 4: Recommendations

### Priority 1 - Critical EV Coverage (Add First)
1. **Tesla Model 3/Y/S/X** - All 4 models missing entirely
2. **Rivian R1T/R1S** - Both missing
3. **Lucid Air/Gravity** - Both missing
4. **Ford F-150 Lightning / Mustang Mach-E** - Both missing
5. **Kia EV6/EV9** - Both missing
6. **Hyundai IONIQ 6/7** - Missing
7. **Chevrolet Silverado EV / GMC Hummer EV** - Missing
8. **Cadillac Lyriq/Celestiq** - Missing

### Priority 2 - Supercar Coverage
1. **Ferrari Purosangue, Roma, 296 GTS, 812 Competizione, Daytona SP3** - Missing
2. **McLaren 765LT, Artura, Senna, Speedtail, Elva, W1** - Missing
3. **Lamborghini Huracan STO/EVO/Tecnica, Urus Performante** - Missing
4. **Aston Martin DBX, Valhalla, Valkyrie, Valour** - Missing
5. **Bentley Continental GT, Bentayga, Batur** - Missing
6. **Rolls-Royce Ghost, Cullinan, Spectre** - Missing
7. **Bugatti Divo, Bolide, Mistral, Tourbillon** - Missing
8. **Pagani Utopia, Huayra** - Missing
9. **Maserati MC20, Grecale, GranTurismo** - Missing
10. **Lotus Emira, Eletre, Emeya, Evija** - Missing

### Priority 3 - Missing OEM Colors
1. **Tesla Cyber colors** (White, Black, Red, Blue) - Missing
2. **Hyundai IONIQ colors** (Gravity Gold Matte, Lucida Blue, Mystic Olive Green, Shooting Star Gray Matte, Serenity White Pearl, Transcendent Pearl, Nocturne Gray, Digital Green Pearl) - Missing
3. **Rivian colors** (Black Mountain, Ocean Coast) - Missing
4. **Chevrolet Riptide Blue** - Missing
5. **Toyota Moon Dust, Tidal Blue** - Missing
6. **Honda Morphic Blue** - Missing
7. **Nissan Kajiki Blue** - Missing
8. **Mercedes Magnetite Black, Tectonic Grey** - Missing
9. **Audi Chronos Grey, Floret Silver, Gotland Green, Orbit Grey** - Missing
10. **Porsche Carrara White** - Missing
11. **Jeep Sting-Gray** - Missing

### Priority 4 - Chinese EV Brands (Complete Gap)
1. **BYD** (Atto 3, Dolphin, Seal, Han, Tang, Seagull, Denza, Yangwang) - All missing
2. **NIO** (ET5, ET7, ES6, ES7, ES8, EL6, EL7, EL8, ET9) - All missing
3. **XPeng** (P7, P5, G6, G9, X9) - All missing
4. **Zeekr** (001, 007, 009) - All missing
5. **Li Auto** (L6, L7, L8, L9, MEGA) - All missing
6. **AITO** (M5, M7, M9) - All missing
7. **VinFast** (VF 3-9) - All missing
8. **Lynk & Co** (Z10) - Missing

### Priority 5 - European Mainstream
1. **VW ID.3/ID.4/ID.5/ID.7** - Missing
2. **Skoda Enyaq/Enyaq Coupe/Elroq** - Missing
3. **Cupra Born/Formentor/Tavascan** - Missing
4. **Renault Austral/Rafale/Symbioz/Arkana** - Missing
5. **Peugeot e-208/e-2008/e-3008/e-5008** - Missing
6. **Citroen e-C3/C5 X** - Missing
7. **Vauxhall Corsa-e/Astra-e/Mokka-e/Grandland-e/Frontera** - Missing
8. **Alpine A110/A290/A390** - Missing
9. **Mini Cooper SE/Aceman** - Missing
10. **Fiat 500e/600e** - Missing

---

## Section 5: Data Quality Notes

1. **Year metadata is severely incomplete** - 31,728 entries (96.9%) have no year. This makes it impossible to accurately filter by year.

2. **Model field is incomplete** - 13,856 entries (42.3%) have no model. Many entries only have make + color name.

3. **Make naming inconsistencies** - Multiple variants exist for the same manufacturer:
   - `Ford` / `FORD` / `Ford Europe`
   - `Mercedes` / `Mercedes-Benz` / `Mercedes-AMG` / `Mercedes-EQ` / `Mercedes-Maybach`
   - `KIA` / `Kia`
   - `NISSAN` / `Nissan`
   - `TOYOTA` / `Toyota`
   - `LEXUS` / `Lexus`
   - `INFINITI` / `Infiniti`
   - `Rolls` / `Rolls Royce` / `Rolls-Royce`
   - `Citroen` / `Citroën`
   - `Skoda` / `Škoda`
   - `VViViD` / `VViViD+` / `VVIVID+`
   - `Ram` / `RAM` / `Ram Trucks`
   - `DODGE/` / `Dodge`
   - `Alfa` / `Alfa Romeo`
   - `Land` / `Land Rover`
   - `Lynk` / `Lynk & Co`
   - `Mini` / `MINI`

4. **The 2024-2026 entries appear to be a recent addition** - These 1,014 entries cover 2024 (640), 2025 (360), and 2026 (14), suggesting a recent import of newer vehicle colors. However, the coverage is still very sparse compared to the pre-2020 database.

---

## Summary Statistics

| Metric | Value |
|---|---|
| Total entries | 32,742 |
| Total makes | 276 |
| Entries with year | 1,014 (3.1%) |
| Entries missing year | 31,728 (96.9%) |
| Entries with model | 18,886 (57.7%) |
| Entries missing model | 13,856 (42.3%) |
| 2020-2026 models checked | 293 |
| 2020-2026 models found | 95 (32.4%) |
| 2020-2026 models missing | 198 (67.6%) |
| 2020-2026 colors checked | 194 |
| 2020-2026 colors found | 167 (86.1%) |
| 2020-2026 colors missing | 27 (13.9%) |