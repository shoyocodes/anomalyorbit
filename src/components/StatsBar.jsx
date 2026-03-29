import { useState, useEffect, useRef } from 'react';
import { Satellite, ShieldAlert, Clock, Activity } from 'lucide-react';
import './StatsBar.css';

// Animated counter hook
function useAnimatedCount(target, duration = 1200) {
    const [count, setCount] = useState(0);
    const prevTarget = useRef(0);

    useEffect(() => {
        if (target === prevTarget.current) return;
        const start = prevTarget.current;
        const diff = target - start;
        const startTime = performance.now();

        function animate(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(start + diff * eased));
            if (progress < 1) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
        prevTarget.current = target;
    }, [target, duration]);

    return count;
}

export default function StatsBar({ satellites, alerts, loading }) {
    const satCount = useAnimatedCount(loading ? 0 : satellites.length);
    const alertCount = useAnimatedCount(loading ? 0 : alerts.length);
    const watchCount = useAnimatedCount(loading ? 0 : satellites.filter(s => s.risk_level === 'watch').length);

    if (loading) {
        return (
            <div className="stats-bar glass-panel">
                <div className="stat-item">
                    <div className="stat-pulse"></div>
                    <span className="text-muted text-sm">Initializing telemetry feed...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="stats-bar glass-panel">
            <div className="stat-item">
                <Satellite size={18} style={{ color: '#00c8ff' }} />
                <span className="stat-number cyan">{satCount.toLocaleString()}</span>
                <span className="stat-label">objects tracked</span>
            </div>

            <div className="stat-divider"></div>

            <div className="stat-item">
                <ShieldAlert size={18} style={{ color: '#ff4d6a' }} />
                <span className="stat-number red">{alertCount}</span>
                <span className="stat-label">critical</span>
            </div>

            <div className="stat-divider"></div>

            <div className="stat-item">
                <Activity size={18} style={{ color: '#ffb347' }} />
                <span className="stat-number amber">{watchCount}</span>
                <span className="stat-label">watch list</span>
            </div>

            <div className="stat-divider"></div>

            <div className="stat-item">
                <Clock size={16} style={{ color: '#556480' }} />
                <span className="stat-label">System: <span className="status-live">LIVE</span></span>
            </div>
        </div>
    );
}
