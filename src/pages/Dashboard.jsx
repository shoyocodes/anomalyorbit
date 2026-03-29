import { useState, useEffect } from 'react';
import Globe from '../components/Globe';
import AlertSidebar from '../components/AlertSidebar';
import StatsBar from '../components/StatsBar';
import ToastContainer, { useToastSystem } from '../components/ToastContainer';
import { SkeletonCard } from '../components/Skeleton';
import { getSatellites, getAlerts } from '../api/client';
import './Dashboard.css';

export default function Dashboard() {
    const [satellites, setSatellites] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { toasts, removeToast } = useToastSystem(alerts);

    useEffect(() => {
        async function fetchData() {
            try {
                const [satsData, alertsData] = await Promise.all([
                    getSatellites(),
                    getAlerts()
                ]);
                setSatellites(satsData);
                setAlerts(alertsData);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="dashboard animate-fade-in">
            <div className="globe-wrapper">
                <Globe satellites={satellites} />
            </div>

            <div className="globe-overlay">
                <StatsBar satellites={satellites} alerts={alerts} loading={loading} />

                <div className="dashboard-content">
                    {loading ? (
                        <div className="alert-sidebar glass-panel" style={{ width: 380, padding: '1.5rem' }}>
                            <div className="flex-col gap-3">
                                <SkeletonCard />
                                <SkeletonCard />
                                <SkeletonCard />
                            </div>
                        </div>
                    ) : (
                        <AlertSidebar alerts={alerts} loading={loading} />
                    )}
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
