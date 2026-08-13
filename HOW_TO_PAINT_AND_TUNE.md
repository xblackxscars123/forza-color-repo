# Forza Horizon 5 Complete Paint & Tuning Guide

This comprehensive guide covers color math, physically-based rendering (PBR) material calibration, and mechanical tuning physics in *Forza Horizon 5*.

---

## Part 1: Color Space, Quantization, & Material Calibration

Forza Horizon 5 uses an advanced lighting engine. Matching real-world paints (OEM specs) or creating custom finishes requires understanding how the game processes color and materials.

### 1.1 Digital Color Space: HSB vs. HSL
Forza's customization sliders use the **HSB (Hue, Saturation, Brightness/Value)** color space rather than HSL (Hue, Saturation, Lightness).
* **HSB (Brightness)**: $100\%$ brightness is only pure white when Saturation is $0\%$. When Saturation is $100\%$, $100\%$ brightness is a fully illuminated, vibrant pure color. This matches physical basecoat reflection.
* **HSL (Lightness)**: $100\%$ lightness is always pure white regardless of saturation, which is physically unrealistic for automotive paint layers.

### 1.2 Sub-Tick Quantization (Discrete Shading Steps)
The game UI displays sliders from `0.00` to `1.00`, but the internal shader reads values on a higher-precision grid of **200 discrete steps** (intervals of `0.005`). Because the UI truncates to two decimal places, each visible hundredth maps to two distinct internal states:
* **Left Tick (L)**: Represents the exact hundredth (e.g., `0.54L` = `0.540`).
* **Right Tick (R)**: Represents the hundredth plus a `0.005` offset (e.g., `0.54R` = `0.545`).

#### Hex/RGB to Forza Sub-Tick HSB Formula:
1. Normalize RGB to $H, S, B \in [0, 1]$.
2. Calculate step number $N$:
   $$N = \text{round}(200 \times V)$$
3. Calculate UI value $V_{UI}$:
   $$V_{UI} = \frac{\lfloor N/2 \rfloor}{100}$$
4. Determine Tick parity:
   $$\text{Tick} = \begin{cases} \text{"L"} & \text{if } N \pmod 2 = 0 \\ \text{"R"} & \text{if } N \pmod 2 = 1 \end{cases}$$
5. Format: `[V_UI][Tick]` (e.g., `#46523C` $\rightarrow$ Olive Drab Green: **`H = 0.26L`**, **`S = 0.27L`**, **`B = 0.32L`**).

---

### 1.3 Material Calibration & Special Colors

#### Two-Tone & Metal Flake (Goniochromatic Paints)
Metallic, pearlescent, and color-shifting paints use two color inputs:
* **Base Color (Lowlight / Absorptive Layer - Press `X`)**: The color of the car in the shadows.
* **Highlight Color (Flake / Specular Layer - Press `Y`)**: The color reflecting direct sunlight.

> [!IMPORTANT]
> **PBR Energy Conservation Rule**: Highlight brightness should generally be slightly lower than or equal to lowlight brightness. Setting both highlight saturation and brightness to $1.00$ makes the paint look flat and plastic-like in daylight.
> 
> *Example (Nissan Midnight Purple II)*:
> * Base Layer (X): `H = 0.925`, `S = 0.90`, `B = 0.25`
> * Flake Layer (Y): `H = 0.10`, `S = 0.90`, `B = 0.35`

#### Custom Material Tinting Workarounds
Some materials (Carbon Fiber, Damascus Steel, Aluminum, Brass) default to locked states.
* **To unlock HSB tinting on locked materials**:
  1. Apply the special material to a vehicle surface.
  2. Navigate back to the **Previous Colors** tab.
  3. Shift one position to the right.
  4. Press the `X` button. The HSB sliders will now be fully accessible, allowing you to tint the material's albedo while keeping the underlying normal map intact.
* **Spectraflame (Candy Zinc) Workaround**: Apply **Chrome** as the base color, then layer semi-transparent colored vinyl decals (opacity $15\% - 30\%$) over the vehicle body.

#### Simulating True Elemental Gold
* **Material**: Brass or Steel Polished
* **Hue**: `0.11` to `0.14`
* **Saturation**: `0.60` to `0.70`
* **Brightness**: `0.60` to `0.85`

---

## Part 2: Mechanical Tuning Physics & Setups

Tuning alters how weight transfers during braking, cornering, and acceleration.

### 2.1 Suspension & Chassis Control

#### Anti-Roll Bars (ARBs)
ARBs tie the left and right suspension together, controlling body roll.
* **Softer Front ARBs**: Creates a "darty" front end, giving quick turn-in.
* **Stiffer Rear ARBs**: Promotes oversteer and helps break loose the rear wheels.
* **Base Tune (FWD/AWD)**: Front at $\approx 25\%$ (halfway between minimum and $50\%$), Rear at $50\%$.
* **Base Tune (RWD)**: Keep stock ARBs as a starting baseline.

#### Springs & Ride Height
Springs support the vehicle weight; ride height determines the center of gravity.
* **Spring Stiffness**: Soft suspension is more forgiving and has higher progressive grip, but feels lazy. Stiff suspension is snappy and responsive but loses grip suddenly on bumps.
* **Ride Height**: Lowering the car increases stability. A solid track setup is **2 clicks above minimum** to avoid bottoming out. Off-road vehicles require maximum clearance.

#### Damping (Shock Absorbers)
Controls the speed of suspension travel.
* **Rebound Stiffness**: How fast the spring extends after compressing. Keep stock rebound as your baseline.
* **Bump Stiffness**: How fast the spring compresses. **Set Bump to $50\% - 75\%$ of Rebound**. Low bump is better for rough surfaces; high bump makes the car stable on smooth tracks but bouncy on kerbs.

---

### 2.2 Alignment & Geometry

* **Camber**: Angle of the wheel relative to the ground. Run negative camber (bottom pointed outwards) so the tire is flat against the tarmac during high-speed cornering. Track setup: `-1.5°` to `-2.5°` Front, `-1.0°` to `-1.5°` Rear.
* **Toe**: Angle of the tires pointing inward/outward when looking from above.
  * **Toe-Out (Front)**: `.1°` to `.2°` of toe-out increases corner entry rotation (oversteer) for AWD/FWD.
  * **Toe-In (Rear)**: `.1°` to `.2°` of toe-in stabilizes RWD cars under power.
* **Caster**: Steering axis tilt. Higher caster angles ($4.0^\circ - 7.0^\circ$) add camber dynamically during tight cornering, allowing you to run less static negative camber.

---

### 2.3 Powertrain & Gearing

* **Gearing**: Adjust the final drive so the right-most gear line touches the right side of the performance graph. On high-power RWD builds, lengthen 1st and 2nd gears to help with throttle control and wheelspin management.
* **Tire Pressure**: Lower PSI ($26 - 32$ PSI) heats tires faster, offering progressive breakaway and feedback. Higher PSI ($33 - 40$ PSI) responds quicker but breaks grip abruptly.
* **Differentials**:
  * **Acceleration Lock**: Stiffer ($50\% - 90\%$) locks wheels under power, ensuring maximum drive out of corners but causing mid-corner understeer. Softer ($20\% - 45\%$) allows easier pivot but wastes power on the inside spinning wheel.
  * **Deceleration Lock**: Stiffer increases stability during engine braking (prevents lift-off oversteer). Softer increases turn-in agility.

---

## Part 3: Interactive Troubleshooting Diagnostic Matrix

Use this matrix to identify and solve handling problems. Make adjustments in increments of 1–2 clicks, then test.

| Symptom | Primary Cause | First Adjustments | Secondary Adjustments |
| :--- | :--- | :--- | :--- |
| **Corner Entry Understeer** | Front wheels sliding or resisting turn-in. | • Lower Decel Lock (Diff)<br>• Soften Front ARBs | • Increase Front downforce<br>• Add `0.1°` Front Toe-Out<br>• Decrease Front Rebound |
| **Corner Mid Understeer** | Car washes wide mid-corner at steady throttle. | • Stiffen Rear ARBs<br>• Soften Front Springs | • Increase Rear Springs<br>• Increase Front downforce |
| **Corner Exit Understeer** | Front washes wide when flooring it out of a bend. | • Lower Accel Lock (Diff)<br>• Stiffen Rear Springs/ARBs | • Increase Rear downforce<br>• Soften Front Springs/ARBs |
| **Corner Entry Oversteer** | Rear slides out as soon as you turn in. | • Raise Decel Lock (Diff)<br>• Stiffen Front Springs/ARBs | • Lower Rear Springs/ARBs<br>• Add `0.1°` Rear Toe-In |
| **Corner Mid Oversteer** | Rear drifts wide mid-corner at neutral throttle. | • Soften Rear ARBs<br>• Stiffen Front ARBs | • Soften Rear Springs<br>• Add `0.1°` Rear Toe-In |
| **Corner Exit Oversteer** | Rear wheels spin and slide out under acceleration. | • Raise Accel Lock (Diff)<br>• Soften Rear Springs/ARBs | • Stiffen Front Springs/ARBs<br>• Increase Rear downforce |

---

## Part 4: CLI Color Converter Tools

A helper script is provided in the repository to automate sub-tick quantization.

### Convert Hex/RGB to Forza Horizon 5 Sliders:
```bash
node .agents/skills/forza-horizon-5-color-math/scripts/color-converter.js to-forza "#46523C"
# OR using RGB:
node .agents/skills/forza-horizon-5-color-math/scripts/color-converter.js to-forza 70 82 60
```

### Convert Forza Horizon 5 Sliders to Hex/RGB:
```bash
node .agents/skills/forza-horizon-5-color-math/scripts/color-converter.js from-forza 0.26L 0.27L 0.32L
```
