import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Search, AlertTriangle, Download } from 'lucide-react';
import { getAlerts, getSatellites } from '../api/client';
import { SkeletonTable } from '../components/Skeleton';
import './Alerts.css';

function exportToCSV(data) {
    const headers = ['NORAD ID', 'Object Name', 'Country', 'Risk Level', 'Anomaly Score', 'Detection Time'];
    const rows = data.map(a => [
        a.norad_id,
        a.name,
        a.country || 'N/A',
        a.risk_level,
        (a.anomaly_score * 100).toFixed(1) + '%',
        new Date(a.timestamp || Date.now()).toLocaleString()
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anomalyorbit_alerts_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

export default function Alerts() {
    const [alerts, setAlerts] = useState([]);
    const [allSats, setAllSats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [riskFilter, setRiskFilter] = useState('all');

    useEffect(() => {
        async function fetchAlerts() {
            try {
                const [alertData, satData] = await Promise.all([getAlerts(), getSatellites()]);
                setAlerts(alertData);
                const watchAndHigh = satData.filter(s => s.risk_level === 'high_risk' || s.risk_level === 'watch');
                setAllSats(watchAndHigh);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchAlerts();
    }, []);

    const displayData = riskFilter === 'all' ? allSats : allSats.filter(s => s.risk_level === riskFilter);

    const filtered = useMemo(() => {
        if (!search.trim()) return displayData;
        const q = search.toLowerCase();
        return displayData.filter(a =>
            a.norad_id.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            (a.country && a.country.toLowerCase().includes(q))
        );
    }, [displayData, search]);

    const filterOptions = ['all', 'high_risk', 'watch'];

    return (
        <div className="page-container animate-fade-in alerts-page">
            <div className="alerts-header flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                        <ShieldAlert size={28} style={{ color: '#ff4d6a' }} />
                        Anomaly Log
                    </h1>
                    <p className="text-secondary">System-wide detection log of suspicious maneuver behavior.</p>
                </div>

                <div className="alerts-controls flex gap-3">
                    <div className="search-box glass-panel flex items-center gap-2">
                        <Search size={16} className="text-muted" />
                        <input
                            type="text"
                            placeholder="Search NORAD ID, name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="search-input"
                        />
                    </div>
                    <div className="filter-tabs flex gap-1">
                        {filterOptions.map(opt => (
                            <button
                                key={opt}
                                className={`filter-tab ${riskFilter === opt ? 'active' : ''}`}
                                onClick={() => setRiskFilter(opt)}
                            >
                                {opt === 'all' ? 'All' : opt === 'high_risk' ? 'Critical' : 'Watch'}
                            </button>
                        ))}
                    </div>
                    <button className="export-btn" onClick={() => exportToCSV(filtered)} title="Export to CSV">
                        <Download size={16} />
                        <span>CSV</span>
                    </button>
                </div>
            </div>

            {loading ? (
                <SkeletonTable rows={6} />
            ) : filtered.length === 0 ? (
                <div className="glass-panel p-8 text-center">
                    <AlertTriangle size={36} style={{ display: 'block', margin: '0 auto 1rem', color: '#556480' }} />
                    <p className="text-muted">No anomalies match "{search || riskFilter}".</p>
                </div>
            ) : (
                <div className="glass-panel alerts-table-container">
                    <table className="alerts-table">
                        <thead>
                            <tr>
                                <th>NORAD ID</th>
                                <th>Object Name</th>
                                <th>Country</th>
                                <th>Detection Time</th>
                                <th>Risk Level</th>
                                <th className="text-right">Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(alert => (
                                <tr key={alert.norad_id}>
                                    <td className="mono-text">
                                        <Link to={`/satellite/${alert.norad_id}`} className="id-link">
                                            {alert.norad_id}
                                        </Link>
                                    </td>
                                    <td className="font-semibold">{alert.name}</td>
                                    <td><span className="badge normal">{alert.country}</span></td>
                                    <td className="text-muted text-sm">{new Date(alert.timestamp || Date.now()).toLocaleString()}</td>
                                    <td>
                                        <span className={`badge ${alert.risk_level}`}>
                                            {alert.risk_level === 'high_risk' ? 'CRITICAL' : 'WATCH'}
                                        </span>
                                    </td>
                                    <td className="text-right font-mono font-bold" style={{ color: alert.risk_level === 'high_risk' ? '#ff4d6a' : '#ffb347' }}>
                                        {(alert.anomaly_score * 100).toFixed(1)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
