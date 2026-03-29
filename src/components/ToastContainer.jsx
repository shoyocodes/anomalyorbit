import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './ToastContainer.css';

export function useToastSystem(alerts) {
    const [toasts, setToasts] = useState([]);
    const [seenIds, setSeenIds] = useState(new Set());

    const addToast = useCallback((alert) => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev.slice(-4), { ...alert, toastId: id }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.toastId !== id));
        }, 6000);
    }, []);

    const removeToast = useCallback((toastId) => {
        setToasts(prev => prev.filter(t => t.toastId !== toastId));
    }, []);

    useEffect(() => {
        if (!alerts || alerts.length === 0) return;
        alerts.forEach(alert => {
            const key = `${alert.norad_id}-${alert.risk_level}`;
            if (!seenIds.has(key) && alert.risk_level === 'high_risk') {
                setSeenIds(prev => new Set([...prev, key]));
                addToast(alert);
            }
        });
    }, [alerts, seenIds, addToast]);

    return { toasts, removeToast };
}

export default function ToastContainer({ toasts, onRemove }) {
    if (toasts.length === 0) return null;

    return (
        <div className="toast-container">
            {toasts.map((toast, i) => (
                <div
                    key={toast.toastId}
                    className="toast-item glass-panel animate-fade-in"
                    style={{ animationDelay: `${i * 0.1}s` }}
                >
                    <div className="toast-icon">
                        <AlertTriangle size={18} />
                    </div>
                    <div className="toast-body">
                        <div className="toast-title">{toast.name}</div>
                        <div className="toast-desc">
                            Anomaly score: <span className="toast-score">{(toast.anomaly_score * 100).toFixed(1)}%</span>
                        </div>
                    </div>
                    <button className="toast-close" onClick={() => onRemove(toast.toastId)}>
                        <X size={14} />
                    </button>
                </div>
            ))}
        </div>
    );
}
