import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Info, Activity, Navigation, ShieldAlert, Cpu } from 'lucide-react';
import AnomalyChart from '../components/AnomalyChart';
import AltitudeChart from '../components/AltitudeChart';
import { getSatellites, getHistory } from '../api/client';
import './SatelliteDetail.css';

export default function SatelliteDetail() {
    const { id } = useParams();
    const [satellite, setSatellite] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const [satsData, historyData] = await Promise.all([
                    getSatellites(),
                    getHistory(id)
                ]);
                const sat = satsData.find(s => s.norad_id === id);
                setSatellite(sat);
                setHistory(historyData);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [id]);

    if (loading) return <div className="page-container flex justify-center items-center h-full">Loading telemetry...</div>;
    if (!satellite) return <div className="page-container">Satellite not found.</div>;

    return (
        <div className="page-container animate-fade-in satellite-detail">
            <div className="mb-4">
                <Link to="/" className="flex items-center gap-2 text-secondary hover:text-white" style={{ display: 'inline-flex', width: 'max-content' }}>
                    <ChevronLeft size={20} />
                    Back to Operations
                </Link>
            </div>

            <div className="detail-grid">
                <div className="detail-sidebar flex-col gap-4">
                    <div className="glass-panel p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h1 className="text-3xl font-bold mb-1">{satellite.name}</h1>
                                <div className="flex items-center gap-2 text-secondary mono-text mt-2">
                                    <span className="badge normal">{satellite.country}</span>
                                    NORAD: {satellite.norad_id}
                                </div>
                            </div>
                        </div>

                        <div className="status-banner" style={{
                            background: satellite.risk_level === 'high_risk' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                            border: `1px solid ${satellite.risk_level === 'high_risk' ? 'var(--color-red)' : 'var(--color-green)'}`,
                            padding: '1rem',
                            borderRadius: '8px',
                            textAlign: 'center',
                            marginTop: '1.5rem',
                            fontWeight: '700',
                            letterSpacing: '0.1em'
                        }}>
                            {satellite.risk_level === 'high_risk' ? 'CRITICAL ALERT DETECTED' : satellite.risk_level === 'watch' ? 'ELEVATED RISK LEVEL (WATCH)' : 'SYSTEM NOMINAL'}
                        </div>

                        <div className="metrics-grid mt-6">
                            <div className="metric-box">
                                <div className="metric-label flex items-center gap-2"><Navigation size={16} /> Altitude</div>
                                <div className="metric-value">{Math.round(satellite.altitude_km).toLocaleString()} <span className="text-sm text-secondary">km</span></div>
                            </div>
                            <div className="metric-box">
                                <div className="metric-label flex items-center gap-2"><Activity size={16} /> Coordinates</div>
                                <div className="metric-value">{satellite.lat.toFixed(2)}°, {satellite.lon.toFixed(2)}°</div>
                            </div>
                            <div className="metric-box highlight">
                                <div className="metric-label flex items-center gap-2"><ShieldAlert size={16} /> Anomaly Score</div>
                                <div className="metric-value" style={{ color: satellite.risk_level === 'high_risk' ? 'var(--color-red)' : 'var(--color-amber)' }}>{(satellite.anomaly_score * 100).toFixed(1)}%</div>
                            </div>
                            <div className="metric-box">
                                <div className="metric-label flex items-center gap-2"><Cpu size={16} /> Compute Node</div>
                                <div className="metric-value text-green" style={{ color: 'var(--color-green)' }}>Online</div>
                            </div>
                        </div>

                        <div className="info-text mt-6 text-sm text-muted line-height-relaxed">
                            <Info size={16} className="inline mr-1" /> Isolation Forest model scoring implies continuous multi-dimensional evaluation of recent delta maneuvers. Current confidence bound: ±0.03.
                        </div>
                    </div>
                </div>

                <div className="detail-main flex-col gap-6">
                    <div className="glass-panel p-6">
                        <h2 className="text-xl mb-4 flex items-center gap-2" style={{ color: '#fff' }}><Activity className="text-amber" style={{ color: 'var(--color-amber)' }} /> Anomaly Score Profile</h2>
                        <AnomalyChart data={history} />
                    </div>

                    <div className="glass-panel p-6">
                        <h2 className="text-xl mb-4 flex items-center gap-2" style={{ color: '#fff' }}><Navigation className="text-highlight" style={{ color: 'var(--border-highlight)' }} /> Orbital Altitude History</h2>
                        <AltitudeChart data={history} />
                    </div>
                </div>
            </div>
        </div>
    );
}
