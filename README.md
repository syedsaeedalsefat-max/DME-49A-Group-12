# DME49A Group 12 — Turbocharger Intercooler Pump Bracket Simulator

**Title:** Structural Evaluation of a Turbocharger Intercooler Cooling-Water Booster Pump Bracket  
**Course:** DME49A · **Group:** Group 12  

### Team Members
- **S1:** THULASHH A/L RAJINI (`ALAM024159`)
- **S2:** WAN MUHAMMAD AKID DANIEL NAUFAL WAN MOHD ASWADI (`ALAM024097`)

---

## Design Targets & Analytical Model
- **Nominal Load ($P$):** $1,000\text{ N}$ downward
- **Factor of Safety ($\text{FoS}$):** $\ge 2.0$
- **Tip Deflection ($\delta$):** $\le 1.0\text{ mm}$
- **Material:** Structural Steel ($E = 200,000\text{ MPa}$, $\sigma_y = 250\text{ MPa}$, $b = 120\text{ mm}$)
- **Cantilever Span ($L$):** $200\text{ mm}$ (reduces to $140\text{ mm}$ when stiffening gusset is active)

At baseline ($P = 1,000\text{ N}$, $t = 10\text{ mm}$, no gusset):
- $\sigma_{\text{VM}} \approx 100.02\text{ MPa}$
- $\text{FoS} \approx 2.50$ (**PASS**)
- $\delta \approx 1.33\text{ mm}$ (**FAIL** $\rightarrow$ **CRITICAL**)

---

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
