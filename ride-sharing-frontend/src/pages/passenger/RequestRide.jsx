
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import {
  ArrowLeft,
  MapPin,
  CarFront,
  IndianRupee,
  Route,
  Loader2,
  LocateFixed,
  Clock,
  Crosshair,
  Sparkles,
  ShieldCheck,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";

import {
  getFareConfig,
  createRideRequest,
} from "../../api/rideRequestApi";

const DEFAULT_CENTER = [16.5062, 80.648];

// No API key required. Public Photon search and OSRM routing.
const PHOTON = "https://photon.komoot.io/api";
const PHOTON_REVERSE = "https://photon.komoot.io/reverse";
const OSRM = "https://router.project-osrm.org/route/v1/driving";

// =====================================================
// MAP MARKERS
// =====================================================

const makeIcon = (color) =>
  L.divIcon({
    className: "ride-marker-container",
    html: `
      <div style="
        width:30px;
        height:30px;
        background:${color};
        border:4px solid #0E1318;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 3px 12px #0008;
        display:flex;
        align-items:center;
        justify-content:center;
      ">
        <span style="
          background:#0E1318;
          width:7px;
          height:7px;
          border-radius:50%;
        "></span>
      </div>
    `,
    iconSize: [30, 38],
    iconAnchor: [15, 34],
  });

const pickupIcon = makeIcon("#E8FF3D");
const destinationIcon = makeIcon("#ef4444");

const makeLocation = (latitude, longitude, label) => ({
  latitude,
  longitude,
  label:
    label ||
    `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
});

// =====================================================
// DARK MAP STYLING
// =====================================================

const leafletDarkCss = `
  .ride-map .leaflet-tile-pane {
    filter: invert(1) hue-rotate(180deg)
      brightness(0.85) contrast(0.9) saturate(0.5);
  }

  .ride-map .leaflet-bar a,
  .ride-map .leaflet-bar a:hover {
    background-color: #0E1318;
    color: #E8FF3D;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }

  .ride-map .leaflet-bar a:hover {
    background-color: #161d24;
  }

  .ride-map .leaflet-bar {
    border: 1px solid rgba(255,255,255,0.1);
    box-shadow: none;
  }

  .ride-map .leaflet-popup-content-wrapper,
  .ride-map .leaflet-popup-tip {
    background: #0E1318;
    color: #fff;
    border: 1px solid rgba(255,255,255,0.1);
  }

  .ride-map .leaflet-control-attribution {
    background: rgba(8,11,14,0.75);
    color: #94a3b8;
  }

  .ride-map .leaflet-control-attribution a {
    color: #cbd5e1;
  }
`;

// =====================================================
// PLACE SEARCH — PHOTON AUTOCOMPLETE
// =====================================================

const PlaceSearch = ({
  color,
  placeholder,
  ariaLabel,
  label,
  active,
  onActivate,
  onSelect,
  onClear,
}) => {
  const [query, setQuery] = useState(label || "");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const wrapperRef = useRef(null);
  const lastSetRef = useRef(label || "");

  // Synchronize changes made by GPS, map clicks, or marker dragging.
  useEffect(() => {
    lastSetRef.current = label || "";
    setQuery(label || "");
    setResults([]);
    setOpen(false);
    setSearched(false);
  }, [label]);

  // Debounced autocomplete search.
  useEffect(() => {
    if (query === lastSetRef.current) return;

    const text = query.trim();

    if (text.length < 2) {
      setResults([]);
      setOpen(false);
      setSearched(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          q: text,
          limit: "8",
          lang: "en",
        });

        // Bias results toward the currently visible map area.
        const map = window.__rideRequestMap;

        if (map) {
          const center = map.getCenter();
          params.set("lat", String(center.lat));
          params.set("lon", String(center.lng));
        }

        const response = await fetch(
          `${PHOTON}/?${params.toString()}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          }
        );

        if (!response.ok) {
          throw new Error(
            `Place search failed (${response.status})`
          );
        }

        const data = await response.json();

        const places = (data.features || [])
          .map((feature) => {
            const properties = feature.properties || {};
            const coordinates = feature.geometry?.coordinates;

            if (
              !Array.isArray(coordinates) ||
              !Number.isFinite(coordinates[0]) ||
              !Number.isFinite(coordinates[1])
            ) {
              return null;
            }

            const name =
              properties.name ||
              properties.street ||
              properties.locality ||
              properties.city ||
              "Unnamed location";

            const addressParts = [
              properties.street &&
              properties.street !== name
                ? properties.street
                : null,
              properties.district,
              properties.city,
              properties.state,
              properties.country,
            ].filter(
              (value, index, array) =>
                value && array.indexOf(value) === index
            );

            return {
              id:
                properties.osm_type && properties.osm_id
                  ? `${properties.osm_type}-${properties.osm_id}`
                  : `${coordinates[0]}-${coordinates[1]}-${name}`,
              display_name: [
                name,
                ...addressParts.filter(
                  (part) => part !== name
                ),
              ].join(", "),
              lat: coordinates[1],
              lon: coordinates[0],
            };
          })
          .filter(Boolean);

        setResults(places);
        setSearched(true);
        setOpen(true);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Place search failed:", error);
          setResults([]);
          setSearched(true);
          setOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Close suggestions when clicking outside.
  useEffect(() => {
    const handler = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  const choose = (place) => {
    lastSetRef.current = place.display_name;
    setQuery(place.display_name);
    setResults([]);
    setOpen(false);
    onSelect(place);
  };

  const handleClear = () => {
    lastSetRef.current = "";
    setQuery("");
    setResults([]);
    setOpen(false);
    setSearched(false);
    onClear();
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div
        className="flex items-center gap-3 rounded-2xl border bg-black/30 px-3.5 py-3 transition"
        style={{
          borderColor: active
            ? `${color}80`
            : "rgba(255,255,255,0.1)",
          boxShadow: active
            ? `0 0 0 3px ${color}1A`
            : "none",
        }}
      >
        <span
          className="h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />

        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            onActivate();

            if (query.trim().length >= 2) {
              setOpen(true);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && results[0]) {
              event.preventDefault();
              choose(results[0]);
            }

            if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          aria-label={ariaLabel}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-white outline-none placeholder:font-normal placeholder:text-slate-500"
        />

        {loading ? (
          <Loader2
            size={16}
            className="shrink-0 animate-spin text-slate-400"
          />
        ) : query ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={15} />
          </button>
        ) : (
          <Search
            size={16}
            className="shrink-0 text-slate-500"
          />
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1318] p-1.5 shadow-xl shadow-black/60">
          {results.length > 0 ? (
            results.map((place) => {
              const [name, ...rest] =
                place.display_name.split(", ");

              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => choose(place)}
                  className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#E8FF3D]/[0.06]"
                >
                  <MapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-[#E8FF3D]"
                  />

                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-white">
                      {name}
                    </span>

                    <span className="block truncate text-xs text-slate-400">
                      {rest.join(", ")}
                    </span>
                  </span>
                </button>
              );
            })
          ) : (
            <p className="px-3 py-3 text-xs text-slate-400">
              {loading
                ? "Searching places..."
                : searched
                  ? "No matches found. Try another spelling or a nearby landmark."
                  : "Type at least 2 characters to search."}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

// =====================================================
// LOCATION ROW
// =====================================================

const LocationRow = ({ label, location, color }) => (
  <div className="flex items-start gap-3">
    <div
      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
      style={{
        backgroundColor: `${color}1A`,
        color,
      }}
    >
      <MapPin size={18} />
    </div>

    <div className="min-w-0">
      <p className="text-sm font-bold text-white">{label}</p>

      {location ? (
        <>
          <p className="mt-1 break-words text-xs text-slate-300">
            {location.label}
          </p>

          <p className="mt-0.5 text-[11px] text-slate-500">
            {location.latitude.toFixed(6)},{" "}
            {location.longitude.toFixed(6)}
          </p>
        </>
      ) : (
        <p className="mt-1 text-xs text-slate-500">
          Search a place or tap the map
        </p>
      )}
    </div>
  </div>
);

// =====================================================
// SUMMARY TILE
// =====================================================

const SummaryTile = ({ icon: Icon, label, value }) => (
  <div className="min-w-0 rounded-2xl border border-white/[0.06] bg-black/30 p-4">
    <div className="mb-2 flex items-center gap-2 text-slate-500">
      <Icon size={15} className="text-[#E8FF3D]" />
      <span className="text-[10px] font-bold uppercase tracking-wider">
        {label}
      </span>
    </div>

    <p className="truncate text-2xl font-black text-white">
      {value}
    </p>
  </div>
);

// =====================================================
// MAIN COMPONENT
// =====================================================

const RequestRide = () => {
  const navigate = useNavigate();

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const destinationMarkerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const selectionModeRef = useRef("destination");

  const [pickup, setPickup] = useState(null);
  const [destination, setDestination] = useState(null);
  const [selectionMode, setSelectionMode] =
    useState("destination");

  const [farePerKm, setFarePerKm] = useState(18);
  const [distanceKm, setDistanceKm] = useState(0);
  const [estimatedFare, setEstimatedFare] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(0);

  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingFare, setLoadingFare] = useState(true);
  const [calculatingRoute, setCalculatingRoute] = useState(false);
  const [requestingRide, setRequestingRide] = useState(false);

  useEffect(() => {
    selectionModeRef.current = selectionMode;
  }, [selectionMode]);

  const clearRoute = useCallback(() => {
    if (mapRef.current && routeLayerRef.current) {
      mapRef.current.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    setDistanceKm(0);
    setEstimatedFare(0);
    setDurationMinutes(0);
  }, []);

  // =====================================================
  // REVERSE GEOCODING
  // =====================================================

  const applyAddress = useCallback(
    async (type, location) => {
      try {
        const params = new URLSearchParams({
          lat: String(location.latitude),
          lon: String(location.longitude),
        });

        const response = await fetch(
          `${PHOTON_REVERSE}?${params}`
        );

        if (!response.ok) return;

        const data = await response.json();
        const properties = data.features?.[0]?.properties;

        if (!properties) return;

        const label = [
          properties.name,
          properties.street,
          properties.district,
          properties.city,
          properties.state,
          properties.country,
        ]
          .filter(
            (value, index, array) =>
              value && array.indexOf(value) === index
          )
          .join(", ");

        if (!label) return;

        const setter =
          type === "pickup" ? setPickup : setDestination;

        setter((current) =>
          current &&
          current.latitude === location.latitude &&
          current.longitude === location.longitude
            ? { ...current, label }
            : current
        );
      } catch (error) {
        console.error("Reverse geocoding failed:", error);
      }
    },
    []
  );

  // =====================================================
  // INITIALIZE MAP
  // =====================================================

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
    }).setView(DEFAULT_CENTER, 13);

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }
    ).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    map.on("click", (event) => {
      const location = makeLocation(
        event.latlng.lat,
        event.latlng.lng
      );

      if (selectionModeRef.current === "pickup") {
        setPickup(location);
        applyAddress("pickup", location);
        toast.success("Pickup location selected");
      } else {
        setDestination(location);
        applyAddress("destination", location);
        toast.success("Destination selected");
      }

      clearRoute();
    });

    mapRef.current = map;
    window.__rideRequestMap = map;

    const resizeTimer = setTimeout(
      () => map.invalidateSize(),
      100
    );

    return () => {
      clearTimeout(resizeTimer);

      if (window.__rideRequestMap === map) {
        delete window.__rideRequestMap;
      }

      map.remove();

      mapRef.current = null;
      pickupMarkerRef.current = null;
      destinationMarkerRef.current = null;
      routeLayerRef.current = null;
    };
  }, [clearRoute, applyAddress]);

  // =====================================================
  // LOAD FARE CONFIG
  // =====================================================

  useEffect(() => {
    let active = true;

    const loadFare = async () => {
      try {
        const config = await getFareConfig();
        const rate = Number(config?.farePerKm);

        if (active && Number.isFinite(rate) && rate > 0) {
          setFarePerKm(rate);
        }
      } catch (error) {
        console.error("Fare configuration error:", error);

        if (active) setFarePerKm(18);
      } finally {
        if (active) setLoadingFare(false);
      }
    };

    loadFare();

    return () => {
      active = false;
    };
  }, []);

  // =====================================================
  // PICKUP MARKER
  // =====================================================

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!pickup) {
      if (pickupMarkerRef.current) {
        map.removeLayer(pickupMarkerRef.current);
        pickupMarkerRef.current = null;
      }
      return;
    }

    const position = [pickup.latitude, pickup.longitude];

    if (pickupMarkerRef.current) {
      pickupMarkerRef.current.setLatLng(position);
    } else {
      const marker = L.marker(position, {
        icon: pickupIcon,
        draggable: true,
        title: "Pickup location",
      }).addTo(map);

      marker.bindPopup("Pickup location");

      marker.on("dragend", (event) => {
        const point = event.target.getLatLng();
        const location = makeLocation(point.lat, point.lng);

        setPickup(location);
        applyAddress("pickup", location);
        clearRoute();
      });

      pickupMarkerRef.current = marker;
    }
  }, [pickup, clearRoute, applyAddress]);

  // =====================================================
  // DESTINATION MARKER
  // =====================================================

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!destination) {
      if (destinationMarkerRef.current) {
        map.removeLayer(destinationMarkerRef.current);
        destinationMarkerRef.current = null;
      }
      return;
    }

    const position = [
      destination.latitude,
      destination.longitude,
    ];

    if (destinationMarkerRef.current) {
      destinationMarkerRef.current.setLatLng(position);
    } else {
      const marker = L.marker(position, {
        icon: destinationIcon,
        draggable: true,
        title: "Destination",
      }).addTo(map);

      marker.bindPopup("Destination");

      marker.on("dragend", (event) => {
        const point = event.target.getLatLng();
        const location = makeLocation(point.lat, point.lng);

        setDestination(location);
        applyAddress("destination", location);
        clearRoute();
      });

      destinationMarkerRef.current = marker;
    }
  }, [destination, clearRoute, applyAddress]);

  // =====================================================
  // SELECT A SEARCH RESULT
  // =====================================================

  const handleSelectPlace = (type, place) => {
    const latitude = Number(place.lat);
    const longitude = Number(place.lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      toast.error("Invalid location returned by place search.");
      return;
    }

    const location = makeLocation(
      latitude,
      longitude,
      place.display_name
    );

    if (type === "pickup") {
      setPickup(location);
      setSelectionMode("destination");
    } else {
      setDestination(location);
    }

    clearRoute();

    if (mapRef.current) {
      mapRef.current.setView(
        [latitude, longitude],
        16,
        { animate: true }
      );
    }
  };

  // =====================================================
  // GPS LOCATION
  // =====================================================

  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Your browser does not support location access.");
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = makeLocation(
          position.coords.latitude,
          position.coords.longitude
        );

        setPickup(location);
        setSelectionMode("destination");

        applyAddress("pickup", location);

        if (mapRef.current) {
          mapRef.current.setView(
            [location.latitude, location.longitude],
            16
          );
        }

        clearRoute();
        setLoadingLocation(false);

        toast.success("Current pickup location detected");
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLoadingLocation(false);

        toast.error(
          error.code === error.PERMISSION_DENIED
            ? "Please allow location access in your browser."
            : "Unable to detect your location. Try again."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // =====================================================
  // CALCULATE ROUTE
  // =====================================================

  const calculateRoute = async () => {
    if (!pickup || !destination) {
      toast.error("Select both pickup and destination.");
      return;
    }

    setCalculatingRoute(true);

    try {
      const coordinates =
        `${pickup.longitude},${pickup.latitude};` +
        `${destination.longitude},${destination.latitude}`;

      const response = await fetch(
        `${OSRM}/${coordinates}?overview=full&geometries=geojson`
      );

      if (!response.ok) {
        throw new Error("The routing service is unavailable.");
      }

      const data = await response.json();

      if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error("No drivable route was found.");
      }

      const route = data.routes[0];
      const km = route.distance / 1000;

      if (!Number.isFinite(km) || km <= 0) {
        throw new Error("Invalid route distance.");
      }

      if (routeLayerRef.current && mapRef.current) {
        mapRef.current.removeLayer(routeLayerRef.current);
      }

      routeLayerRef.current = L.geoJSON(route.geometry, {
        style: {
          color: "#E8FF3D",
          weight: 6,
          opacity: 0.9,
        },
      }).addTo(mapRef.current);

      mapRef.current.fitBounds(
        routeLayerRef.current.getBounds(),
        { padding: [40, 40] }
      );

      setDistanceKm(km);
      setEstimatedFare(Math.ceil(km * farePerKm));
      setDurationMinutes(route.duration / 60);

      toast.success("Route calculated successfully");
    } catch (error) {
      console.error("Route calculation failed:", error);
      clearRoute();

      toast.error(
        error.message || "Unable to calculate route."
      );
    } finally {
      setCalculatingRoute(false);
    }
  };

  // =====================================================
  // REQUEST RIDE
  // =====================================================

  const handleRequestRide = async () => {
    if (!pickup || !destination || distanceKm <= 0) {
      toast.error(
        "Select both locations and calculate the route first."
      );
      return;
    }

    let currentUser;

    try {
      currentUser = JSON.parse(
        localStorage.getItem("user") || "null"
      );
    } catch {
      toast.error("Please log in again.");
      return;
    }

    if (!currentUser?.id) {
      toast.error("Passenger information is unavailable.");
      return;
    }

    setRequestingRide(true);

    try {
      const requestData = {
        passengerId: currentUser.id,
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,
        destinationLatitude: destination.latitude,
        destinationLongitude: destination.longitude,
        distanceKm,
        estimatedFare,
      };

      const response = await createRideRequest(requestData);

      toast.success(
        response?.estimatedFare != null
          ? `Ride requested! Estimated fare ₹${response.estimatedFare}`
          : "Ride requested successfully!"
      );

      navigate("/passenger/dashboard");
    } catch (error) {
      console.error("Ride request failed:", error);

      const message =
        error?.response?.data?.message ||
        (typeof error?.response?.data === "string"
          ? error.response.data
          : "Failed to request ride.");

      toast.error(message);
    } finally {
      setRequestingRide(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  const cardClass =
    "rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 shadow-xl shadow-black/30 backdrop-blur-2xl";

  return (
    <div className="relative min-h-[calc(100vh-5rem)] overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">
      <style>{leafletDarkCss}</style>

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />
        <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />
      </div>

      <main className="relative z-10 mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:space-y-8 lg:px-8 lg:py-8">
        {/* HEADER */}

        <section className={`${cardClass} relative overflow-hidden p-5 sm:p-7 lg:p-8`}>
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.08] blur-3xl" />

          <div className="relative flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-[#E8FF3D]/30"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                <Sparkles size={13} />
                Instant Ride
              </div>

              <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                Request Instant Ride
              </h1>

              <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                Search your pickup and destination, or tap the
                map. Review your route and fare before requesting.
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
          {/* MAP AND SEARCH */}

          <div className={`min-w-0 overflow-visible ${cardClass}`}>
            <div className="p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3 border-b border-white/[0.06] pb-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8FF3D]/10 text-[#E8FF3D]">
                  <Crosshair size={20} />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#E8FF3D]" />
                    <h2 className="text-lg font-black">
                      Choose locations
                    </h2>
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Search for places or tap the map. Drag markers
                    to fine-tune your locations.
                  </p>
                </div>
              </div>

              <div className="relative z-30 space-y-3">
                <PlaceSearch
                  color="#E8FF3D"
                  placeholder="Search pickup location"
                  ariaLabel="Pickup location"
                  label={pickup?.label}
                  active={selectionMode === "pickup"}
                  onActivate={() => setSelectionMode("pickup")}
                  onSelect={(place) =>
                    handleSelectPlace("pickup", place)
                  }
                  onClear={() => {
                    setPickup(null);
                    clearRoute();
                  }}
                />

                <PlaceSearch
                  color="#f87171"
                  placeholder="Search destination"
                  ariaLabel="Destination"
                  label={destination?.label}
                  active={selectionMode === "destination"}
                  onActivate={() =>
                    setSelectionMode("destination")
                  }
                  onSelect={(place) =>
                    handleSelectPlace("destination", place)
                  }
                  onClear={() => {
                    setDestination(null);
                    clearRoute();
                  }}
                />

                <button
                  onClick={detectCurrentLocation}
                  disabled={loadingLocation}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-bold text-slate-200 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/[0.05] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loadingLocation ? (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <LocateFixed
                      size={17}
                      className="text-[#E8FF3D]"
                    />
                  )}
                  Use My Current Location as Pickup
                </button>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Map taps set the{" "}
                <span className="font-bold text-slate-300">
                  {selectionMode === "pickup"
                    ? "pickup"
                    : "destination"}
                </span>{" "}
                location.
              </p>
            </div>

            <div
              ref={mapContainerRef}
              className="ride-map isolate h-[420px] w-full bg-[#0E1318] sm:h-[520px]"
            />

            <div className="flex flex-wrap gap-4 border-t border-white/[0.06] p-4 text-xs text-slate-400 sm:px-6">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#E8FF3D]" />
                Pickup
              </span>

              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500" />
                Destination
              </span>

              <span className="flex items-center gap-2">
                <span className="h-1 w-5 rounded bg-[#E8FF3D]" />
                Route
              </span>
            </div>
          </div>

          {/* TRIP DETAILS */}

          <div className="min-w-0 space-y-6">
            <div className={`p-5 sm:p-6 ${cardClass}`}>
              <h2 className="text-lg font-black">Your trip</h2>
              <p className="mt-1 text-xs text-slate-400">
                Pickup and destination
              </p>

              <div className="mt-6 space-y-4">
                <LocationRow
                  label="Pickup location"
                  location={pickup}
                  color="#E8FF3D"
                />

                <div className="ml-5 h-4 border-l-2 border-dashed border-white/15" />

                <LocationRow
                  label="Destination"
                  location={destination}
                  color="#f87171"
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setPickup(null);
                    clearRoute();
                  }}
                  className="rounded-xl border border-white/10 px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.04]"
                >
                  Clear Pickup
                </button>

                <button
                  onClick={() => {
                    setDestination(null);
                    clearRoute();
                  }}
                  className="rounded-xl border border-white/10 px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.04]"
                >
                  Clear Destination
                </button>
              </div>

              <button
                onClick={calculateRoute}
                disabled={
                  !pickup ||
                  !destination ||
                  calculatingRoute
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3.5 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.25)] transition hover:bg-[#d8ef2e] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {calculatingRoute ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    Calculating...
                  </>
                ) : (
                  <>
                    <Route size={17} />
                    Calculate Route & Fare
                  </>
                )}
              </button>
            </div>

            {/* FARE SUMMARY */}

            <div className={`p-5 sm:p-6 ${cardClass}`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8FF3D]/10 text-[#E8FF3D]">
                  <CarFront size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-black">
                    Ride summary
                  </h2>
                  <p className="text-xs text-slate-400">
                    Estimated trip details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SummaryTile
                  icon={Route}
                  label="Distance"
                  value={
                    distanceKm > 0
                      ? `${distanceKm.toFixed(2)} km`
                      : "--"
                  }
                />

                <SummaryTile
                  icon={IndianRupee}
                  label="Fare"
                  value={
                    estimatedFare > 0
                      ? `₹${estimatedFare}`
                      : "--"
                  }
                />
              </div>

              <div className="mt-3 flex items-center justify-between rounded-2xl border border-white/[0.06] bg-black/30 p-4">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-300">
                  <Clock
                    size={16}
                    className="text-[#E8FF3D]"
                  />
                  Driving time
                </span>

                <span className="text-lg font-black text-[#E8FF3D]">
                  {durationMinutes > 0
                    ? `${Math.ceil(durationMinutes)} min`
                    : "--"}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <span className="text-sm text-slate-400">
                  Rate per kilometer
                </span>

                <span className="font-black text-white">
                  {loadingFare
                    ? "Loading..."
                    : `₹${farePerKm}/km`}
                </span>
              </div>

              <button
                onClick={handleRequestRide}
                disabled={
                  requestingRide ||
                  !pickup ||
                  !destination ||
                  distanceKm <= 0
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-4 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.25)] transition hover:bg-[#d8ef2e] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {requestingRide ? (
                  <>
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />
                    Requesting Ride...
                  </>
                ) : (
                  <>
                    <CarFront size={19} />
                    Request Instant Ride
                  </>
                )}
              </button>
            </div>

            {/* INFORMATION */}

            <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.04] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={22}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />

                <div>
                  <h3 className="font-bold">
                    Estimated fare
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    The displayed fare is an estimate. Your backend
                    should validate the route distance and calculate
                    the final fare before accepting the request.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default RequestRide;
