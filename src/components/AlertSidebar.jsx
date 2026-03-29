import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronRight, Activity } from 'lucide-react';
import './AlertSidebar.css';

export default function AlertSidebar({ alerts, loading }) {
    if (loading) return null;

    return (
        <aside className="alert-sidebar glass-panel">
            <div className="sidebar-header flex justify-between items-center">
                <h2 className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-red" style={{ color: 'var(--color-red)' }} />
                    Critical Alerts
                </h2>
                <span className="badge high_risk glass-pulse">{alerts.length} Active</span>
            </div>

            <div className="alerts-list">
                {alerts.length === 0 ? (
                    <div className="no-alerts text-muted flex items-center justify-center p-4">No high-risk objects detected</div>
                ) : (
                    alerts.slice(0, 5).map(alert => (
                        <Link key={alert.norad_id} to={`/satellite/${alert.norad_id}`} className="alert-card">
                            <div className="alert-card-header flex justify-between items-center">
                                <span className="mono-text text-muted">{alert.norad_id}</span>
                                <span className="text-xs text-secondary">{new Date(alert.timestamp || Date.now()).toLocaleTimeString()}</span>
                            </div>
                            <div className="alert-card-body">
                                <h3 className="alert-name">{alert.name}</h3>
                                <div className="alert-metrics flex justify-between items-center">
                                    <span className="text-sm text-secondary">Anomaly Score:</span>
                                    <span className="score-value glow-text mono-text text-red" style={{ color: 'var(--color-red)' }}>
                                        {(alert.anomaly_score * 100).toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                            <div className="alert-card-footer flex justify-between items-center text-sm">
                                <span className="text-secondary flex items-center gap-1"><Activity size={14} /> Tracking active</span>
                                <ChevronRight size={16} className="text-secondary" />
                            </div>
                        </Link>
                    ))
                )}
            </div>

            {alerts.length > 5 && (
                <Link to="/alerts" className="view-all-link">
                    View all {alerts.length} alerts
                </Link>
            )}
        </aside>
    );
}
