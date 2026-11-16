import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Search,
  Crosshair,
  Lightbulb,
  Building2,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  Info,
} from 'lucide-react';
import { CrimeHotspot, RiskLevel } from '../types/sentinel';

interface MapViewProps {
  hotspots: CrimeHotspot[];
  userLat?: number;
  userLng?: number;
  onLocateUser: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  hotspots,
  userLat,
  userLng,
  onLocateUser,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const userCircleRef = useRef<L.Circle | null>(null);
  const hotspotLayersRef = useRef<L.LayerGroup | null>(null);

  const [selectedHotspot, setSelectedHotspot] = useState<CrimeHotspot | null>(null);
  const [filterRisk, setFilterRisk] = useState<'ALL' | RiskLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Default Bengaluru Center coordinates
  const BLR_CENTER: [number, number] = [12.9716, 77.5946];

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: BLR_CENTER,
        zoom: 12,
        zoomControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      hotspotLayersRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }
  }, []);

  // Update hotspots markers and circles
  useEffect(() => {
    if (!mapInstanceRef.current || !hotspotLayersRef.current) return;
    hotspotLayersRef.current.clearLayers();

    const filtered = hotspots.filter((h) => {
      const matchesRisk = filterRisk === 'ALL' || h.riskLevel === filterRisk;
      const matchesSearch =
        h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.zone.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesRisk && matchesSearch;
    });

    filtered.forEach((hotspot) => {
      const color =
        hotspot.riskLevel === 'HIGH'
          ? '#ef4444'
          : hotspot.riskLevel === 'MODERATE'
          ? '#f59e0b'
          : '#10b981';

      // Geofence risk radius circle
      const circle = L.circle([hotspot.lat, hotspot.lng], {
        radius: hotspot.radiusMeters,
        color: color,
        weight: 1.5,
        fillColor: color,
        fillOpacity: hotspot.riskLevel === 'HIGH' ? 0.22 : 0.12,
      });

      // Marker
      const markerHtml = `
        <div style="background-color: ${color}; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 8px ${color}; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">
          ${hotspot.riskLevel === 'HIGH' ? '!' : '·'}
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'sentinel-marker',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const marker = L.marker([hotspot.lat, hotspot.lng], { icon: customIcon });
      marker.on('click', () => {
        setSelectedHotspot(hotspot);
        mapInstanceRef.current?.setView([hotspot.lat, hotspot.lng], 14, { animate: true });
      });
      circle.on('click', () => {
        setSelectedHotspot(hotspot);
      });

      hotspotLayersRef.current?.addLayer(circle);
      hotspotLayersRef.current?.addLayer(marker);
    });
  }, [hotspots, filterRisk, searchQuery]);

  // Update User GPS marker
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (userLat && userLng) {
      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng([userLat, userLng]);
      } else {
        const userIcon = L.divIcon({
          html: `
            <div style="position: relative; width: 22px; height: 22px;">
              <div style="position: absolute; inset: -4px; border-radius: 50%; background-color: rgba(6, 182, 212, 0.4); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
              <div style="position: relative; width: 22px; height: 22px; border-radius: 50%; background-color: #06b6d4; border: 3px solid white; box-shadow: 0 0 10px #06b6d4;"></div>
            </div>
          `,
          className: 'user-live-marker',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        userMarkerRef.current = L.marker([userLat, userLng], { icon: userIcon }).addTo(mapInstanceRef.current);
      }

      if (userCircleRef.current) {
        userCircleRef.current.setLatLng([userLat, userLng]);
      } else {
        userCircleRef.current = L.circle([userLat, userLng], {
          radius: 120,
          color: '#06b6d4',
          weight: 1,
          fillColor: '#06b6d4',
          fillOpacity: 0.12,
        }).addTo(mapInstanceRef.current);
      }
    } else {
      if (userMarkerRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }
      if (userCircleRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(userCircleRef.current);
        userCircleRef.current = null;
      }
    }
  }, [userLat, userLng]);

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      if (userLat && userLng) {
        mapInstanceRef.current.setView([userLat, userLng], 14, { animate: true });
      } else {
        mapInstanceRef.current.setView(BLR_CENTER, 12, { animate: true });
      }
    }
  };

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-8">
      {/* Map Control Header */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wide">Bengaluru Crime-Risk Geospatial Map</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold uppercase">
              Academic Dataset v1.4
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Geographic hotspot zones, pedestrian illumination ratings, and safe corridors
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area (e.g. Majestic)..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex p-0.5 bg-slate-950 border border-slate-800 rounded-xl text-xs">
            {(['ALL', 'HIGH', 'MODERATE', 'LOW'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilterRisk(lvl)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                  filterRisk === lvl
                    ? lvl === 'HIGH'
                      ? 'bg-red-500 text-slate-950 font-bold'
                      : lvl === 'MODERATE'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : lvl === 'LOW'
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              onLocateUser();
              handleRecenter();
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-cyan-300 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
            title="Locate my position on map"
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
            <span>My GPS</span>
          </button>
        </div>
      </div>

      {/* Main Map Viewer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Leaflet Map Box (2 cols) */}
        <div className="lg:col-span-2 relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl h-[520px] bg-slate-950">
          <div ref={mapContainerRef} className="w-full h-full z-10" />

          {/* Floating Zoom Controls */}
          <div className="absolute bottom-4 right-4 z-20 flex flex-col space-y-1">
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-lg bg-slate-900/90 text-white hover:bg-slate-800 border border-slate-700 shadow-md cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-lg bg-slate-900/90 text-white hover:bg-slate-800 border border-slate-700 shadow-md cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>

          {/* Map Legend Overlay */}
          <div className="absolute top-3 left-3 z-20 p-2.5 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-800 text-[11px] space-y-1.5 shadow-lg">
            <div className="font-bold text-slate-300 text-[10px] uppercase tracking-wider mb-1">
              Geofence Legend
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/50" />
              <span className="text-slate-200">High Risk Corridor (Elevated nocturnal alerts)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
              <span className="text-slate-200">Moderate Risk (Detours / mixed lighting)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span className="text-slate-200">Low Risk (Commercial / CCTV / police patrols)</span>
            </div>
            <div className="flex items-center space-x-2 pt-1 border-t border-slate-800">
              <span className={`w-2.5 h-2.5 rounded-full ${userLat && userLng ? 'bg-cyan-400' : 'bg-slate-600'}`} />
              <span className={userLat && userLng ? 'text-cyan-300 font-semibold' : 'text-slate-400'}>
                {userLat && userLng ? `Live GPS: ${userLat.toFixed(3)}, ${userLng.toFixed(3)}` : 'Live GPS: Standby'}
              </span>
            </div>
          </div>
        </div>

        {/* Selected Zone Inspector Panel (1 col) */}
        <div className="rounded-2xl p-5 bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between h-[520px] overflow-y-auto">
          {selectedHotspot ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold uppercase ${
                    selectedHotspot.riskLevel === 'HIGH'
                      ? 'bg-red-950 text-red-400 border border-red-800/40'
                      : selectedHotspot.riskLevel === 'MODERATE'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800/40'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                  }`}>
                    {selectedHotspot.riskLevel} RISK ZONE
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Radius: {selectedHotspot.radiusMeters}m</span>
                </div>
                <h2 className="text-base font-bold text-white mt-2">{selectedHotspot.name}</h2>
                <p className="text-xs text-cyan-400 font-medium">{selectedHotspot.zone}</p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-850">
                {selectedHotspot.description}
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-850">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Peak Danger Hours</div>
                  <div className="text-slate-200 font-bold mt-0.5 font-mono">{selectedHotspot.peakDangerHours}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-850">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Street Lighting</div>
                  <div className="text-amber-400 font-bold mt-0.5">
                    {'★'.repeat(selectedHotspot.lightingRating)}{'☆'.repeat(5 - selectedHotspot.lightingRating)}
                    <span className="text-[10px] text-slate-400 ml-1">({selectedHotspot.lightingRating}/5)</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-850 col-span-2">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Nearest Police Station</div>
                  <div className="text-cyan-300 font-semibold mt-0.5 flex items-center justify-between">
                    <span>{selectedHotspot.policeStationNearby}</span>
                    <span className="text-slate-400 font-mono text-[11px]">{selectedHotspot.stationDistanceKm} km</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>Commuter Safety Advisory</span>
                </div>
                <ul className="space-y-1 text-xs text-slate-400">
                  {selectedHotspot.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <span className="text-cyan-400">·</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-full text-slate-400 p-6 space-y-2">
              <MapPin className="w-10 h-10 text-slate-600 stroke-[1.5]" />
              <h3 className="text-sm font-bold text-slate-200">No Hotspot Selected</h3>
              <p className="text-xs text-slate-400 max-w-xs">
                Select any risk zone circle or marker on the map to review crime records, lighting ratings, and police stations.
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 leading-tight">
            <strong>Academic Dataset Disclosure:</strong> Bengaluru Urban Safety Index (Academic Sample Dataset) for Sentinel AI Major Project. Call <strong>112</strong> for immediate Karnataka Police emergency dispatch.
          </div>
        </div>
      </div>
    </div>
  );
};
