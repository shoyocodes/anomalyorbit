import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://anomalyorbit-production.up.railway.app';
const USE_MOCK = !API_URL; // If no backend URL configured, always use mock data

const api = axios.create({
  baseURL: API_URL,
});

// === 20+ Mock Satellites with varied risk levels ===
const MOCK_SATELLITES = [
  { norad_id: "49494", name: "SJ-21 (Compass G2)", lat: 0.1, lon: 105.3, altitude_km: 35786, anomaly_score: 0.94, risk_level: "high_risk", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "48903", name: "COSMOS-2553", lat: 62.8, lon: 40.2, altitude_km: 410, anomaly_score: 0.72, risk_level: "high_risk", country: "CIS", timestamp: new Date().toISOString() },
  { norad_id: "25544", name: "ISS (ZARYA)", lat: 28.5, lon: -80.6, altitude_km: 408, anomaly_score: 0.08, risk_level: "normal", country: "ISS", timestamp: new Date().toISOString() },
  { norad_id: "44713", name: "STARLINK-1007", lat: 52.0, lon: -122.4, altitude_km: 550, anomaly_score: 0.42, risk_level: "watch", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "40019", name: "TDRS 12", lat: -0.2, lon: -41.0, altitude_km: 35780, anomaly_score: 0.05, risk_level: "normal", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "40258", name: "LUCH (Olymp)", lat: 0.05, lon: 24.5, altitude_km: 35790, anomaly_score: 0.81, risk_level: "high_risk", country: "CIS", timestamp: new Date().toISOString() },
  { norad_id: "43039", name: "GSAT-17", lat: 0.1, lon: 93.5, altitude_km: 35785, anomaly_score: 0.12, risk_level: "normal", country: "IND", timestamp: new Date().toISOString() },
  { norad_id: "41866", name: "TIANLIAN 1-04", lat: 0.0, lon: 80.2, altitude_km: 35788, anomaly_score: 0.35, risk_level: "watch", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "28868", name: "FENGYUN 1C DEB", lat: 35.2, lon: 112.8, altitude_km: 850, anomaly_score: 0.55, risk_level: "watch", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "36516", name: "YAOGAN 9A", lat: 63.4, lon: 78.1, altitude_km: 1100, anomaly_score: 0.47, risk_level: "watch", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "25338", name: "NOAA 15", lat: -14.3, lon: -165.7, altitude_km: 808, anomaly_score: 0.11, risk_level: "normal", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "27424", name: "AQUA", lat: -22.5, lon: 45.2, altitude_km: 705, anomaly_score: 0.06, risk_level: "normal", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "33591", name: "NOAA 19", lat: 45.8, lon: -95.3, altitude_km: 854, anomaly_score: 0.09, risk_level: "normal", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "39084", name: "YAOGAN 15", lat: 97.4, lon: 120.0, altitude_km: 1200, anomaly_score: 0.38, risk_level: "watch", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "41858", name: "BEIDOU 3 M1", lat: 55.0, lon: 115.0, altitude_km: 21528, anomaly_score: 0.14, risk_level: "normal", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "37348", name: "TIANGONG 1 DEB", lat: 42.8, lon: 87.5, altitude_km: 330, anomaly_score: 0.62, risk_level: "high_risk", country: "PRC", timestamp: new Date().toISOString() },
  { norad_id: "43286", name: "NAVSTAR 78 (GPS)", lat: 38.2, lon: -105.0, altitude_km: 20200, anomaly_score: 0.04, risk_level: "normal", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "29107", name: "METEOSAT-9", lat: 0.0, lon: 9.5, altitude_km: 35786, anomaly_score: 0.07, risk_level: "normal", country: "FR", timestamp: new Date().toISOString() },
  { norad_id: "26536", name: "ENVISAT", lat: -70.2, lon: 12.3, altitude_km: 767, anomaly_score: 0.52, risk_level: "watch", country: "ESA", timestamp: new Date().toISOString() },
  { norad_id: "44874", name: "STARLINK-1130", lat: 10.5, lon: -50.0, altitude_km: 550, anomaly_score: 0.03, risk_level: "normal", country: "US", timestamp: new Date().toISOString() },
  { norad_id: "38771", name: "COSMOS-2491", lat: 65.0, lon: 65.5, altitude_km: 19140, anomaly_score: 0.68, risk_level: "high_risk", country: "CIS", timestamp: new Date().toISOString() },
  { norad_id: "41765", name: "HIMAWARI 9", lat: 0.0, lon: 140.7, altitude_km: 35790, anomaly_score: 0.10, risk_level: "normal", country: "JPN", timestamp: new Date().toISOString() },
];

const MOCK_ALERTS = MOCK_SATELLITES.filter(s => s.risk_level === 'high_risk');

const MOCK_HISTORY = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(2021, 6, 1);
  date.setDate(date.getDate() + i * 4);
  const isSpike = i > 45;
  return {
    date: date.toISOString(),
    epoch: date.toISOString(),
    mean_motion: 1.0027 + (isSpike ? 0.045 * Math.random() : 0.001 * Math.random()),
    altitude_km: 35786 - (isSpike ? 40 + Math.random() * 20 : Math.random() * 5),
    anomaly_score: isSpike ? 0.7 + Math.random() * 0.25 : 0.02 + Math.random() * 0.08,
  };
});

export const getSatellites = async () => {
  if (USE_MOCK) return MOCK_SATELLITES;
  try {
    const res = await api.get('/api/satellites');
    return res.data.map(item => ({
      ...item,
      timestamp: item.epoch || new Date().toISOString()
    }));
  } catch (error) {
    console.warn("Using mock satellites data");
    return MOCK_SATELLITES;
  }
};

export const getAlerts = async () => {
  if (USE_MOCK) return MOCK_ALERTS;
  try {
    const res = await api.get('/api/alerts');
    return res.data.map(item => ({
      ...item,
      timestamp: item.epoch || new Date().toISOString()
    }));
  } catch (error) {
    console.warn("Using mock alerts data");
    return MOCK_ALERTS;
  }
};

export const getHistory = async (id) => {
  if (USE_MOCK) return MOCK_HISTORY;
  try {
    const res = await api.get(`/api/satellites/${id}/history`);
    if (res.data && res.data.history) {
      return res.data.history.map(item => ({
        ...item,
        date: item.epoch || new Date().toISOString()
      }));
    }
    return [];
  } catch (error) {
    console.warn("Using mock history data");
    return MOCK_HISTORY;
  }
};

