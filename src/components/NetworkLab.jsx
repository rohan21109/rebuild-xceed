import React, { useMemo, useState } from 'react';
import { RotateCcw, Activity } from 'lucide-react';

/**
 * Interactive T-Network Two-Port Parameter Calculator & Live Schematic.
 * Directly grounded in the real course material (Two-Port Networks 30 9 26.pptx).
 */
export default function NetworkLab() {
  const [z1, setZ1] = useState(50);
  const [z2, setZ2] = useState(50);
  const [z3, setZ3] = useState(100);
  const [v1, setV1] = useState(10);
  const [zl, setZl] = useState(150);

  const calc = useMemo(() => {
    const z11 = z1 + z3;
    const z12 = z3;
    const z21 = z3;
    const z22 = z2 + z3;

    // ABCD parameters for a T-network
    const A = 1 + z1 / z3;
    const B = z1 + z2 + (z1 * z2) / z3;
    const C = 1 / z3;
    const D = 1 + z2 / z3;
    const det = A * D - B * C;

    // Loaded voltage transfer V2/V1 across load ZL
    const zIn = z1 + (z3 * (z2 + zl)) / (z3 + z2 + zl);
    const i1 = v1 / zIn;
    const vNode = v1 - i1 * z1;
    const v2 = vNode * (zl / (z2 + zl));
    const gain = v2 / v1;

    // Curve points for V2/V1 vs load ZL (10 to 500 Ohms)
    const points = [];
    for (let i = 0; i <= 24; i++) {
      const rLoad = 10 + (490 * i) / 24;
      const zInP = z1 + (z3 * (z2 + rLoad)) / (z3 + z2 + rLoad);
      const vNodeP = v1 - (v1 / zInP) * z1;
      const v2P = vNodeP * (rLoad / (z2 + rLoad));
      const gP = Math.min(Math.max(v2P / v1, 0), 1);
      const x = 36 + (i / 24) * 288;
      const y = 118 - gP * 92;
      points.push({ x, y, rLoad, gP });
    }
    const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const currentX = 36 + ((zl - 10) / 490) * 288;
    const currentY = 118 - Math.min(Math.max(gain, 0), 1) * 92;

    return {
      z11,
      z12,
      z21,
      z22,
      A,
      B,
      C,
      D,
      det,
      zIn,
      i1,
      v2,
      gain,
      polyline,
      currentX,
      currentY,
    };
  }, [z1, z2, z3, v1, zl]);

  const resetValues = () => {
    setZ1(50);
    setZ2(50);
    setZ3(100);
    setV1(10);
    setZl(150);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">Two-Port Network Lab</h2>
          <p className="post-time" style={{ marginTop: '0.25rem' }}>
            Interactive T-network simulator linked to your CY-202 lecture slides.
          </p>
        </div>
        <button type="button" className="btn-outline" onClick={resetValues}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset defaults
        </button>
      </div>

      <div className="surface-card card-pad">
        <div className="lab-grid">
          {/* Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="sl-z1">Series impedance Z1</label>
                <span className="mono-value">{z1} Ω</span>
              </div>
              <input id="sl-z1" type="range" min="10" max="250" value={z1} onChange={(e) => setZ1(Number(e.target.value))} />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="sl-z2">Series impedance Z2</label>
                <span className="mono-value">{z2} Ω</span>
              </div>
              <input id="sl-z2" type="range" min="10" max="250" value={z2} onChange={(e) => setZ2(Number(e.target.value))} />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="sl-z3">Shunt impedance Z3</label>
                <span className="mono-value">{z3} Ω</span>
              </div>
              <input id="sl-z3" type="range" min="20" max="300" value={z3} onChange={(e) => setZ3(Number(e.target.value))} />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="sl-v1">Input voltage V1</label>
                <span className="mono-value">{v1} V</span>
              </div>
              <input id="sl-v1" type="range" min="1" max="50" value={v1} onChange={(e) => setV1(Number(e.target.value))} />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="sl-zl">Load resistance ZL</label>
                <span className="mono-value">{zl} Ω</span>
              </div>
              <input id="sl-zl" type="range" min="10" max="500" value={zl} onChange={(e) => setZl(Number(e.target.value))} />
            </div>
          </div>

          {/* Live Schematic & Transfer Plot */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="schematic-wrap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span className="matrix-key">LIVE T-NETWORK SCHEMATIC</span>
                <span className="mono-tag">AD - BC = {calc.det.toFixed(2)}</span>
              </div>
              <svg viewBox="0 0 360 150" width="100%" role="img" aria-label="T-network schematic with Z1, Z2, Z3, and load ZL">
                <line x1="24" y1="45" x2="72" y2="45" stroke="currentColor" strokeWidth="2" />
                <rect x="72" y="33" width="60" height="24" rx="4" fill="var(--accent-gold-soft)" stroke="#C89B3C" strokeWidth="2" />
                <text x="102" y="49" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono" fontWeight="600" fill="var(--accent-gold-ink)">Z1 {z1}Ω</text>

                <line x1="132" y1="45" x2="212" y2="45" stroke="currentColor" strokeWidth="2" />
                <circle cx="172" cy="45" r="4" fill="#C89B3C" />

                <rect x="212" y="33" width="60" height="24" rx="4" fill="var(--accent-gold-soft)" stroke="#C89B3C" strokeWidth="2" />
                <text x="242" y="49" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono" fontWeight="600" fill="var(--accent-gold-ink)">Z2 {z2}Ω</text>

                <line x1="272" y1="45" x2="318" y2="45" stroke="currentColor" strokeWidth="2" />
                {/* Shunt Z3 */}
                <line x1="172" y1="45" x2="172" y2="66" stroke="currentColor" strokeWidth="2" />
                <rect x="142" y="66" width="60" height="44" rx="4" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1.8" />
                <text x="172" y="85" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono" fontWeight="600" fill="currentColor">Z3</text>
                <text x="172" y="100" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fill="var(--ink-muted)">{z3}Ω</text>
                <line x1="172" y1="110" x2="172" y2="128" stroke="currentColor" strokeWidth="2" />

                {/* Load ZL */}
                <line x1="318" y1="45" x2="318" y2="66" stroke="currentColor" strokeWidth="2" />
                <rect x="296" y="66" width="44" height="44" rx="4" fill="var(--emerald-soft)" stroke="var(--emerald)" strokeWidth="1.8" />
                <text x="318" y="85" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="var(--emerald)">ZL</text>
                <text x="318" y="100" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--emerald)">{zl}Ω</text>
                <line x1="318" y1="110" x2="318" y2="128" stroke="currentColor" strokeWidth="2" />

                {/* Ground return rail */}
                <line x1="24" y1="128" x2="318" y2="128" stroke="currentColor" strokeWidth="2" />
                <circle cx="24" cy="45" r="3.5" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2" />
                <circle cx="24" cy="128" r="3.5" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="2" />
                <text x="18" y="90" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono" fontWeight="600" fill="currentColor">{v1}V</text>
              </svg>
            </div>

            <div className="schematic-wrap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span className="matrix-key" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Activity size={13} aria-hidden="true" />
                  VOLTAGE GAIN (V2 / V1) VS. LOAD ZL
                </span>
                <span className="mono-value" style={{ fontSize: '0.82rem' }}>{calc.gain.toFixed(3)}</span>
              </div>
              <svg viewBox="0 0 340 142" width="100%" role="img" aria-label="Voltage gain versus load resistance curve">
                <line x1="36" y1="26" x2="36" y2="118" stroke="var(--border-strong)" strokeWidth="1.2" />
                <line x1="36" y1="118" x2="324" y2="118" stroke="var(--border-strong)" strokeWidth="1.2" />
                <text x="28" y="30" textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--ink-muted)">1.0</text>
                <text x="28" y="75" textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--ink-muted)">0.5</text>
                <text x="28" y="121" textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--ink-muted)">0</text>
                <text x="36" y="134" textAnchor="start" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--ink-muted)">10Ω</text>
                <text x="324" y="134" textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono" fill="var(--ink-muted)">500Ω</text>
                <polyline fill="none" stroke="#C89B3C" strokeWidth="2.5" points={calc.polyline} />
                <circle cx={calc.currentX} cy={calc.currentY} r="5" fill="#142642" stroke="#C89B3C" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>

        {/* Computed Parameter Matrices */}
        <div style={{ marginTop: '1.35rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.92rem', fontWeight: 700 }}>Computed Z &amp; ABCD Parameters</h3>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))' }}>
            <div className="matrix-cell"><span className="matrix-key">Z11</span><span className="matrix-val">{calc.z11.toFixed(1)} Ω</span></div>
            <div className="matrix-cell"><span className="matrix-key">Z12 = Z21</span><span className="matrix-val">{calc.z12.toFixed(1)} Ω</span></div>
            <div className="matrix-cell"><span className="matrix-key">Z22</span><span className="matrix-val">{calc.z22.toFixed(1)} Ω</span></div>
            <div className="matrix-cell"><span className="matrix-key">A / D</span><span className="matrix-val">{calc.A.toFixed(2)} / {calc.D.toFixed(2)}</span></div>
            <div className="matrix-cell"><span className="matrix-key">B (Ω)</span><span className="matrix-val">{calc.B.toFixed(1)}</span></div>
            <div className="matrix-cell"><span className="matrix-key">C (S)</span><span className="matrix-val">{calc.C.toFixed(4)}</span></div>
            <div className="matrix-cell"><span className="matrix-key">Zin (loaded)</span><span className="matrix-val">{calc.zIn.toFixed(1)} Ω</span></div>
            <div className="matrix-cell"><span className="matrix-key">V2 output</span><span className="matrix-val">{calc.v2.toFixed(2)} V</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
