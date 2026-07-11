import React, { useState } from "react";
import { MapPin, Navigation, Compass, Globe } from "lucide-react";
import { StateData } from "../types";
import { NIGERIAN_STATES } from "../data";

interface MapPickerProps {
  selectedState: string;
  onLocationSelect: (stateName: string, lat: number, lng: number) => void;
}

export default function MapPicker({ selectedState, onLocationSelect }: MapPickerProps) {
  const [gps, setGps] = useState<{ lat: number; lng: number }>({ lat: 6.4474, lng: 7.5023 });
  const [isLocating, setIsLocating] = useState(false);
  const [addressInput, setAddressInput] = useState("");

  const handleStateClick = (state: StateData) => {
    // Generate approximate center coordinates for the state
    let lat = 6.4474;
    let lng = 7.5023;

    if (state.id === "lagos") { lat = 6.5244; lng = 3.3792; }
    else if (state.id === "enugu") { lat = 6.4474; lng = 7.5023; }
    else if (state.id === "fct_abuja") { lat = 9.0765; lng = 7.3986; }
    else if (state.id === "kano") { lat = 12.0022; lng = 8.5920; }
    else if (state.id === "rivers") { lat = 4.8156; lng = 7.0498; }
    else {
      // General jitter around Nigeria center
      lat = 4.5 + Math.random() * 7;
      lng = 3.5 + Math.random() * 8;
    }

    const roundedLat = parseFloat(lat.toFixed(4));
    const roundedLng = parseFloat(lng.toFixed(4));
    setGps({ lat: roundedLat, lng: roundedLng });
    onLocationSelect(state.name, roundedLat, roundedLng);
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert pixel to approx Nigerian coordinate range
    // Latitude: ~4.1N to ~13.8N, Longitude: ~2.7E to ~14.6E
    const pctX = x / rect.width;
    const pctY = y / rect.height;

    const lng = parseFloat((2.7 + pctX * 11.9).toFixed(4));
    const lat = parseFloat((13.8 - pctY * 9.7).toFixed(4)); // Flip y-axis for lat

    setGps({ lat, lng });

    // Find nearest state based on simple distance check
    let nearestState = NIGERIAN_STATES[0];
    let minDistance = Number.MAX_VALUE;

    NIGERIAN_STATES.forEach(st => {
      let stLat = 6.44;
      let stLng = 7.5;
      if (st.id === "lagos") { stLat = 6.52; stLng = 3.37; }
      else if (st.id === "enugu") { stLat = 6.44; stLng = 7.50; }
      else if (st.id === "fct_abuja") { stLat = 9.07; stLng = 7.39; }
      else if (st.id === "kano") { stLat = 12.00; stLng = 8.59; }
      else if (st.id === "rivers") { stLat = 4.81; stLng = 7.04; }

      const dist = Math.pow(stLat - lat, 2) + Math.pow(stLng - lng, 2);
      if (dist < minDistance) {
        minDistance = dist;
        nearestState = st;
      }
    });

    onLocationSelect(nearestState.name, lat, lng);
  };

  const triggerGpsAutodetect = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = parseFloat(position.coords.latitude.toFixed(4));
          const lng = parseFloat(position.coords.longitude.toFixed(4));
          setGps({ lat, lng });
          
          // Auto resolve to Lagos or nearest
          onLocationSelect("Lagos", lat, lng);
          setIsLocating(false);
        },
        () => {
          // Fallback
          setTimeout(() => {
            setGps({ lat: 6.4474, lng: 7.5023 });
            onLocationSelect("Enugu", 6.4474, 7.5023);
            setIsLocating(false);
          }, 1000);
        }
      );
    } else {
      setIsLocating(false);
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-brand-green/10 shadow-sm" id="map-picker-container">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h4 className="font-display font-medium text-brand-dark flex items-center gap-2">
            <Globe className="w-5 h-5 text-brand-green" />
            Interactive Property Locator
          </h4>
          <p className="text-xs text-gray-500">
            Click on the map or select a region below to generate exact GPS coordinates for design and installer bidding.
          </p>
        </div>
        <button
          type="button"
          onClick={triggerGpsAutodetect}
          disabled={isLocating}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-green text-white rounded-lg text-xs font-medium hover:bg-brand-green-hover transition-colors disabled:opacity-50 cursor-pointer"
          id="btn-detect-gps"
        >
          <Navigation className={`w-3.5 h-3.5 ${isLocating ? "animate-pulse" : ""}`} />
          {isLocating ? "Locating..." : "Use Current GPS"}
        </button>
      </div>

      {/* Map visualizer */}
      <div 
        onClick={handleMapClick}
        className="relative h-64 bg-slate-50 rounded-xl border border-dashed border-gray-300 flex items-center justify-center overflow-hidden cursor-crosshair hover:border-brand-green/40 transition-colors"
        id="nigeria-map-stage"
      >
        {/* Abstract Nigeria Map Background via styled dots/regions */}
        <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
          <svg viewBox="0 0 100 100" className="w-full h-full p-6 text-brand-green">
            <path 
              d="M 20 80 Q 15 50 35 25 Q 60 10 80 30 Q 95 60 75 80 Q 50 95 20 80 Z" 
              fill="currentColor" 
              stroke="currentColor" 
              strokeWidth="2"
            />
            <circle cx="35" cy="45" r="1" />
            <circle cx="50" cy="55" r="1.5" />
            <circle cx="65" cy="35" r="1" />
            <circle cx="45" cy="70" r="2" />
          </svg>
        </div>

        {/* Grid Guidelines */}
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-20 pointer-events-none">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-brand-green/30"></div>
          ))}
        </div>

        {/* Marker */}
        <div 
          className="absolute transition-all duration-300 ease-out flex flex-col items-center"
          style={{
            // Map longitude 2.7 to 14.6 -> x position 5% to 95%
            left: `${Math.max(5, Math.min(95, ((gps.lng - 2.7) / 11.9) * 100))}%`,
            // Map latitude 4.1 to 13.8 -> y position 95% to 5% (flipped)
            top: `${Math.max(5, Math.min(95, (1 - (gps.lat - 4.1) / 9.7) * 100))}%`,
            transform: "translate(-50%, -100%)"
          }}
        >
          <div className="bg-brand-green text-white px-2 py-1 rounded text-[10px] font-mono shadow-md whitespace-nowrap mb-1">
            {gps.lat}°N, {gps.lng}°E
          </div>
          <MapPin className="w-8 h-8 text-red-500 fill-red-200 animate-bounce" />
        </div>

        {/* Major Cities Overlay for Orientation */}
        <div className="absolute bottom-3 left-3 bg-brand-dark/80 text-brand-cream text-[10px] px-2 py-1 rounded flex items-center gap-1">
          <Compass className="w-3 h-3 text-brand-green animate-spin-slow" />
          <span>Nigeria Grid Irradiance Mapping</span>
        </div>

        <div className="absolute top-2 right-2 flex flex-col gap-1 text-[9px] text-gray-500 bg-white/90 p-1.5 rounded border border-gray-200 shadow-sm">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-brand-green"></span>High Irradiation (North)</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>Moderate (Central)</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>Rainy (South)</span>
        </div>
      </div>

      {/* Fast State Select Grid */}
      <div className="mt-4">
        <label className="text-[11px] font-medium text-gray-600 block mb-2">
          Or Quick-Jump to State Capital Region:
        </label>
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-50 rounded-lg border border-gray-100">
          {NIGERIAN_STATES.map((st) => {
            const isSelected = selectedState.toLowerCase() === st.name.toLowerCase();
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleStateClick(st)}
                className={`px-2 py-1 rounded text-xs transition-all ${
                  isSelected
                    ? "bg-brand-green text-white font-medium"
                    : "bg-white text-gray-700 border border-gray-200 hover:border-brand-green/30"
                } cursor-pointer`}
              >
                {st.name} <span className="opacity-60 text-[10px]">({st.psh}h)</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
