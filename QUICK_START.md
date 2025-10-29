# Quick Start Guide

## 🚀 Getting Started

The application is now running! Open your browser to:

**http://localhost:3000**

## 📋 What You'll See

### 1. Control Panel (Left Side)
Four interactive sliders to adjust:
- **r** (Real Interest Rate): -2% to 8%
- **g** (GDP Growth Rate): -2% to 8%  
- **d^p** (Primary Deficit): -5% to 5%
- **b₀** (Initial Debt Ratio): 0% to 200%

### 2. Phase Diagram (Right Side - Top)
- **Phase Line**: Shows Δb = d^p + (r-g)b
  - RED line: Alarming regime (r > g)
  - GREEN line: Benign regime (r < g)
  - ORANGE line: Knife-edge (r = g)
- **Blue Star**: Your current starting position
- **Filled Circle**: Steady state (if exists)
- **Arrows Below**: Show direction of debt evolution

### 3. Analysis Panel (Right Side - Bottom)
- Current regime identification
- Real-time calculations
- Dynamic explanations
- Policy recommendations

## 🎮 Try These First

### Experiment 1: Greece Crisis
Click "Greece Crisis" button to see:
- r = 6%, g = 1% → Alarming regime
- High deficit (5%) + high initial debt (130%)
- Watch debt explode!

### Experiment 2: Benign Growth
Click "2010s US" button:
- r = 2%, g = 3% → Benign regime
- Even with deficits, debt stabilizes
- Growth dilutes the debt

### Experiment 3: Create Stability
Manually set:
- r = 3%, g = 4%, d^p = 1%, b₀ = 50%
- Click "Simulate" to watch debt converge to steady state
- Notice arrows point toward equilibrium

### Experiment 4: Explosive Dynamics
Set:
- r = 6%, g = 2%, d^p = 3%, b₀ = 100%
- Click "Simulate"
- Watch debt explode exponentially

## 🎯 Understanding the Graph

### Key Insight: Arrows Show Stability

**In Benign Regime (GREEN):**
- Arrows point TOWARD steady state = STABLE
- System naturally returns to equilibrium
- Debt is sustainable

**In Alarming Regime (RED):**
- Arrows point AWAY from steady state = UNSTABLE
- Small shocks cause big deviations
- Debt can explode

### Steady State Formula

**b\* = -d^p / (r - g)**

- Only exists when r ≠ g
- Must be positive and reasonable (0-250%)
- Where Δb = 0 (no change in debt ratio)

## 💡 Real-World Insights

### Why Can Japan Sustain 250% Debt?
- Very low interest rates (r ≈ 0-1%)
- Modest growth (g ≈ 1%)
- r ≈ g, so debt grows slowly even with deficits
- Domestic savings fund the debt

### Why Did Greece Struggle at 130%?
- High borrowing costs (r ≈ 5-7%)
- Low/negative growth (g ≈ 0-1%)
- Large r - g gap made debt unsustainable
- Needed bailouts and restructuring

### The 2010s "Free Lunch"
- Many developed countries had r < g
- Could run deficits while debt/GDP fell
- Not guaranteed to last forever!

## 🔍 Advanced Exploration

### Test Policy Changes

**Scenario**: You're at 100% debt in alarming regime
- r = 5%, g = 2%, d^p = 3%
- Debt is exploding!

**Policy Option 1**: Fiscal consolidation
- Reduce d^p to -2% (surplus)
- Debt stabilizes but at high level

**Policy Option 2**: Growth reforms
- Increase g to 6%
- Enter benign regime, debt falls naturally

**Policy Option 3**: Financial repression
- Reduce r to 1% (via central bank)
- Greatly reduces debt burden

### Compare Regimes

Try these parameter sets and compare:

**Set A** (Alarming):
- r=5%, g=2%, d^p=2%, b₀=80%
- Red line, unstable

**Set B** (Benign):
- r=2%, g=4%, d^p=2%, b₀=80%
- Green line, stable

Notice: SAME deficit, but completely different dynamics!

## 🎓 Learning Objectives

After playing with this tool, you should understand:

1. **r > g vs r < g matters enormously**
   - It's not just about deficits!
   - Growth can make high debt sustainable
   - High rates can make low debt unsustainable

2. **Stability vs Instability**
   - Stable systems are forgiving
   - Unstable systems require perfect control

3. **Policy Trade-offs**
   - Fiscal austerity vs growth reforms
   - Short-term pain vs long-term sustainability

4. **Why Some Countries Can "Get Away" With More**
   - Japan: r < g for decades
   - Greece: r >> g during crisis
   - Context matters!

## 🐛 Troubleshooting

**Nothing happens when I move sliders?**
- Check browser console for errors
- Refresh the page

**Graph looks weird?**
- Some parameter combinations create extreme values
- Try a preset scenario to reset

**Want to go back to defaults?**
- Click "Ideal Case" preset
- Or refresh the page

## 📚 Further Reading

To learn more about debt dynamics:
- Search "Blanchard debt sustainability"
- Look up "r-g debt dynamics"
- Read IMF Fiscal Monitor reports

## 🎉 Have Fun!

This tool makes abstract economic concepts concrete and visual. Play around, break things, and develop intuition for sovereign debt dynamics!

The most important lesson: **It's not just about debt levels, it's about the (r - g) environment you're in!**

