import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AltitudeChart({ data }) {
    if (!data || data.length === 0) return <div className="text-muted p-4 text-center">No altitude data available</div>;

    // Format data
    const chartData = data.map(d => ({
        ...d,
        displayDate: new Date(d.date || d.epoch).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        alt: d.altitude_km,
    }));

    const minAlt = Math.min(...chartData.map(d => d.alt));
    const maxAlt = Math.max(...chartData.map(d => d.alt));
    const padding = (maxAlt - minAlt) * 0.15 || 10;

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorAltitude" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00c8ff" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#00c8ff" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                        dataKey="displayDate"
                        stroke="#384e70"
                        tick={{ fill: '#556480', fontSize: 11 }}
                        interval="preserveStartEnd"
                    />
                    <YAxis
                        stroke="#384e70"
                        tick={{ fill: '#556480', fontSize: 11 }}
                        domain={[minAlt - padding, maxAlt + padding]}
                        tickFormatter={(tick) => `${Math.round(tick)} km`}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#0c1220', border: '1px solid #384e70', borderRadius: '8px', color: '#e8edf5' }}
                        itemStyle={{ color: '#00c8ff' }}
                        labelFormatter={(label) => label}
                        formatter={(value) => [`${Math.round(value).toLocaleString()} km`, 'Altitude']}
                    />
                    <Area
                        type="monotone"
                        dataKey="alt"
                        name="Altitude (km)"
                        stroke="#00c8ff"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorAltitude)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
