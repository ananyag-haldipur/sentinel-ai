import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  Lightbulb,
  Building2,
  Phone,
  Navigation,
  ChevronUp,
  ChevronDown,
  Clock,
  Info,
} from 'lucide-react';
import { CrimeHotspot, RiskLevel } from '../types/sentinel';
import { Chip } from './ui/Chip';

interface MapViewProps {
  hotspots: CrimeHotspot[];
  userLat?: number;
  userLng?: number;
  onLocateUser: () => void;
}

type SheetSnap = 'peek' | 'half' | 'full';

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
  const [snap, setSnap] = useState<SheetSnap>('peek');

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
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      hotspotLayersRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      // keep instance while mounted; cleanup on unmount
    };
  }, []);

  // Update markers and circles; emphasize only selected corridor
  useEffect(() => {
    if (!mapInstanceRef.current || !hotspotLayersRef.current) return;
    hotspotLayersRef.current.clearLayers();

    const filtered = hotspots.filter(
      (h) => filterRisk === 'ALL' || h.riskLevel === filterRisk
    );

    filtered.forEach((hotspot) => {
      const isSelected = selectedHotspot?.id === hotspot.id;
      // High risk is orange (#FF8A4C) so red is reserved strictly for SOS
      const color =
        hotspot.riskLevel === 'HIGH'
          ? '#FF8A4C'
          : hotspot.riskLevel === 'MODERATE'
          ? '#FFC255'
          : '#4FD1A5';

      const circle = L.circle([hotspot.lat, hotspot.lng], {
        color,
        fillColor: color,
        fillOpacity: isSelected ? 0.26 : 0.08,
        weight: isSelected ? 2.5 : 1.2,
        radius: hotspot.radiusMeters,
      });

      circle.on('click', () => {
        setSelectedHotspot(hotspot);
        setSnap('half');
        mapInstanceRef.current?.setView([hotspot.lat, hotspot.lng], 14, {
          animate: true,
        });
      });

      const marker = L.circleMarker([hotspot.lat, hotspot.lng], {
        radius: isSelected ? 9 : 6,
        fillColor: color,
        color: '#0E1222',
        weight: 2,
        fillOpacity: 1,
      });

      marker.on('click', () => {
        setSelectedHotspot(hotspot);
        setSnap('half');
        mapInstanceRef.current?.setView([hotspot.lat, hotspot.lng], 14, {
          animate: true,
        });
      });

      circle.addTo(hotspotLayersRef.current!);
      marker.addTo(hotspotLayersRef.current!);
    });
  }, [hotspots, filterRisk, selectedHotspot]);

  // Update user GPS marker
  useEffect(() => {
    if (!mapInstanceRef.current || !userLat || !userLng) return;

    if (userMarkerRef.current) userMarkerRef.current.remove();
    if (userCircleRef.current) userCircleRef.current.remove();

    userCircleRef.current = L.circle([userLat, userLng], {
      color: '#3447C4',
      fillColor: '#93A4FF',
      fillOpacity: 0.16,
      weight: 1.5,
      radius: 150,
    }).addTo(mapInstanceRef.current);

    const icon = L.divIcon({
      className: 'sentinel-user-marker',
      html: `<div style="width:14px;height:14px;background:#3447C4;border:3px solid #FFFFFF;border-radius:50%;box-shadow:0 0 10px rgba(52,71,196,0.6);"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });

    userMarkerRef.current = L.marker([userLat, userLng], { icon }).addTo(
      mapInstanceRef.current
    );
  }, [userLat, userLng]);

  const handleLocate = () => {
    onLocateUser();
    if (userLat && userLng && mapInstanceRef.current) {
      mapInstanceRef.current.setView([userLat, userLng], 15, { animate: true });
    }
  };

  const filteredList = hotspots.filter(
    (h) => filterRisk === 'ALL' || h.riskLevel === filterRisk
  );

  const sheetHeights: Record<SheetSnap, string> = {
    peek: 'h-[116px]',
    half: 'h-[52%]',
    full: 'h-[82%]',
  };

  const cycleSnap = () => {
    setSnap((s) => (s === 'peek' ? 'half' : s === 'half' ? 'full' : 'peek'));
  };

  return (
    <div className="relative w-full h-[calc(100vh-11.5rem)] lg:h-[calc(100vh-4rem)] min-h-[480px] rounded-[16px] overflow-hidden border border-border bg-surface">
      {/* Full-bleed Map */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Horizontal Filter Chips */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        <Chip
          active={filterRisk === 'ALL'}
          onClick={() => setFilterRisk('ALL')}
        >
          All ({hotspots.length})
        </Chip>
        <Chip
          tone="high"
          active={filterRisk === 'HIGH'}
          onClick={() => setFilterRisk('HIGH')}
        >
          High caution
        </Chip>
        <Chip
          tone="moderate"
          active={filterRisk === 'MODERATE'}
          onClick={() => setFilterRisk('MODERATE')}
        >
          Moderate
        </Chip>
        <Chip
          tone="low"
          active={filterRisk === 'LOW'}
          onClick={() => setFilterRisk('LOW')}
        >
          Low
        </Chip>
      </div>

      {/* Floating Locate Me Button above Sheet */}
      <button
        type="button"
        onClick={handleLocate}
        aria-label="Locate me"
        className={`absolute right-3 z-20 min-h-[48px] px-4 rounded-full bg-raised border border-border text-ink font-semibold text-[13px] shadow-lg flex items-center gap-2 transition-all cursor-pointer ${
          snap === 'peek'
            ? 'bottom-[130px]'
            : snap === 'half'
            ? 'bottom-[54%]'
            : 'bottom-[84%]'
        }`}
      >
        <Crosshair className="w-4 h-4 text-accent" />
        <span>Locate me</span>
      </button>

      {/* Bottom Sheet (Peek / Half / Full) */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-20 bg-raised border-t border-border rounded-t-[24px] shadow-2xl flex flex-col transition-all duration-300 ${sheetHeights[snap]}`}
      >
        {/* Sheet Header / Handle */}
        <button
          type="button"
          onClick={cycleSnap}
          className="w-full px-5 pt-2.5 pb-3 flex flex-col items-center border-b border-border cursor-pointer shrink-0"
        >
          <span className="w-10 h-1 rounded-full bg-border mb-2" />
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-left min-w-0">
              <div className="text-[15px] font-bold text-ink truncate">
                {selectedHotspot
                  ? selectedHotspot.name
                  : `${filteredList.length} Bengaluru corridors`}
              </div>
              <div className="text-[12px] text-ink-3 truncate">
                Sample academic dataset · Updated Mar 2026
              </div>
            </div>
            <div className="min-w-[36px] min-h-[36px] rounded-full bg-surface border border-border flex items-center justify-center text-ink-2 shrink-0">
              {snap === 'full' ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </div>
          </div>
        </button>

        {/* Sheet Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {selectedHotspot ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2.5 py-1 rounded-[10px] text-[12px] font-semibold ${
                    selectedHotspot.riskLevel === 'HIGH'
                      ? 'bg-risk-high/15 text-risk-high'
                      : selectedHotspot.riskLevel === 'MODERATE'
                      ? 'bg-risk-mod/15 text-risk-mod'
                      : 'bg-risk-low/15 text-risk-low'
                  }`}
                >
                  {selectedHotspot.riskLevel} CAUTION
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedHotspot(null)}
                  className="text-[13px] font-semibold text-accent cursor-pointer"
                >
                  All corridors
                </button>
              </div>

              <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between text-[14px]">
                  <span className="flex items-center gap-2 text-ink-2">
                    <Lightbulb className="w-4 h-4 text-accent" />
                    Lighting
                  </span>
                  <span className="font-semibold text-ink">
                    {selectedHotspot.lightingRating} / 5
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-[14px]">
                  <span className="flex items-center gap-2 text-ink-2">
                    <Clock className="w-4 h-4 text-accent" />
                    Peak caution hours
                  </span>
                  <span className="font-semibold text-ink">
                    {selectedHotspot.peakDangerHours}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-3 text-[14px]">
                  <span className="flex items-center gap-2 text-ink-2 shrink-0">
                    <Building2 className="w-4 h-4 text-accent" />
                    Nearest police station
                  </span>
                  <span className="font-semibold text-ink text-right truncate">
                    {selectedHotspot.policeStationNearby} (
                    {selectedHotspot.stationDistanceKm} km)
                  </span>
                </div>
              </div>

              {/* Call & Directions */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="tel:112"
                  className="min-h-[48px] px-4 rounded-[12px] bg-surface border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4 text-accent" />
                  <span>Call 112</span>
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedHotspot.lat},${selectedHotspot.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[48px] px-4 rounded-[12px] bg-accent text-white font-semibold text-[15px] flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Directions</span>
                </a>
              </div>

              <div className="text-[12px] text-ink-3 flex items-start gap-2 pt-1">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Source: Bengaluru Urban Safety &amp; Women Commute Risk Index (Sample Academic Dataset, updated Mar 2026).
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
              {filteredList.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => {
                    setSelectedHotspot(spot);
                    setSnap('half');
                    mapInstanceRef.current?.setView([spot.lat, spot.lng], 14, {
                      animate: true,
                    });
                  }}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-raised/60 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-ink truncate">
                      {spot.name}
                    </div>
                    <div className="text-[12px] text-ink-3 truncate">
                      {spot.zone} · Peak {spot.peakDangerHours}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-[8px] shrink-0 ${
                      spot.riskLevel === 'HIGH'
                        ? 'bg-risk-high/15 text-risk-high'
                        : spot.riskLevel === 'MODERATE'
                        ? 'bg-risk-mod/15 text-risk-mod'
                        : 'bg-risk-low/15 text-risk-low'
                    }`}
                  >
                    {spot.riskLevel}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
