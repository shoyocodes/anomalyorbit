import './Skeleton.css';

export function SkeletonLine({ width = '100%', height = '14px' }) {
    return <div className="skeleton-line" style={{ width, height }} />;
}

export function SkeletonCard() {
    return (
        <div className="skeleton-card glass-panel">
            <SkeletonLine width="40%" height="10px" />
            <SkeletonLine width="70%" height="16px" />
            <div className="skeleton-row">
                <SkeletonLine width="50%" height="12px" />
                <SkeletonLine width="30%" height="20px" />
            </div>
            <SkeletonLine width="60%" height="10px" />
        </div>
    );
}

export function SkeletonTable({ rows = 5 }) {
    return (
        <div className="skeleton-table glass-panel">
            <div className="skeleton-table-header">
                {[1, 2, 3, 4, 5].map(i => <SkeletonLine key={i} width={`${60 + Math.random() * 30}%`} height="10px" />)}
            </div>
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="skeleton-table-row">
                    {[1, 2, 3, 4, 5].map(j => <SkeletonLine key={j} width={`${40 + Math.random() * 50}%`} height="14px" />)}
                </div>
            ))}
        </div>
    );
}
