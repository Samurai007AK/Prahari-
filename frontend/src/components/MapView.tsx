'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Vessel {
  id: string;
  name: string;
  lat: number;
  lon: number;
  type: string;
  status: string;
  route?: Array<{lat: number, lon: number}>;
}

interface RiskScore {
  corridor: string;
  score: number;
  level: string;
  factors: Record<string, number>;
  timestamp: string;
}

interface LocationInfo {
  name: string;
  lat: number;
  lon: number;
  zoom?: number;
}

interface MapViewProps {
  vessels: Vessel[];
  riskScore: RiskScore | null;
  total_vessels?: number;
  locationInfo?: LocationInfo | null;
}

// Inject keyframes once
if (typeof window !== 'undefined' && !document.getElementById('mapview-pulse-keyframes')) {
  const style = document.createElement('style');
  style.id = 'mapview-pulse-keyframes';
  style.textContent = `
    @keyframes corridor-pulse {
      0% { stroke-opacity: 1; fill-opacity: 0.15; }
      50% { stroke-opacity: 0.3; fill-opacity: 0.05; }
      100% { stroke-opacity: 1; fill-opacity: 0.15; }
    }
    @keyframes corridor-breathe {
      0% { stroke-opacity: 0.6; fill-opacity: 0.08; }
      50% { stroke-opacity: 1; fill-opacity: 0.18; }
      100% { stroke-opacity: 0.6; fill-opacity: 0.08; }
    }
    @keyframes dash-march {
      to { stroke-dashoffset: -20; }
    }
    @keyframes vessel-pulse {
      0% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.4); opacity: 0.7; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes vessel-glow {
      0% { box-shadow: 0 0 8px var(--vessel-color); }
      50% { box-shadow: 0 0 16px var(--vessel-color), 0 0 24px var(--vessel-color); }
      100% { box-shadow: 0 0 8px var(--vessel-color); }
    }
    @keyframes wake-expand {
      0% { transform: scale(0.5); opacity: 0.8; }
      100% { transform: scale(2.5); opacity: 0; }
    }
    .corridor-tooltip {
      background: rgba(15, 23, 42, 0.85);
      color: #f87171;
      border: 1px solid #ef4444;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
    }
    .corridor-pulse-active {
      animation: corridor-pulse 1.2s ease-in-out infinite;
    }
    .corridor-breathe-active {
      animation: corridor-breathe 2.5s ease-in-out infinite;
    }
    .vessel-marker {
      position: relative;
    }
    .vessel-core {
      width: 12px;
      height: 12px;
      border: 2px solid white;
      border-radius: 50%;
      animation: vessel-glow 2s ease-in-out infinite;
      position: relative;
      z-index: 2;
    }
    .vessel-ring {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 12px;
      height: 12px;
      border: 2px solid;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      animation: vessel-pulse 1.5s ease-out infinite;
      pointer-events: none;
      z-index: 1;
    }
    .vessel-wake {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 8px;
      height: 4px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      transform: translate(-50%, -50%);
      animation: wake-expand 1.2s ease-out infinite;
      pointer-events: none;
      z-index: 0;
    }
    .vessel-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 1000;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 20px;
      padding: 4px 12px 4px 8px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #e2e8f0;
      backdrop-filter: blur(8px);
      pointer-events: none;
      font-family: ui-monospace, monospace;
    }
    .vessel-badge svg {
      width: 14px;
      height: 14px;
      fill: #94a3b8;
    }
    .vessel-trail {
      stroke-dasharray: 4, 8;
      animation: dash-march 0.8s linear infinite;
    }
  `;
  document.head.appendChild(style);
}

export default function MapView({ vessels, riskScore, total_vessels, locationInfo }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const capeRouteRef = useRef<L.Polyline | null>(null);
  const westAfricaRouteRef = useRef<L.Polyline | null>(null);
  const hormuzCorridorRef = useRef<L.Polygon | null>(null);
  const vesselAnimationsRef = useRef<Map<string, {
    currentIndex: number;
    progress: number;
    trail: Array<[number, number]>;
    animFrameId: number;
    marker: L.Marker;
    trailLine: L.Polyline | null;
    wakeElement: HTMLElement | null;
  }>>(new Map());
  const [isClient, setIsClient] = useState(false);

  const activeLat = locationInfo?.lat ?? 26.5;
  const activeLon = locationInfo?.lon ?? 56.0;
  const activeZoom = locationInfo?.zoom ?? 6;
  const activeName = locationInfo?.name ?? 'Strait of Hormuz Corridor';

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !mapRef.current || mapInstanceRef.current) return;

    // Initialize map centered on active location
    const map = L.map(mapRef.current, {
      center: [activeLat, activeLon],
      zoom: activeZoom,
      zoomControl: true,
      attributionControl: true,
    });

    // Add dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      maxZoom: 19,
    }).addTo(map);

    // Add dynamic risk corridor polygon
    const d = 1.5;
    const hormuzCorridor = L.polygon([
      [activeLat + d, activeLon - d],
      [activeLat + d, activeLon + d],
      [activeLat - d, activeLon + d],
      [activeLat - d, activeLon - d],
    ], {
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.12,
      weight: 2,
    }).addTo(map);
    hormuzCorridorRef.current = hormuzCorridor;

    hormuzCorridor.bindTooltip(activeName, {
      permanent: true,
      direction: 'center',
      className: 'corridor-tooltip',
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isClient]);

  // Dynamically pan map + update corridor bounding box whenever locationInfo updates
  useEffect(() => {
    if (!mapInstanceRef.current || !locationInfo) return;
    const map = mapInstanceRef.current;
    
    map.flyTo([locationInfo.lat, locationInfo.lon], locationInfo.zoom || 7, {
      duration: 1.5,
      easeLinearity: 0.25
    });

    const corridor = hormuzCorridorRef.current;
    if (corridor) {
      const d = 1.2;
      corridor.setLatLngs([
        [locationInfo.lat + d, locationInfo.lon - d],
        [locationInfo.lat + d, locationInfo.lon + d],
        [locationInfo.lat - d, locationInfo.lon + d],
        [locationInfo.lat - d, locationInfo.lon - d],
      ]);
      corridor.unbindTooltip();
      corridor.bindTooltip(locationInfo.name, {
        permanent: true,
        direction: 'center',
        className: 'corridor-tooltip',
      });
    }
  }, [locationInfo]);

  // Cleanup all animations on unmount
  useEffect(() => {
    return () => {
      vesselAnimationsRef.current.forEach((anim) => {
        cancelAnimationFrame(anim.animFrameId);
        if (anim.trailLine && mapInstanceRef.current) {
          mapInstanceRef.current.removeLayer(anim.trailLine);
        }
      });
      vesselAnimationsRef.current.clear();
    };
  }, []);

  // Dynamically position vessel markers near current center location
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Cancel existing animations and remove trails
    vesselAnimationsRef.current.forEach((anim) => {
      cancelAnimationFrame(anim.animFrameId);
      if (anim.trailLine) map.removeLayer(anim.trailLine);
    });
    vesselAnimationsRef.current.clear();

    // Remove old vessel markers and trail lines
    const toRemove: L.Layer[] = [];
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker && layer.options.icon?.options.className === 'vessel-marker') {
        toRemove.push(layer);
      }
      if (layer instanceof L.Polyline && (layer as L.Polyline).options.className === 'vessel-trail') {
        toRemove.push(layer);
      }
    });
    toRemove.forEach((layer) => map.removeLayer(layer));

    // Dynamic vessels relative to activeLat, activeLon
    const activeVessels = (vessels && vessels.length > 0) ? vessels : [
      { id: 'v1', name: 'MT DESH SHANTI', type: 'crude_tanker', status: 'UNDERWAY', lat: activeLat + 0.3, lon: activeLon + 0.4 },
      { id: 'v2', name: 'MV PACIFIC ENERGY', type: 'lng_carrier', status: 'ANCHORED', lat: activeLat - 0.4, lon: activeLon - 0.3 },
      { id: 'v3', name: 'EVER GIVEN', type: 'container_ship', status: 'UNDERWAY', lat: activeLat + 0.1, lon: activeLon - 0.5 },
    ];

    activeVessels.forEach((vessel, idx) => {
      const vLat = vessel.lat ?? (activeLat + (idx === 0 ? 0.3 : (idx === 1 ? -0.4 : 0.1)));
      const vLon = vessel.lon ?? (activeLon + (idx === 0 ? 0.4 : (idx === 1 ? -0.3 : -0.5)));

      const color = vessel.type === 'crude_tanker' ? '#f97316' : (vessel.type === 'lng_carrier' ? '#06b6d4' : '#8b5cf6');
      const icon = L.divIcon({
        className: 'vessel-marker',
        html: `
          <div class="vessel-wake" style="--vessel-color: ${color};"></div>
          <div class="vessel-ring" style="border-color: ${color}; --vessel-color: ${color};"></div>
          <div class="vessel-core" style="background: ${color}; --vessel-color: ${color};"></div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([vLat, vLon], { icon })
        .bindPopup(`
          <div style="min-width: 160px; color: #0f172a;">
            <strong>${vessel.name}</strong><br/>
            <small style="color: #475569;">${vessel.type.replace('_', ' ').toUpperCase()}</small><br/>
            <small style="color: #16a34a; font-weight: bold;">Status: ${vessel.status}</small>
          </div>
        `)
        .addTo(map);

      const route = [
        { lat: vLat, lon: vLon },
        { lat: vLat + 0.4, lon: vLon + 0.5 },
        { lat: vLat + 0.8, lon: vLon + 0.2 },
        { lat: vLat, lon: vLon }
      ];

      const trailLine = L.polyline([], {
        color: color,
        weight: 2,
        opacity: 0.5,
        dashArray: '4, 8',
        className: 'vessel-trail',
        interactive: false,
      }).addTo(map);

      const animState = {
        currentIndex: 0,
        progress: 0,
        trail: [[vLat, vLon] as [number, number]],
        animFrameId: 0 as number,
        marker,
        trailLine,
        wakeElement: null as HTMLElement | null,
      };

      const speed = 0.003 + Math.random() * 0.003;
      let lastTime = performance.now();

      const animate = (time: number) => {
        const dt = (time - lastTime) / 1000;
        lastTime = time;

        animState.progress += speed * dt;

        if (animState.progress >= 1) {
          animState.progress = 0;
          animState.currentIndex = (animState.currentIndex + 1) % (route.length - 1);
        }

        const from = route[animState.currentIndex];
        const to = route[animState.currentIndex + 1] || route[0];
        const t = animState.progress;

        const curLat = from.lat + (to.lat - from.lat) * t;
        const curLon = from.lon + (to.lon - from.lon) * t;

        marker.setLatLng([curLat, curLon]);

        const trail = animState.trail;
        trail.push([curLat, curLon]);
        if (trail.length > 30) trail.shift();
        trailLine.setLatLngs(trail);

        animState.animFrameId = requestAnimationFrame(animate);
      };

      animState.animFrameId = requestAnimationFrame(animate);
      vesselAnimationsRef.current.set(vessel.id || `v-${idx}`, animState);
    });
  }, [vessels, locationInfo, activeLat, activeLon]);

  // Update risk level visualization
  useEffect(() => {
    if (!mapInstanceRef.current || !riskScore) return;

    const score = riskScore.score;
    const corridor = hormuzCorridorRef.current;

    if (corridor) {
      const isCritical = score >= 75;
      const isElevated = score >= 50;

      const pathEl = corridor.getElement();
      if (pathEl) {
        pathEl.classList.remove('corridor-pulse-active', 'corridor-breathe-active');
        if (isCritical) {
          pathEl.classList.add('corridor-pulse-active');
        } else if (isElevated) {
          pathEl.classList.add('corridor-breathe-active');
        }
      }

      const corridorColor = isCritical ? '#ef4444' :
                            score > 50 ? '#f97316' :
                            score > 30 ? '#eab308' : '#22c55e';
      corridor.setStyle({
        fillColor: corridorColor,
        color: corridorColor,
        weight: isCritical ? 3 : 2,
        fillOpacity: isCritical ? 0.18 : 0.1,
        dashArray: isCritical ? '8, 4' : undefined,
      });

      const tooltipEl = corridor.getTooltip()?.getElement();
      if (tooltipEl) {
        tooltipEl.style.color = corridorColor;
        tooltipEl.style.borderColor = corridorColor;
        tooltipEl.style.boxShadow = `0 0 8px ${corridorColor}66`;
      }
    }
  }, [riskScore]);

  if (!isClient) {
    return (
      <div className="w-full h-full bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 font-mono text-xs">INITIALIZING AIS TACTICAL RADAR...</div>
      </div>
    );
  }

  const vesselCount = total_vessels ?? vessels.length;

  return (
    <div className="relative w-full h-full border border-slate-700/80 rounded-xl overflow-hidden shadow-2xl">
      {/* Tactical Radar Overlay Header */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-3 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg px-3 py-1.5 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 led-green"></div>
          <span className="text-xs font-bold text-slate-200 tracking-wider">AIS RADAR TRACKER</span>
        </div>
        <span className="text-slate-600">|</span>
        <span className="text-[11px] font-mono text-cyan-300 uppercase">
          STORM-WATCH: {activeName}
        </span>
      </div>

      {/* Map Element */}
      <div ref={mapRef} className="w-full h-full bg-slate-950" />

      {/* Tactical Bottom Badge */}
      <div className="absolute bottom-3 left-3 z-[1000] flex items-center gap-4 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg px-3 py-1.5 shadow-lg text-xs">
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          <span className="text-slate-400">Vessels in Corridor:</span>
          <span className="font-bold text-white font-mono">{vesselCount}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          <span className="text-slate-400">Layer:</span>
          <span className="font-mono text-emerald-400">AIS-HIGH-RES LIVE</span>
        </div>
      </div>
    </div>
  );
}
