import { Activity, ShieldCheck, Orbit, Crosshair } from 'lucide-react';
import './About.css';

export default function About() {
    return (
        <div className="page-container animate-fade-in about-page">
            <div className="about-header text-center mb-12">
                <h1 className="text-4xl font-bold mb-4 flex justify-center items-center gap-3">
                    <Orbit size={40} className="text-highlight" style={{ color: 'var(--border-highlight)' }} />
                    System Overview
                </h1>
                <p className="text-xl text-secondary max-w-2xl mx-auto">
                    AnomalyOrbit provides real-time tracking and predictive threat detection
                    for over 37,000 artificial objects in Earth's orbit.
                </p>
            </div>

            <div className="about-grid">
                <div className="glass-panel p-8">
                    <div className="flex items-center gap-3 mb-4">
                        <Orbit size={24} className="text-highlight" style={{ color: 'var(--border-highlight)' }} />
                        <h2 className="text-2xl font-bold">What is a TLE?</h2>
                    </div>
                    <p className="text-muted text-lg line-height-relaxed mb-4">
                        A Two-Line Element set (TLE) is a data format encoding a list of orbital elements
                        of an Earth-orbiting object for a given point in time. Our system continuous digests TLE
                        updates from the Space-Track.org catalog to construct high-fidelity trajectories and
                        extrapolate orbital decay or deliberate maneuvers dynamically.
                    </p>
                </div>

                <div className="glass-panel p-8">
                    <div className="flex items-center gap-3 mb-4">
                        <Activity size={24} className="text-amber" style={{ color: 'var(--color-amber)' }} />
                        <h2 className="text-2xl font-bold">How our model works</h2>
                    </div>
                    <p className="text-muted text-lg line-height-relaxed mb-4">
                        We employ an multi-dimensional <strong>Isolation Forest</strong> algorithm over delta metrics
                        computed between sequential TLE epochs. By tracking variations in Mean Motion, Inclination,
                        Eccentricity, and RAAN, the model inherently targets unusual, non-Newtonian discrepancies.
                        Because Isolation Forests efficiently map outliers in high-dimensional feature spaces,
                        rapid maneuvers trigger immediate flag conditions.
                    </p>
                </div>

                <div className="glass-panel p-8 grid-span-2">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <ShieldCheck size={24} className="text-green" style={{ color: 'var(--color-green)' }} />
                        Risk Levels Explained
                    </h2>
                    <div className="risk-grid">
                        <div className="risk-card normal">
                            <div className="badge normal mb-2">NOMINAL</div>
                            <p className="text-sm text-secondary">Object follows expected atmospheric drag profile. Variations within ±0.15% limits.</p>
                        </div>
                        <div className="risk-card watch">
                            <div className="badge watch mb-2">WATCH</div>
                            <p className="text-sm text-secondary">Algorithm detects minor unexplained deltas requiring closer surveillance.</p>
                        </div>
                        <div className="risk-card critical">
                            <div className="badge high_risk glass-pulse mb-2">CRITICAL</div>
                            <p className="text-sm text-secondary">High-confidence detection point of an autonomous maneuver or rapid unscheduled disassembly.</p>
                        </div>
                    </div>
                </div>

                <div className="glass-panel p-8 grid-span-2">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Crosshair size={24} className="text-red" style={{ color: 'var(--color-red)' }} />
                        Historical Captures
                    </h2>
                    <div className="casestudy-grid">
                        <div className="casestudy-card">
                            <span className="mono-text block text-sm text-amber mb-1" style={{ color: 'var(--color-amber)' }}>NORAD 49494</span>
                            <h3 className="font-bold text-lg mb-2">Compass G2 (SJ-21)</h3>
                            <p className="text-sm text-muted"><strong>Jan 2022:</strong> Significant orbit raising maneuver detected moving object into graveyard orbit.</p>
                        </div>
                        <div className="casestudy-card">
                            <span className="mono-text block text-sm text-amber mb-1" style={{ color: 'var(--color-amber)' }}>NORAD 48903</span>
                            <h3 className="font-bold text-lg mb-2">COSMOS-2553</h3>
                            <p className="text-sm text-muted"><strong>Feb 2022:</strong> Sudden inclination shift suggesting proximity testing protocols.</p>
                        </div>
                        <div className="casestudy-card">
                            <span className="mono-text block text-sm text-amber mb-1" style={{ color: 'var(--color-amber)' }}>NORAD 40258</span>
                            <h3 className="font-bold text-lg mb-2">LUCH (Olymp)</h3>
                            <p className="text-sm text-muted"><strong>Sep 2015:</strong> Documented GEO drifts intercepting Intelsat communication arrays.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
