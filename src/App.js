import React, { useState, useMemo, useCallback } from 'react';
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Scatter,
  ZAxis,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';

function App() {
  // State for parameters
  const [r, setR] = useState(3.0);
  const [g, setG] = useState(2.0);
  const [dp, setDp] = useState(2.0);
  const [b0, setB0] = useState(60);
  const [isSimulating, setIsSimulating] = useState(false);
  const [trajectory, setTrajectory] = useState([]);
  const [showInfo, setShowInfo] = useState(false);

  // Derived calculations
  const rMinusG = useMemo(() => r - g, [r, g]);
  const bStar = useMemo(() => {
    return rMinusG !== 0 ? -dp / rMinusG : null;
  }, [dp, rMinusG]);
  const deltaB0 = useMemo(() => dp + (rMinusG * b0) / 100, [dp, rMinusG, b0]);
  const regime = useMemo(() => {
    if (r > g) return 'alarming';
    if (r < g) return 'benign';
    return 'knife-edge';
  }, [r, g]);

  // Generate line data for phase diagram
  const lineData = useMemo(() => {
    const data = [];
    for (let b = 0; b <= 250; b += 2) {
      const deltaB = dp + (rMinusG * b) / 100;
      data.push({ b, deltaB });
    }
    return data;
  }, [dp, rMinusG]);

  // Generate arrow positions along the phase line (only where visible)
  const arrows = useMemo(() => {
    const arrowData = [];
    const yMin = -10;
    const yMax = 10;
    
    // Find the range of b values where the line is visible
    // deltaB = dp + (rMinusG * b) / 100
    // We want to find b values where yMin <= deltaB <= yMax
    
    let bValues = [];
    
    // If line is relatively flat or within range, use evenly spaced points
    if (Math.abs(rMinusG) < 0.1) {
      // Nearly horizontal line
      bValues = [30, 60, 90, 120, 150, 180, 210];
    } else {
      // Calculate where line enters and exits visible range
      const bAtYMin = (yMin - dp) * 100 / rMinusG;
      const bAtYMax = (yMax - dp) * 100 / rMinusG;
      
      const bStart = Math.max(0, Math.min(bAtYMin, bAtYMax));
      const bEnd = Math.min(250, Math.max(bAtYMin, bAtYMax));
      
      // Generate 6-8 evenly spaced arrows within visible range
      const numArrows = 7;
      const step = (bEnd - bStart) / (numArrows + 1);
      
      for (let i = 1; i <= numArrows; i++) {
        bValues.push(bStart + i * step);
      }
    }
    
    // Create arrow data for each position
    bValues.forEach(b => {
      // Skip if near steady state
      if (bStar && Math.abs(b - bStar) < 20) return;
      
      const deltaB = dp + (rMinusG * b) / 100;
      
      // Only add if within visible range
      if (deltaB >= yMin && deltaB <= yMax && b >= 0 && b <= 250) {
        arrowData.push({
          b: b,
          deltaB: deltaB,
          direction: deltaB > 0.1 ? 'right' : deltaB < -0.1 ? 'left' : 'neutral',
          color: deltaB > 0.1 ? '#ef4444' : deltaB < -0.1 ? '#10b981' : '#3b82f6'
        });
      }
    });
    
    return arrowData;
  }, [dp, rMinusG, bStar]);

  // Custom arrow component for the chart
  const ArrowMarker = (props) => {
    const { cx, cy, payload } = props;
    if (!payload || cx === undefined || cy === undefined) return null;
    
    const { direction, color } = payload;
    
    if (direction === 'right') {
      // Right-pointing arrow for increasing debt
      return (
        <polygon
          points={`${cx - 8},${cy - 8} ${cx + 8},${cy} ${cx - 8},${cy + 8}`}
          fill={color}
          stroke="white"
          strokeWidth="1"
        />
      );
    } else if (direction === 'left') {
      // Left-pointing arrow for decreasing debt
      return (
        <polygon
          points={`${cx + 8},${cy - 8} ${cx - 8},${cy} ${cx + 8},${cy + 8}`}
          fill={color}
          stroke="white"
          strokeWidth="1"
        />
      );
    } else {
      // Dot for near-equilibrium
      return (
        <circle cx={cx} cy={cy} r="6" fill={color} stroke="white" strokeWidth="1" />
      );
    }
  };

  // Simulation function
  const runSimulation = useCallback(() => {
    const path = [{ t: 0, b: b0, deltaB: deltaB0 }];
    let currentB = b0;
    
    for (let t = 1; t <= 30; t++) {
      const deltaB = dp + (rMinusG * currentB) / 100;
      currentB = currentB + deltaB;
      
      path.push({ t, b: currentB, deltaB });
      
      // Stop conditions
      if (Math.abs(deltaB) < 0.01) break;
      if (currentB > 300 || currentB < -50) break;
    }
    
    setTrajectory(path);
    setIsSimulating(true);
    
    // Auto-hide after 2 seconds
    setTimeout(() => setIsSimulating(false), 2000);
  }, [b0, dp, rMinusG, deltaB0]);

  // Preset scenarios
  const presets = {
    us2010s: { r: 2, g: 3, dp: 3, b0: 100, label: "2010s US" },
    greece: { r: 6, g: 1, dp: 5, b0: 130, label: "Greece Crisis" },
    japan: { r: 1, g: 1, dp: 2, b0: 250, label: "Japan" },
    ideal: { r: 2, g: 4, dp: 2, b0: 60, label: "Ideal Case" }
  };

  const applyPreset = (preset) => {
    setR(preset.r);
    setG(preset.g);
    setDp(preset.dp);
    setB0(preset.b0);
    setTrajectory([]);
  };

  // Get line color based on regime
  const lineColor = regime === 'alarming' ? '#ef4444' : regime === 'benign' ? '#10b981' : '#f59e0b';

  // Get regime display
  const getRegimeDisplay = () => {
    if (regime === 'alarming') {
      return {
        title: 'ALARMING REGIME: r > g',
        subtitle: 'Interest rate exceeds growth rate',
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        borderColor: 'border-red-300'
      };
    } else if (regime === 'benign') {
      return {
        title: 'BENIGN REGIME: r < g',
        subtitle: 'Growth rate exceeds interest rate',
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        borderColor: 'border-green-300'
      };
    } else {
      return {
        title: 'KNIFE-EDGE: r = g',
        subtitle: 'Interest equals growth',
        bgColor: 'bg-orange-100',
        textColor: 'text-orange-800',
        borderColor: 'border-orange-300'
      };
    }
  };

  // Get dynamic explanation
  const getDynamicExplanation = () => {
    if (regime === 'alarming' && dp > 0) {
      return "You're in the alarming regime with a primary deficit. Both forces push debt upward. Debt will explode without policy change.";
    } else if (regime === 'alarming' && dp < 0) {
      if (bStar && b0 < bStar) {
        return `You're running a surplus in the alarming regime. Currently below steady state, so debt is shrinking. But this equilibrium is unstable - any shock could trigger explosion.`;
      } else if (bStar && b0 > bStar) {
        return `You're running a surplus, but debt is too high. Interest costs overwhelm your surplus efforts. Debt is growing despite fiscal discipline.`;
      } else {
        return "You're running a surplus in the alarming regime. The surplus helps counteract the interest burden.";
      }
    } else if (regime === 'benign' && dp > 0) {
      if (bStar && b0 < bStar) {
        return `You're in the benign regime running deficits. Debt is rising toward the stable steady state at b* = ${bStar.toFixed(1)}%. This is sustainable!`;
      } else if (bStar && b0 > bStar) {
        return `You're in the benign regime. Even with deficits, growth dilution is so strong that your debt ratio is falling toward equilibrium. The economy is outrunning your borrowing!`;
      } else {
        return "You're in the benign regime running deficits. Growth helps keep debt manageable.";
      }
    } else if (regime === 'benign' && dp < 0) {
      return "Double benefit! Running surpluses while growth exceeds interest. Debt is rapidly declining toward a low stable level.";
    } else if (regime === 'knife-edge') {
      return `Knife-edge case. Only your primary balance matters. Debt will ${dp > 0 ? 'rise' : 'fall'} by ${Math.abs(dp).toFixed(1)}% per year indefinitely.`;
    }
    return "Adjust the parameters to see different scenarios.";
  };

  // Get policy implications
  const getPolicyImplications = () => {
    if (regime === 'alarming' && dp > 0) {
      return {
        title: 'Policy Action Required:',
        points: [
          'Reduce deficit or switch to surplus',
          'Or wait/hope for growth to exceed interest rates',
          'Current trajectory is unsustainable'
        ]
      };
    } else if (regime === 'benign' && bStar && bStar > 0 && bStar < 250) {
      return {
        title: 'Sustainable Configuration:',
        points: [
          `You can maintain this deficit level indefinitely`,
          `Steady state debt ratio: ${bStar.toFixed(1)}%`,
          'To reduce steady state debt, decrease your deficit'
        ]
      };
    } else if (regime === 'alarming' && bStar && bStar > 0) {
      return {
        title: 'Unstable Equilibrium:',
        points: [
          'Any small shock will push you away from b*',
          'Requires continuous precise fiscal control',
          'Consider moving to benign regime (increase growth or reduce rates)'
        ]
      };
    } else {
      return {
        title: 'Current Policy Stance:',
        points: [
          `Primary ${dp > 0 ? 'deficit' : 'surplus'}: ${Math.abs(dp).toFixed(1)}%`,
          `Interest-growth differential: ${rMinusG.toFixed(1)}%`,
          'Monitor these parameters closely'
        ]
      };
    }
  };

  const regimeDisplay = getRegimeDisplay();
  const policyImplications = getPolicyImplications();

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Title */}
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Government Debt Dynamics Visualizer
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Interactive exploration of Δb = d<sup>p</sup> + (r - g)b
        </p>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Controls */}
          <div className="lg:col-span-1 space-y-4">
            {/* Parameters Panel */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                Parameters
              </h2>
              
              {/* Interest Rate Slider */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Real Interest Rate (r): <span className="text-blue-600 font-bold">{r.toFixed(1)}%</span>
                </label>
                <input
                  type="range"
                  min="-2"
                  max="8"
                  step="0.1"
                  value={r}
                  onChange={(e) => setR(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>-2%</span>
                  <span>8%</span>
                </div>
              </div>

              {/* Growth Rate Slider */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GDP Growth Rate (g): <span className="text-blue-600 font-bold">{g.toFixed(1)}%</span>
                </label>
                <input
                  type="range"
                  min="-2"
                  max="8"
                  step="0.1"
                  value={g}
                  onChange={(e) => setG(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>-2%</span>
                  <span>8%</span>
                </div>
              </div>

              {/* Primary Deficit Slider */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {dp >= 0 ? 'Primary Deficit' : 'Primary Surplus'} (d<sup>p</sup>): 
                  <span className={`font-bold ml-1 ${dp >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {dp >= 0 ? '+' : ''}{dp.toFixed(1)}%
                  </span>
                </label>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.1"
                  value={dp}
                  onChange={(e) => setDp(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>-5% (surplus)</span>
                  <span>+5% (deficit)</span>
                </div>
              </div>

              {/* Initial Debt Slider */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Initial Debt Ratio (b₀): <span className="text-blue-600 font-bold">{b0}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="5"
                  value={b0}
                  onChange={(e) => setB0(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span>200%</span>
                </div>
              </div>
            </div>

            {/* Presets Panel */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                Preset Scenarios
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(presets).map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => applyPreset(preset)}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulation Button */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <button
                onClick={runSimulation}
                disabled={isSimulating}
                className={`w-full px-6 py-3 rounded-lg font-semibold text-white transition-colors ${
                  isSimulating
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {isSimulating ? 'Simulating...' : 'Simulate Trajectory'}
              </button>
              {trajectory.length > 0 && (
                <p className="mt-2 text-sm text-gray-600 text-center">
                  Simulated {trajectory.length} periods
                </p>
              )}
            </div>

            {/* Info Button */}
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm font-medium transition-colors"
            >
              {showInfo ? 'Hide Help' : 'Help & Info'}
            </button>
          </div>

          {/* Right Column - Visualization and Analysis */}
          <div className="lg:col-span-2 space-y-4">
            {/* Phase Diagram */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Phase Diagram</h2>
              <ResponsiveContainer width="100%" height={500}>
                <ComposedChart
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <defs>
                    {/* Arrow marker definitions */}
                    <marker
                      id="arrowRight"
                      markerWidth="10"
                      markerHeight="10"
                      refX="5"
                      refY="5"
                      orient="auto"
                      markerUnits="strokeWidth"
                    >
                      <polygon points="0,2 10,5 0,8" fill={lineColor} />
                    </marker>
                    <marker
                      id="arrowLeft"
                      markerWidth="10"
                      markerHeight="10"
                      refX="5"
                      refY="5"
                      orient="auto"
                      markerUnits="strokeWidth"
                    >
                      <polygon points="10,2 0,5 10,8" fill={lineColor} />
                    </marker>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    type="number"
                    dataKey="b"
                    domain={[0, 250]}
                    label={{ value: 'Debt Ratio (b) as % of GDP', position: 'insideBottom', offset: -10 }}
                    stroke="#6b7280"
                  />
                  <YAxis
                    type="number"
                    domain={[-10, 10]}
                    label={{ value: 'Change in Debt Ratio (Δb) %', angle: -90, position: 'insideLeft' }}
                    stroke="#6b7280"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-2 border border-gray-300 rounded shadow-lg">
                            <p className="text-sm">b = {payload[0]?.payload?.b?.toFixed(1)}%</p>
                            <p className="text-sm">Δb = {payload[0]?.payload?.deltaB?.toFixed(2)}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#374151" strokeWidth={2} label="Equilibrium" />
                  
                  {/* Phase line with custom arrows */}
                  <Line
                    data={lineData}
                    type="monotone"
                    dataKey="deltaB"
                    stroke={lineColor}
                    strokeWidth={3}
                    dot={false}
                    isAnimationActive={false}
                  />

                  {/* Custom layer for arrows on the line */}
                  {arrows.map((arrow, idx) => (
                    <Line
                      key={`arrow-${idx}`}
                      data={[arrow, arrow]}
                      type="monotone"
                      dataKey="deltaB"
                      stroke="transparent"
                      strokeWidth={0}
                      dot={(props) => {
                        const { cx, cy } = props;
                        return <ArrowMarker cx={cx} cy={cy} payload={arrow} />;
                      }}
                      isAnimationActive={false}
                    />
                  ))}

                  {/* Current position */}
                  <Scatter
                    data={[{ b: b0, deltaB: deltaB0 }]}
                    fill="#3b82f6"
                    shape="star"
                  >
                    <ZAxis range={[400, 400]} />
                  </Scatter>

                  {/* Steady state marker */}
                  {bStar && bStar > 0 && bStar < 250 && (
                    <Scatter
                      data={[{ b: bStar, deltaB: 0 }]}
                      fill={lineColor}
                      shape="circle"
                    >
                      <ZAxis range={[300, 300]} />
                    </Scatter>
                  )}

                  {/* Trajectory */}
                  {trajectory.length > 0 && (
                    <Line
                      data={trajectory.map(p => ({ b: p.b, deltaB: p.deltaB }))}
                      type="monotone"
                      dataKey="deltaB"
                      stroke="#9333ea"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: '#9333ea', r: 3 }}
                      isAnimationActive={true}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
              
              <p className="text-xs text-gray-500 text-center mt-2">
                Arrows on the line show direction of debt evolution: → increasing, ← decreasing
              </p>
            </div>

            {/* Analysis Panel */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Current Situation</h2>
              
              {/* Regime indicator */}
              <div className={`${regimeDisplay.bgColor} ${regimeDisplay.textColor} border ${regimeDisplay.borderColor} rounded-lg p-4 mb-4`}>
                <div className="text-lg font-bold">
                  {regimeDisplay.title}
                </div>
                <div className="text-sm">{regimeDisplay.subtitle}</div>
              </div>

              {/* Current values */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">At b₀ = {b0}%:</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">r - g = {rMinusG.toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Δb = </span>
                    <span className={`font-bold ${deltaB0 > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {deltaB0 > 0 ? '+' : ''}{deltaB0.toFixed(2)}% per year
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Direction: </span>
                    <span className="font-bold">
                      {Math.abs(deltaB0) < 0.1 ? 'Stable' : deltaB0 > 0 ? 'Rising ↗' : 'Falling ↘'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-600">Steady State: </span>
                    <span className="font-bold">
                      {bStar && bStar > 0 && bStar < 250
                        ? `b* = ${bStar.toFixed(1)}%`
                        : 'No feasible steady state'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic explanation */}
              <div className="mb-4">
                <h3 className="font-semibold text-gray-800 mb-2">What's Happening:</h3>
                <p className="text-gray-700 leading-relaxed">
                  {getDynamicExplanation()}
                </p>
              </div>

              {/* Policy implications */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{policyImplications.title}</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {policyImplications.points.map((point, idx) => (
                    <li key={idx} className="text-sm">{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Info Panel */}
        {showInfo && (
          <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Help & Information</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">The Equation</h3>
                <p className="text-gray-700 mb-2">
                  The fundamental debt dynamics equation is:
                </p>
                <div className="bg-gray-100 p-4 rounded text-center font-mono text-lg">
                  Δb = d<sup>p</sup> + (r - g) × b
                </div>
                <p className="text-gray-700 mt-2 text-sm">
                  Where Δb is the change in the debt-to-GDP ratio, d<sup>p</sup> is the primary deficit, 
                  r is the real interest rate, g is the GDP growth rate, and b is the current debt ratio.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Parameters</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li><strong>r (Interest Rate):</strong> The real interest rate paid on government debt</li>
                  <li><strong>g (Growth Rate):</strong> The real GDP growth rate of the economy</li>
                  <li><strong>d<sup>p</sup> (Primary Deficit):</strong> Government spending minus revenue, excluding interest payments. Positive means deficit, negative means surplus.</li>
                  <li><strong>b₀ (Initial Debt):</strong> Starting debt-to-GDP ratio</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Color Coding</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center">
                    <span className="w-4 h-4 bg-red-500 rounded mr-2"></span>
                    <span><strong>Red:</strong> Alarming regime (r &gt; g) - debt dynamics are unfavorable</span>
                  </li>
                  <li className="flex items-center">
                    <span className="w-4 h-4 bg-green-500 rounded mr-2"></span>
                    <span><strong>Green:</strong> Benign regime (r &lt; g) - growth helps stabilize debt</span>
                  </li>
                  <li className="flex items-center">
                    <span className="w-4 h-4 bg-orange-500 rounded mr-2"></span>
                    <span><strong>Orange:</strong> Knife-edge (r = g) - only primary balance matters</span>
                  </li>
                  <li className="flex items-center">
                    <span className="w-4 h-4 bg-blue-500 rounded mr-2"></span>
                    <span><strong>Blue:</strong> Your current starting position</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">How to Use</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Adjust sliders to see how different parameters affect debt dynamics</li>
                  <li>Watch the phase line change color based on the r vs g relationship</li>
                  <li>Look for the steady state marker (where the line crosses Δb = 0)</li>
                  <li>Observe direction arrows to understand stability</li>
                  <li>Click "Simulate" to see debt evolve over time</li>
                  <li>Try preset scenarios to explore historical cases</li>
                </ol>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

