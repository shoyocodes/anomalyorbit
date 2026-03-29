import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function AnomalyChart({ data }) {
    if (!data || data.length === 0) return <div className="text-muted p-4 text-center">No telemetry data available</div>;

    // Format data for recharts
    const chartData = data.map(d => ({
        ...d,
        displayDate: new Date(d.date || d.epoch).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        score: d.anomaly_score,
    }));

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                        dataKey="displayDate"
                        stroke="#384e70"
                        tick={{ fill: '#556480', fontSize: 11 }}
                        interval="preserveStartEnd"
                    />
                    <YAxis stroke="#384e70" tick={{ fill: '#556480', fontSize: 11 }} domain={[0, 1]} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#0c1220', border: '1px solid #384e70', borderRadius: '8px', color: '#e8edf5' }}
                        itemStyle={{ color: '#ffb347' }}
                        labelFormatter={(label) => label}
                    />
                    <ReferenceLine y={0.6} stroke="#ff4d6a" strokeDasharray="3 3" label={{ value: 'Critical', fill: '#ff4d6a', fontSize: 10, position: 'right' }} />
                    <ReferenceLine y={0.3} stroke="#ffb347" strokeDasharray="3 3" label={{ value: 'Watch', fill: '#ffb347', fontSize: 10, position: 'right' }} />

                    <Line
                        type="monotone"
                        dataKey="score"
                        name="Anomaly Score"
                        stroke="#ffb347"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5, fill: '#ffb347', stroke: '#fff', strokeWidth: 2 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
