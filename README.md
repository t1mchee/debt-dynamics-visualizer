# Government Debt Dynamics Visualizer

An interactive React application that visualizes government debt dynamics based on the fundamental equation:

**Δb = d<sup>p</sup> + (r - g)b**

Where:
- **Δb** = Change in debt-to-GDP ratio
- **d<sup>p</sup>** = Primary deficit (as % of GDP)
- **r** = Real interest rate
- **g** = GDP growth rate
- **b** = Debt-to-GDP ratio

## Features

### 🎛️ Interactive Controls
- Four sliders to adjust parameters in real-time
- Instant visual feedback on the phase diagram
- Preset scenarios for historical cases (2010s US, Greece Crisis, Japan, Ideal Case)

### 📊 Phase Diagram Visualization
- Color-coded regime identification:
  - **Red**: Alarming regime (r > g)
  - **Green**: Benign regime (r < g)
  - **Orange**: Knife-edge (r = g)
- Steady state markers showing equilibrium points
- Direction arrows indicating debt evolution
- Current position indicator

### 🎯 Dynamic Analysis
- Real-time regime identification
- Current situation assessment
- Context-aware explanations
- Policy recommendations

### 🎬 Trajectory Simulation
- Animate debt evolution over time
- Visualize path to steady state or explosive dynamics
- Stop conditions for convergence or divergence

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Adjust Parameters**: Use the sliders to modify:
   - Real Interest Rate (r): -2% to 8%
   - GDP Growth Rate (g): -2% to 8%
   - Primary Deficit (d<sup>p</sup>): -5% to 5%
   - Initial Debt Ratio (b₀): 0% to 200%

2. **Explore Scenarios**: Click preset buttons to load historical cases

3. **Simulate**: Click "Simulate Trajectory" to see debt evolve over time

4. **Analyze**: Read the dynamic explanations and policy implications

## Understanding the Visualization

### The Phase Diagram
- **X-axis**: Debt ratio (b) from 0% to 250%
- **Y-axis**: Change in debt ratio (Δb) from -10% to +10%
- **Phase Line**: Shows Δb for any given b value
- **Equilibrium Line**: Horizontal line at Δb = 0
- **Steady State**: Where phase line crosses equilibrium (if exists)

### Direction Arrows
- **→ (Red)**: Debt is increasing
- **← (Green)**: Debt is decreasing
- **• (Blue)**: Near equilibrium

### Stability
- **Alarming regime (r > g)**: Equilibrium is unstable - arrows point away
- **Benign regime (r < g)**: Equilibrium is stable - arrows point toward it
- **Knife-edge (r = g)**: No equilibrium - constant change

## Educational Value

This tool helps understand:
- How interest rates and growth rates affect debt sustainability
- The importance of primary balance in debt dynamics
- Why some countries can sustain high debt while others cannot
- The difference between stable and unstable equilibria
- Policy options for managing government debt

## Technical Details

### Built With
- **React 18** - UI framework
- **Recharts** - Charting library
- **Tailwind CSS** - Styling

### Key Concepts
- **Alarming Regime**: When r > g, debt dynamics are unfavorable. Even small deficits can lead to explosive debt growth.
- **Benign Regime**: When r < g, growth helps stabilize debt. Moderate deficits can be sustainable.
- **Steady State**: b* = -d<sup>p</sup>/(r-g). The debt ratio where Δb = 0.

## License

MIT License - feel free to use for educational purposes.

## Credits

Based on macroeconomic debt dynamics theory, particularly useful for understanding sovereign debt sustainability.

