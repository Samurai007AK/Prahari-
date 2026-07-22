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

interface MapViewProps {
  vessels: Vessel[];
  riskScore: RiskScore | null;
  total_vessels?: number;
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

export default function MapView({ vessels, riskScore, total_vessels }: MapViewProps) {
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

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !mapRef.current || mapInstanceRef.current) return;

    // Initialize map centered on Persian Gulf
    const map = L.map(mapRef.current, {
      center: [26.5, 56.0],
      zoom: 5,
      zoomControl: true,
      attributionControl: true,
    });

    // Add dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      maxZoom: 19,
    }).addTo(map);

    // Add Strait of Hormuz corridor (highlighted)
    const hormuzCorridor = L.polygon([
      [28.0, 54.0],
      [28.0, 59.0],
      [24.0, 59.0],
      [24.0, 54.0],
    ], {
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.1,
      weight: 2,
      dashArray: undefined,
    }).addTo(map);
    hormuzCorridorRef.current = hormuzCorridor;

    // Add corridor label
    hormuzCorridor.bindTooltip('Strait of Hormuz Corridor', {
      permanent: true,
      direction: 'center',
      className: 'corridor-tooltip',
    });

    // Add Cape of Good Hope route (alternative)
    const capeRoute = L.polyline([
      [26.5, 56.0],
      [20.0, 58.0],
      [10.0, 50.0],
      [0.0, 35.0],
      [-10.0, 25.0],
      [-20.0, 20.0],
      [-34.0, 18.5],
    ], {
      color: '#22c55e',
      weight: 2,
      dashArray: '10, 10',
      opacity: 0.3,
    }).addTo(map);
    capeRouteRef.current = capeRoute;

    // Add route label
    L.marker([-10.0, 35.0], {
      icon: L.divIcon({
        className: 'route-label',
        html: '<div style="background: #22c55e; padding: 2px 6px; border-radius: 4px; font-size: 10px; white-space: nowrap;">Cape of Good Hope</div>',
        iconSize: [100, 20],
        iconAnchor: [50, 10],
      }),
    }).addTo(map);

    // Add West Africa route (alternative)
    const westAfricaRoute = L.polyline([
      [26.5, 56.0],
      [20.0, 55.0],
      [10.0, 45.0],
      [5.0, 20.0],
      [-5.0, 0.0],
    ], {
      color: '#eab308',
      weight: 2,
      dashArray: '10, 10',
      opacity: 0.3,
    }).addTo(map);
    westAfricaRouteRef.current = westAfricaRoute;

    // Add marker for Indian refineries
    const refineries = [
      { name: 'Jamnagar Refinery', lat: 22.47, lon: 70.06 },
      { name: 'Mumbai Refinery', lat: 19.07, lon: 72.88 },
      { name: 'Chennai Refinery', lat: 13.08, lon: 80.27 },
    ];

    refineries.forEach((refinery) => {
      L.circleMarker([refinery.lat, refinery.lon], {
        radius: 6,
        fillColor: '#3b82f6',
        color: '#1d4ed8',
        weight: 2,
        fillOpacity: 0.8,
      })
        .bindTooltip(refinery.name, { direction: 'top' })
        .addTo(map);
    });

    // Add marker for Strait of Hormuz
    L.circleMarker([26.5, 56.5], {
      radius: 10,
      fillColor: '#ef4444',
      color: '#dc2626',
      weight: 3,
      fillOpacity: 0.6,
    })
      .bindTooltip('Strait of Hormuz', { direction: 'top' })
      .addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isClient]);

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

  // Update vessel markers when vessels change
  useEffect(() => {
    if (!mapInstanceRef.current || !vessels.length) return;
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

    // Add vessel markers with animations
    vessels.forEach((vessel) => {
      const color = vessel.type === 'crude_tanker' ? '#f97316' : '#8b5cf6';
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

      const marker = L.marker([vessel.lat, vessel.lon], { icon })
        .bindPopup(`
          <div style="min-width: 150px;">
            <strong>${vessel.name}</strong><br/>
            <small style="color: #666;">${vessel.type.replace('_', ' ').toUpperCase()}</small><br/>
            <small>Status: ${vessel.status}</small>
          </div>
        `)
        .addTo(map);

      const route = vessel.route;
      if (!route || route.length < 2) return;

      // Initialize animation state
      const trailLine = L.polyline([], {
        color: color,
        weight: 2,
        opacity: 0.4,
        dashArray: '4, 8',
        className: 'vessel-trail',
        interactive: false,
      }).addTo(map);

      const animState = {
        currentIndex: 0,
        progress: 0,
        trail: [[vessel.lat, vessel.lon] as [number, number]],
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

        const lat = from.lat + (to.lat - from.lat) * t;
        const lon = from.lon + (to.lon - from.lon) * t;

        marker.setLatLng([lat, lon]);

        // Update trail
        const trail = animState.trail;
        trail.push([lat, lon]);
        if (trail.length > 30) trail.shift();
        trailLine.setLatLngs(trail);

        // Update wake element rotation to face direction of travel
        const el = marker.getElement();
        if (el) {
          const wakeEl = el.querySelector('.vessel-wake') as HTMLElement;
          if (wakeEl) {
            const angle = Math.atan2(to.lon - from.lon, to.lat - from.lat) * (180 / Math.PI);
            wakeEl.style.transform = `translate(-50%, -50%) rotate(${angle + 180}deg)`;
          }
        }

        animState.animFrameId = requestAnimationFrame(animate);
      };

      animState.animFrameId = requestAnimationFrame(animate);
      vesselAnimationsRef.current.set(vessel.id, animState);
    });
  }, [vessels]);

  // Update risk level visualization + route animations
  useEffect(() => {
    if (!mapInstanceRef.current || !riskScore) return;

    const score = riskScore.score;
    const corridor = hormuzCorridorRef.current;
    const capeRoute = capeRouteRef.current;
    const westRoute = westAfricaRouteRef.current;

    // --- Route visibility based on risk level ---
    let routeOpacity: number;
    let dashArray: string;
    let routeWeight: number;
    if (score < 50) {
      routeOpacity = 0.3;
      dashArray = '6, 12';
      routeWeight = 2;
    } else if (score < 80) {
      routeOpacity = 0.7;
      dashArray = '10, 8';
      routeWeight = 2.5;
    } else {
      routeOpacity = 1.0;
      dashArray = '12, 6';
      routeWeight = 3;
    }

    if (capeRoute) {
      capeRoute.setStyle({ opacity: routeOpacity, dashArray, weight: routeWeight });
    }

    // West Africa route: slightly delayed animation for visual interest
    if (westRoute) {
      setTimeout(() => {
        westRoute.setStyle({ opacity: routeOpacity, dashArray, weight: routeWeight });
      }, 150);
    }

    // --- Corridor stress animation ---
    if (corridor) {
      const isCritical = score >= 80;
      const isElevated = score >= 50;

      // Remove previous pulse classes, then apply the right one
      const pathEl = corridor.getElement();
      if (pathEl) {
        pathEl.classList.remove('corridor-pulse-active', 'corridor-breathe-active');
        if (isCritical) {
          pathEl.classList.add('corridor-pulse-active');
        } else if (isElevated) {
          pathEl.classList.add('corridor-breathe-active');
        }
      }

      // Set corridor color and style
      const corridorColor = isCritical ? '#ef4444' :
                            score > 50 ? '#f97316' :
                            score > 30 ? '#eab308' : '#22c55e';
      corridor.setStyle({
        fillColor: corridorColor,
        color: corridorColor,
        weight: isCritical ? 3 : 2,
        fillOpacity: isCritical ? 0.15 : 0.1,
        dashArray: isCritical ? '8, 4' : undefined,
      });

      // Update corridor tooltip color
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
      <div className="w-full h-full bg-gray-800 flex items-center justify-center">
        <div className="text-gray-400">Loading map...</div>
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
        <span className="text-[11px] font-mono text-cyan-300">
          STORM-WATCH: ST. OF HORMUZ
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
          <span className="font-mono text-emerald-400">AIS-HIGH-RES</span>
        </div>
      </div>
    </div>
  );
}
