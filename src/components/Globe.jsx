import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Cesium from 'cesium';
import "cesium/Build/Cesium/Widgets/widgets.css";

export default function Globe({ satellites }) {
    const containerRef = useRef(null);
    const viewerRef = useRef(null);
    const navigate = useNavigate();

    // Initialize Cesium Viewer once
    useEffect(() => {
        if (!containerRef.current || viewerRef.current) return;

        Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI0MjY0MTk1MC0yMmRhLTRlZWMtODZhMS02OGE5ZGNlNmE3MWIiLCJpZCI6MjU5LCJpYXQiOjE3MjczNjcxNzl9.wr5zSRxCRxSL_sPz8OaeOE_jzpmfUEjYegt5oE8ZRLY';

        const viewer = new Cesium.Viewer(containerRef.current, {
            timeline: false,
            animation: false,
            baseLayerPicker: false,
            navigationHelpButton: false,
            sceneModePicker: false,
            homeButton: false,
            geocoder: false,
            infoBox: false,
            fullscreenButton: false,
            selectionIndicator: true,
            creditContainer: document.createElement('div'),
        });

        viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#060a14');
        viewer.scene.globe.enableLighting = false;
        viewer.scene.screenSpaceCameraController.minimumZoomDistance = 2500000;

        // Click handler for navigation
        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction((click) => {
            const picked = viewer.scene.pick(click.position);
            if (Cesium.defined(picked) && picked.id && picked.id.noradId) {
                navigate(`/satellite/${picked.id.noradId}`);
            }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        viewerRef.current = viewer;

        return () => {
            handler.destroy();
            if (viewerRef.current && !viewerRef.current.isDestroyed()) {
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, [navigate]);

    // Update entities when satellites change
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer || viewer.isDestroyed()) return;

        viewer.entities.removeAll();

        const highRiskSats = [];

        satellites.forEach((sat) => {
            if (sat.lat == null || sat.lon == null || sat.altitude_km == null) return;

            let color = Cesium.Color.fromCssColorString('#00e68a');
            let glowColor = Cesium.Color.fromCssColorString('#00e68a').withAlpha(0.3);
            if (sat.risk_level === 'watch' || sat.risk_level === 'amber') {
                color = Cesium.Color.fromCssColorString('#ffb347');
                glowColor = Cesium.Color.fromCssColorString('#ffb347').withAlpha(0.3);
            }
            if (sat.risk_level === 'high_risk' || sat.risk_level === 'red') {
                color = Cesium.Color.fromCssColorString('#ff4d6a');
                glowColor = Cesium.Color.fromCssColorString('#ff4d6a').withAlpha(0.25);
                highRiskSats.push(sat);
            }

            const position = Cesium.Cartesian3.fromDegrees(sat.lon, sat.lat, sat.altitude_km * 1000);

            const entity = viewer.entities.add({
                position,
                name: sat.name,
                point: {
                    pixelSize: sat.risk_level === 'high_risk' ? 10 : 7,
                    color: color,
                    outlineColor: Cesium.Color.WHITE.withAlpha(0.6),
                    outlineWidth: 1,
                    disableDepthTestDistance: Number.POSITIVE_INFINITY,
                },
                label: sat.risk_level === 'high_risk' ? {
                    text: sat.name,
                    font: '11px Inter, sans-serif',
                    fillColor: Cesium.Color.WHITE.withAlpha(0.85),
                    outlineColor: Cesium.Color.BLACK,
                    outlineWidth: 2,
                    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                    pixelOffset: new Cesium.Cartesian2(0, -18),
                    disableDepthTestDistance: Number.POSITIVE_INFINITY,
                    showBackground: true,
                    backgroundColor: Cesium.Color.fromCssColorString('#060a14').withAlpha(0.7),
                    backgroundPadding: new Cesium.Cartesian2(6, 4),
                } : undefined,
            });

            // Attach noradId for click handler
            entity.noradId = sat.norad_id;
        });

        // Draw proximity lines between high-risk satellites
        for (let i = 0; i < highRiskSats.length; i++) {
            for (let j = i + 1; j < highRiskSats.length; j++) {
                const a = highRiskSats[i];
                const b = highRiskSats[j];
                const posA = Cesium.Cartesian3.fromDegrees(a.lon, a.lat, a.altitude_km * 1000);
                const posB = Cesium.Cartesian3.fromDegrees(b.lon, b.lat, b.altitude_km * 1000);

                viewer.entities.add({
                    polyline: {
                        positions: [posA, posB],
                        width: 1,
                        material: new Cesium.PolylineGlowMaterialProperty({
                            glowPower: 0.25,
                            color: Cesium.Color.fromCssColorString('#ff4d6a').withAlpha(0.15),
                        }),
                    },
                });
            }
        }
    }, [satellites]);

    return (
        <div
            ref={containerRef}
            style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, cursor: 'pointer' }}
        />
    );
}
