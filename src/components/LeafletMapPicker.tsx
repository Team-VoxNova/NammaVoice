import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Flame, LocateFixed, MapPin, Navigation } from 'lucide-react';
import {
  CITY_PRESETS,
  buildComplaintHeatmapClusters,
  type ComplaintLocation,
  type ComplaintRecord,
  type UiLanguage,
} from '../lib/civic';
import { UI_COPY } from '../lib/i18n';

interface LeafletMapPickerProps {
  uiLang: UiLanguage;
  location: ComplaintLocation;
  onChange: (next: ComplaintLocation) => void;
  complaints?: ComplaintRecord[];
}

export function LeafletMapPicker({
  uiLang,
  location,
  onChange,
  complaints = [],
}: LeafletMapPickerProps) {
  const copy = UI_COPY[uiLang];
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const heatLayerRef = useRef<L.LayerGroup | null>(null);
  const onChangeRef = useRef(onChange);
  const locationRef = useRef(location);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);

  const heatmapClusters = useMemo(
    () => buildComplaintHeatmapClusters(complaints),
    [complaints],
  );

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const initialLat = location.lat ?? 13.052;
    const initialLng = location.lng ?? 80.255;

    const map = L.map(el, {
      center: [initialLat, initialLng],
      zoom: location.lat !== null ? 15 : 12,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const heatLayer = L.layerGroup().addTo(map);
    heatLayerRef.current = heatLayer;

    const pinIcon = L.divIcon({
      className: 'nv-map-pin',
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#1D4ED8;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(15,23,42,0.4);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#FFFFFF;"></div></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const marker = L.marker([initialLat, initialLng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    const updateFromCoords = (lat: number, lng: number, source: 'map' | 'gps') => {
      const roundedLat = Number(lat.toFixed(5));
      const roundedLng = Number(lng.toFixed(5));
      const curr = locationRef.current;
      onChangeRef.current({
        ...curr,
        lat: roundedLat,
        lng: roundedLng,
        source,
      });
    };

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      updateFromCoords(pos.lat, pos.lng, 'map');
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      updateFromCoords(e.latlng.lat, e.latlng.lng, 'map');
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      heatLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = heatLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (!showHeatmap) return;

    for (const cluster of heatmapClusters) {
      const outerRadius =
        cluster.level === 'high' ? 1600 : cluster.level === 'moderate' ? 1300 : 1000;
      const innerRadius =
        cluster.level === 'high' ? 750 : cluster.level === 'moderate' ? 600 : 450;

      // Soft outer concentration halo (non-interactive so map clicks always drop the pin)
      L.circle([cluster.lat, cluster.lng], {
        radius: outerRadius,
        color: cluster.color,
        fillColor: cluster.color,
        fillOpacity: cluster.level === 'high' ? 0.28 : cluster.level === 'moderate' ? 0.24 : 0.2,
        weight: 1.5,
        interactive: false,
      }).addTo(layer);

      // Core hotspot ring
      L.circle([cluster.lat, cluster.lng], {
        radius: innerRadius,
        color: cluster.color,
        fillColor: cluster.color,
        fillOpacity: 0.45,
        weight: 2,
        interactive: false,
      }).addTo(layer);

      // Non-blocking cluster count badge
      const countIcon = L.divIcon({
        className: 'nv-heat-badge',
        html: `<div style="min-width:24px;height:24px;padding:0 6px;border-radius:9999px;background:${cluster.color};color:#FFFFFF;border:2px solid #FFFFFF;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,0.35);pointer-events:none;">${cluster.count}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker([cluster.lat, cluster.lng], {
        icon: countIcon,
        interactive: false,
      }).addTo(layer);
    }
  }, [heatmapClusters, showHeatmap]);

  useEffect(() => {
    if (
      mapRef.current &&
      markerRef.current &&
      location.lat !== null &&
      location.lng !== null
    ) {
      const currentPos = markerRef.current.getLatLng();
      if (
        Math.abs(currentPos.lat - location.lat) > 0.0001 ||
        Math.abs(currentPos.lng - location.lng) > 0.0001
      ) {
        markerRef.current.setLatLng([location.lat, location.lng]);
        mapRef.current.setView([location.lat, location.lng], 15);
      }
    }
  }, [location.lat, location.lng]);

  const handleRequestGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus(
        uiLang === 'ta'
          ? 'இந்தச் சாதனத்தில் GPS வசதி இல்லை. வரைபடத்தில் இடத்தைத் தட்டவும் அல்லது முகவரியை உள்ளிடவும்.'
          : uiLang === 'ml'
            ? 'ഈ ബ്രൗസറിൽ GPS ലഭ്യമല്ല. മാപ്പിൽ ടാപ്പ് ചെയ്യുകയോ താഴെ വിലാസം നൽകുകയോ ചെയ്യുക.'
            : 'GPS geolocation is not supported on this browser. Please tap the map or enter your street/landmark below.',
      );
      return;
    }

    setGpsLoading(true);
    setGpsStatus(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          mapRef.current.setView([lat, lng], 16);
        }
        onChange({
          ...location,
          lat,
          lng,
          source: 'gps',
          address:
            location.address.trim() ||
            `GPS Pin (${lat}, ${lng}) — please add street/area name`,
        });
        setGpsStatus(
          uiLang === 'ta'
            ? `உங்கள் GPS இடம் பெறப்பட்டது (${lat}, ${lng}).`
            : uiLang === 'ml'
              ? `നിങ്ങളുടെ GPS സ്ഥലം ലഭിച്ചു (${lat}, ${lng}).`
              : `GPS location captured (${lat}, ${lng}). You can still drag the pin or add a landmark.`,
        );
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus(
            uiLang === 'ta'
              ? 'GPS அனுமதி வழங்கப்படவில்லை. கீழே உள்ள வரைபடத்தில் இடத்தைத் தட்டவும் அல்லது தெருவின் பெயரைத் தட்டச்சு செய்யவும்.'
              : uiLang === 'ml'
                ? 'GPS അനുമതി ലഭിച്ചില്ല. താഴെ മാപ്പിൽ ടാപ്പ് ചെയ്യുകയോ തെരുവിന്റെ പേര് ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക.'
                : 'GPS permission was not granted. Please tap directly on the map or type your street and landmark below.',
          );
        } else {
          setGpsStatus(
            uiLang === 'ta'
              ? 'GPS சிக்னல் கிடைக்கவில்லை. வரைபடத்தில் தட்டி இடத்தைத் தேர்ந்தெடுக்கவும்.'
              : uiLang === 'ml'
                ? 'GPS സിഗ്നൽ ലഭ്യമായില്ല. മാപ്പിൽ ടാപ്പ് ചെയ്ത് സ്ഥലം തിരഞ്ഞെടുക്കുക.'
                : 'Unable to fetch GPS signal right now. Tap on the map or enter your landmark manually.',
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  const handleSelectCity = (preset: { name: string; lat: number; lng: number }) => {
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([preset.lat, preset.lng]);
      mapRef.current.setView([preset.lat, preset.lng], 12);
    }
    onChange({
      ...location,
      lat: preset.lat,
      lng: preset.lng,
      source: 'map',
      address: location.address.trim() ? location.address : `${preset.name} Municipal Area`,
    });
  };

  return (
    <div className="space-y-4">
      {/* GPS Button & City Center Helpers */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleRequestGps}
          disabled={gpsLoading}
          className="inline-flex min-h-[60px] items-center gap-2.5 rounded-xl bg-[#1D4ED8] px-5 py-3 text-base font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-65"
        >
          <LocateFixed className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{gpsLoading ? copy.requestingGps : copy.useGpsBtn}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#334155]">{copy.centerMapOn}</span>
          {CITY_PRESETS.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => handleSelectCity(city)}
              className="min-h-[42px] rounded-lg border-2 border-[#CBD5E1] bg-white px-3 py-1.5 text-sm font-bold text-[#0F172A] transition-colors hover:border-[#0F172A]"
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {gpsStatus && (
        <div
          role="status"
          className="rounded-xl border-2 border-[#CBD5E1] bg-slate-50 px-4 py-3 text-sm font-semibold text-[#0F172A]"
        >
          {gpsStatus}
        </div>
      )}

      {/* GPS Complaint Heat Map Control & Color Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={showHeatmap}
            onClick={() => setShowHeatmap((prev) => !prev)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-sm font-extrabold transition-colors ${
              showHeatmap
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F172A]'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.heatmapToggleLabel}</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                showHeatmap ? 'bg-white text-[#0F172A]' : 'bg-slate-200 text-[#334155]'
              }`}
            >
              {showHeatmap ? 'ON' : 'OFF'}
            </span>
          </button>
          <span className="text-xs font-semibold text-[#334155]">{copy.heatmapSummary}</span>
        </div>

        <div
          className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-[#0F172A]"
          aria-label="Complaint heat map legend"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-2.5 py-1 text-[#B91C1C]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
            {copy.heatmapHigh}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300 bg-orange-50 px-2.5 py-1 text-[#C2410C]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F97316]" aria-hidden="true" />
            {copy.heatmapModerate}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[#15803D]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
            {copy.heatmapLow}
          </span>
        </div>
      </div>

      {/* Interactive Leaflet Map */}
      <div className="overflow-hidden rounded-2xl border-2 border-[#CBD5E1] bg-slate-100">
        <div
          ref={mapContainerRef}
          data-testid="leaflet-map"
          data-heatmap-clusters={showHeatmap ? heatmapClusters.length : 0}
          aria-label="Interactive issue location map"
          className="h-72 w-full sm:h-[360px]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155]">
          <span className="inline-flex items-center gap-1.5">
            <Navigation className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            {copy.mapHint}
          </span>
          <span className="font-mono text-xs text-[#0F172A] tabular-nums">
            {location.lat !== null && location.lng !== null
              ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
              : 'No pin coordinates selected yet'}
          </span>
        </div>
      </div>

      {/* Street / Area & Nearby Landmark Inputs */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="nv-location-address"
            className="mb-1.5 block text-base font-bold text-[#0F172A]"
          >
            {copy.streetAreaLabel}
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-4 h-5 w-5 text-[#334155]"
              aria-hidden="true"
            />
            <input
              id="nv-location-address"
              type="text"
              value={location.address}
              onChange={(e) =>
                onChange({
                  ...location,
                  address: e.target.value,
                  source: location.lat !== null ? location.source : 'manual',
                })
              }
              placeholder={copy.streetAreaPlaceholder}
              className="min-h-[56px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white py-3 pl-11 pr-4 text-lg font-medium text-[#0F172A] placeholder:text-slate-500 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="nv-location-landmark"
            className="mb-1.5 block text-base font-bold text-[#0F172A]"
          >
            {copy.landmarkLabel}
          </label>
          <input
            id="nv-location-landmark"
            type="text"
            value={location.landmark}
            onChange={(e) =>
              onChange({
                ...location,
                landmark: e.target.value,
              })
            }
            placeholder={copy.landmarkPlaceholder}
            className="min-h-[56px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white px-4 py-3 text-lg font-medium text-[#0F172A] placeholder:text-slate-500 focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
