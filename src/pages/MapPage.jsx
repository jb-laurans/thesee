import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSave } from '../hooks/useSave.js';
import { MAP_POINTS } from '../data/mapPoints.js';

const TYPE_COLORS = { port: '#85B7EB', city: '#C4A882', mystery: '#a855f7', shipwreck: '#F0997B' };
const TYPE_LABELS = { port: '⚓ Port', city: '🏙 Ville', mystery: '✦ Mystère', shipwreck: '💀 Épave' };

export default function MapPage() {
  const { slotId } = useParams();
  const { saveData, addMapPoint, addMapLine } = useSave(slotId);
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef([]);
  const [isAddingPoint, setIsAddingPoint] = useState(false);
  const [pendingPoint, setPendingPoint] = useState(null);
  const [form, setForm] = useState({ label: '', type: 'port', note: '' });
  const [userPoints, setUserPoints] = useState([]);
  const [popup, setPopup] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (saveData) {
      setUserPoints(saveData.mapPoints || []);
    }
  }, [saveData]);

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    // Dynamically import leaflet
    import('leaflet').then(L => {
      const map = L.map(mapRef.current, {
        center: [30, -20],
        zoom: 3,
        zoomControl: true,
        attributionControl: false
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '©OpenStreetMap ©CartoDB',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);

      leafletMap.current = map;
      setMapReady(true);

      map.on('click', (e) => {
        if (isAddingPoint) {
          setPendingPoint({ lat: e.latlng.lat, lng: e.latlng.lng });
        }
      });
    });

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!leafletMap.current || !mapReady) return;
    const map = leafletMap.current;

    // Handle click for adding points
    const clickHandler = (e) => {
      if (isAddingPoint) {
        setPendingPoint({ lat: e.latlng.lat, lng: e.latlng.lng });
        setIsAddingPoint(false);
      }
    };
    map.on('click', clickHandler);
    return () => map.off('click', clickHandler);
  }, [isAddingPoint, mapReady]);

  useEffect(() => {
    if (!leafletMap.current || !mapReady) return;
    const L = window.L;
    if (!L) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const allPoints = [...MAP_POINTS, ...userPoints];

    allPoints.forEach(point => {
      const color = TYPE_COLORS[point.type] || '#888';
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:12px;height:12px;border-radius:50%;background:${color};border:2px solid ${color};box-shadow:0 0 8px ${color}40;cursor:pointer;transition:transform 0.2s"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      });
      const marker = L.marker([point.lat, point.lng], { icon })
        .addTo(leafletMap.current)
        .on('click', () => setPopup(point));
      markersRef.current.push(marker);
    });
  }, [mapReady, userPoints]);

  // Need to load Leaflet globally for useEffect
  useEffect(() => {
    if (window.L) return;
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    document.head.appendChild(script);
  }, []);

  const handleAddPoint = () => {
    if (!pendingPoint || !form.label) return;
    const newPoint = {
      id: `user-${Date.now()}`,
      lat: pendingPoint.lat,
      lng: pendingPoint.lng,
      label: form.label,
      type: form.type,
      note: form.note,
      chapter: 0,
      isUserAdded: true
    };
    addMapPoint(newPoint);
    setUserPoints(prev => [...prev, newPoint]);
    setPendingPoint(null);
    setForm({ label: '', type: 'port', note: '' });
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div style={{ height: '100vh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        flexShrink: 0, height: 56, display: 'flex', alignItems: 'center',
        gap: 12, padding: '0 16px',
        borderBottom: '1px solid var(--color-border)',
        background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(8px)',
        zIndex: 1000, position: 'relative'
      }}>
        <Link to={`/reader/${slotId}`} style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
          background: 'transparent', border: '1px solid var(--color-border)',
          borderRadius: 8, color: 'var(--color-text-secondary)', textDecoration: 'none',
          fontFamily: 'var(--font-ui)', fontSize: 13
        }}>
          ← Lecture
        </Link>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--color-text-primary)', fontStyle: 'italic' }}>
          Carte du Monde
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button
            onClick={() => { setIsAddingPoint(true); setPendingPoint(null); }}
            style={{
              padding: '6px 14px', borderRadius: 8,
              background: isAddingPoint ? 'var(--color-accent-dim)' : 'transparent',
              border: `1px solid ${isAddingPoint ? 'var(--color-accent)' : 'var(--color-border)'}`,
              color: isAddingPoint ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              fontFamily: 'var(--font-ui)', fontSize: 12, cursor: 'pointer'
            }}
          >
            {isAddingPoint ? '✦ Cliquez sur la carte...' : '+ Ajouter un point'}
          </button>
        </div>
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

        {/* Legend */}
        <div style={{
          position: 'absolute', bottom: 20, left: 20, zIndex: 500,
          background: 'rgba(17,17,24,0.9)', backdropFilter: 'blur(8px)',
          border: '1px solid var(--color-border)', borderRadius: 10,
          padding: '12px 16px'
        }}>
          {Object.entries(TYPE_LABELS).map(([type, label]) => (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, lastChild: { marginBottom: 0 } }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: TYPE_COLORS[type] }} />
              <span style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Popup */}
        <AnimatePresence>
          {popup && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'absolute', inset: 0, zIndex: 499 }}
                onClick={() => setPopup(null)}
              />
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                style={{
                  position: 'absolute', bottom: isMobile ? 0 : '50%', left: isMobile ? 0 : '50%',
                  right: isMobile ? 0 : 'auto',
                  transform: isMobile ? 'none' : 'translate(-50%, 50%)',
                  zIndex: 500,
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  borderRadius: isMobile ? '16px 16px 0 0' : 12,
                  padding: '20px', minWidth: isMobile ? 'auto' : 280, maxWidth: isMobile ? 'none' : 320
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: TYPE_COLORS[popup.type] }} />
                      <span style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--color-text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        {popup.type}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--color-text-primary)' }}>
                      {popup.label}
                    </div>
                    {popup.chapter > 0 && (
                      <div style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                        Chapitre {popup.chapter}
                      </div>
                    )}
                  </div>
                  <button onClick={() => setPopup(null)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: 18, cursor: 'pointer' }}>✕</button>
                </div>
                {popup.note && (
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, lineHeight: 1.65, color: 'var(--color-text-secondary)', fontStyle: 'italic', margin: 0 }}>
                    {popup.note}
                  </p>
                )}
                <div style={{ marginTop: 10, display: 'flex', gap: 6, fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)' }}>
                  <span>{popup.lat.toFixed(2)}° N</span>
                  <span>·</span>
                  <span>{popup.lng.toFixed(2)}° E</span>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Add point form */}
        <AnimatePresence>
          {pendingPoint && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              style={{
                position: 'absolute', bottom: 20, right: 20, zIndex: 600,
                background: 'var(--color-surface)', border: '1px solid var(--color-border-hover)',
                borderRadius: 14, padding: '20px', width: 280
              }}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--color-text-primary)', marginBottom: 14 }}>
                Nouveau Point
              </div>
              <div style={{ marginBottom: 10 }}>
                <input
                  placeholder="Nom du lieu..."
                  value={form.label}
                  onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                  style={{
                    width: '100%', padding: '8px 12px', borderRadius: 8,
                    background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)', fontFamily: 'var(--font-ui)', fontSize: 14,
                    outline: 'none'
                  }}
                />
              </div>
              <div style={{ marginBottom: 10 }}>
                <select
                  value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  style={{
                    width: '100%', padding: '8px 12px', borderRadius: 8,
                    background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)', fontFamily: 'var(--font-ui)', fontSize: 14
                  }}
                >
                  <option value="port">Port</option>
                  <option value="city">Ville</option>
                  <option value="mystery">Mystère</option>
                  <option value="shipwreck">Épave</option>
                </select>
              </div>
              <div style={{ marginBottom: 14 }}>
                <input
                  placeholder="Note (optionnel)..."
                  value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  style={{
                    width: '100%', padding: '8px 12px', borderRadius: 8,
                    background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)', fontFamily: 'var(--font-ui)', fontSize: 14,
                    outline: 'none'
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={handleAddPoint}
                  disabled={!form.label}
                  style={{
                    flex: 1, padding: '9px', borderRadius: 8,
                    background: 'var(--color-accent-dim)', border: '1px solid var(--color-accent)',
                    color: 'var(--color-accent)', fontFamily: 'var(--font-ui)', fontSize: 13,
                    cursor: form.label ? 'pointer' : 'default', opacity: form.label ? 1 : 0.5
                  }}
                >
                  Ajouter
                </button>
                <button
                  onClick={() => setPendingPoint(null)}
                  style={{
                    padding: '9px 14px', borderRadius: 8,
                    background: 'transparent', border: '1px solid var(--color-border)',
                    color: 'var(--color-text-muted)', fontFamily: 'var(--font-ui)', fontSize: 13, cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
