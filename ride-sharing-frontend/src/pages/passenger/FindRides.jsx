import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Search,
    MapPin,
    CalendarDays,
    Clock3,
    Users,
    IndianRupee,
    ArrowRight,
    CarFront,
    X,
    Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const API_URL = "http://localhost:8080";

const FindRides = () => {
    const navigate = useNavigate();

    // =========================
    // STATE
    // =========================

    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);

    const [pickup, setPickup] = useState("");
    const [drop, setDrop] = useState("");
    const [date, setDate] = useState("");

    // =========================
    // LOAD RIDES
    // =========================

    useEffect(() => {
        const fetchRides = async () => {
            try {
                setLoading(true);

                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/rides`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setRides(response.data || []);
            } catch (error) {
                console.error("Error loading rides:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    toast.error(
                        "Session expired. Please login again."
                    );

                    navigate("/login");
                    return;
                }

                toast.error("Failed to load rides.");
            } finally {
                setLoading(false);
            }
        };

        fetchRides();
    }, [navigate]);

    // =========================
    // FILTER RIDES
    // =========================

    const filteredRides = useMemo(() => {
        return rides.filter((ride) => {
            const status = String(
                ride.status || ""
            ).toUpperCase();

            const availableSeats = Number(
                ride.availableSeats || 0
            );

            // Only available rides with open seats
            if (status && status !== "AVAILABLE") {
                return false;
            }

            if (availableSeats <= 0) {
                return false;
            }

            // Pickup filter
            if (pickup.trim()) {
                const ridePickup = String(
                    ride.pickupLocation || ""
                ).toLowerCase();

                if (
                    !ridePickup.includes(
                        pickup.trim().toLowerCase()
                    )
                ) {
                    return false;
                }
            }

            // Drop filter
            if (drop.trim()) {
                const rideDrop = String(
                    ride.dropLocation || ""
                ).toLowerCase();

                if (
                    !rideDrop.includes(
                        drop.trim().toLowerCase()
                    )
                ) {
                    return false;
                }
            }

            // Date filter
            if (date && ride.rideDate !== date) {
                return false;
            }

            return true;
        });
    }, [rides, pickup, drop, date]);

    // =========================
    // CLEAR FILTERS
    // =========================

    const clearFilters = () => {
        setPickup("");
        setDrop("");
        setDate("");
    };

    // =========================
    // VIEW RIDE
    // =========================

    const viewRide = (rideId) => {
        navigate(`/passenger/rides/${rideId}`);
    };

    return (
        <div className="relative min-h-[calc(100vh-5rem)] overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                GLOBAL AMBIENT GLOWS
            ===================================================== */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute right-1/4 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>

            {/* =====================================================
                MAIN CONTENT
            ===================================================== */}

            <main className="relative z-10 mx-auto w-full max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                {/* =================================================
                    PAGE HEADER
                ================================================= */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                    <div className="min-w-0">

                        <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                            <Sparkles
                                size={13}
                                className="text-[#E8FF3D]"
                            />

                            <span>
                                Live Mobility Network
                            </span>
                        </div>

                        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                            Find Rides
                        </h1>

                        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                            Discover and book scheduled journeys
                            from verified drivers with zero peak
                            surge.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        <span className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1318]/80 px-4 py-2.5 text-xs font-bold text-slate-300 backdrop-blur-xl">

                            <span className="h-2 w-2 animate-ping rounded-full bg-[#E8FF3D]" />

                            <span>
                                {loading
                                    ? "Scanning..."
                                    : `${filteredRides.length} available ride${
                                          filteredRides.length !== 1
                                              ? "s"
                                              : ""
                                      }`}
                            </span>
                        </span>
                    </div>
                </div>

                {/* =================================================
                    SEARCH & FILTER PANEL
                ================================================= */}

                <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/30 backdrop-blur-2xl sm:p-7">

                    <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#E8FF3D]/[0.06] blur-3xl" />

                    {/* SEARCH HEADING */}

                    <div className="mb-6 flex flex-col gap-4 border-b border-white/[0.06] pb-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                <Search size={18} />
                            </div>

                            <div className="min-w-0">
                                <h2 className="text-base font-black text-white">
                                    Route & Schedule Filter
                                </h2>

                                <p className="text-xs text-slate-400">
                                    Filter by starting point,
                                    destination waypoint, or travel
                                    date
                                </p>
                            </div>
                        </div>

                        {(pickup || drop || date) && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="flex w-fit items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white"
                            >
                                <X size={13} />
                                <span>Reset Filters</span>
                            </button>
                        )}
                    </div>

                    {/* SEARCH INPUTS */}

                    <div className="grid gap-4 lg:grid-cols-3">

                        {/* PICKUP */}

                        <div className="min-w-0">

                            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                                Pickup Location
                            </label>

                            <div className="relative">

                                <MapPin
                                    size={17}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#E8FF3D]"
                                />

                                <input
                                    type="text"
                                    value={pickup}
                                    onChange={(e) =>
                                        setPickup(e.target.value)
                                    }
                                    placeholder="Starting point or city..."
                                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-3 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-[#E8FF3D] focus:ring-1 focus:ring-[#E8FF3D] sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* DROP */}

                        <div className="min-w-0">

                            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                                Destination Point
                            </label>

                            <div className="relative">

                                <MapPin
                                    size={17}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400"
                                />

                                <input
                                    type="text"
                                    value={drop}
                                    onChange={(e) =>
                                        setDrop(e.target.value)
                                    }
                                    placeholder="Where do you want to go?"
                                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-3 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-[#E8FF3D] focus:ring-1 focus:ring-[#E8FF3D] sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* DATE */}

                        <div className="min-w-0">

                            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                                Travel Date
                            </label>

                            <div className="relative">

                                <CalendarDays
                                    size={17}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) =>
                                        setDate(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-3 pl-10 pr-4 text-xs text-white outline-none transition focus:border-[#E8FF3D] focus:ring-1 focus:ring-[#E8FF3D] sm:text-sm"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* =================================================
                    RESULTS
                ================================================= */}

                {loading ? (
                    <div className="grid gap-5 xl:grid-cols-2">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="h-64 animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.02]"
                            />
                        ))}
                    </div>
                ) : filteredRides.length === 0 ? (
                    /* =================================================
                       EMPTY STATE
                    ================================================= */

                    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-[#0E1318]/60 p-8 text-center backdrop-blur-xl">

                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                            <CarFront size={28} />
                        </div>

                        <h3 className="mt-5 text-lg font-black text-white">
                            No Matching Rides Found
                        </h3>

                        <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
                            We couldn't find any scheduled rides
                            matching your search criteria. Try
                            clearing or expanding your route filters.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-6 flex items-center gap-2 rounded-2xl bg-[#E8FF3D] px-6 py-3 text-xs font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.25)] transition hover:bg-[#d8ef2e] sm:text-sm"
                        >
                            <Search size={15} />
                            <span>
                                Show All Available Rides
                            </span>
                        </button>
                    </div>
                ) : (
                    /* =================================================
                       RIDE CARDS
                    ================================================= */

                    <div className="grid gap-5 xl:grid-cols-2">

                        {filteredRides.map((ride) => {

                            const seats = Number(
                                ride.availableSeats || 0
                            );

                            const price = Number(
                                ride.price || 0
                            );

                            return (
                                <article
                                    key={ride.id}
                                    className="group min-w-0 rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-2xl transition duration-300 hover:border-[#E8FF3D]/40 hover:bg-[#11171E] sm:p-6"
                                >

                                    {/* CARD HEADER */}

                                    <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-4">

                                        <div className="flex min-w-0 items-center gap-3">

                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                                <CarFront size={20} />
                                            </div>

                                            <div className="min-w-0">

                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                    Ride
                                                </p>

                                                <p className="truncate text-sm font-black text-white">
                                                    Ride #{ride.id}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3 py-1 text-xs font-bold text-[#E8FF3D]">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#E8FF3D]" />
                                            <span>
                                                AVAILABLE
                                            </span>
                                        </span>
                                    </div>

                                    {/* ROUTE */}

                                    <div className="mt-5 flex gap-4">

                                        <div className="flex shrink-0 flex-col items-center">

                                            <div className="h-3 w-3 rounded-full border-2 border-[#E8FF3D] shadow-[0_0_8px_rgba(232,255,61,0.6)]" />

                                            <div className="my-1 h-12 border-l border-dashed border-slate-700" />

                                            <div className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                                        </div>

                                        <div className="min-w-0 flex-1 space-y-4">

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                    Pickup Location
                                                </p>

                                                <p className="mt-0.5 truncate text-sm font-bold text-white">
                                                    {ride.pickupLocation ||
                                                        "Pickup location"}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                    Destination Point
                                                </p>

                                                <p className="mt-0.5 truncate text-sm font-bold text-white">
                                                    {ride.dropLocation ||
                                                        "Drop location"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIDE PARAMETERS */}

                                    <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">

                                        {/* DATE */}

                                        <RideParameter
                                            icon={CalendarDays}
                                            label="Date"
                                            value={
                                                ride.rideDate ||
                                                "—"
                                            }
                                        />

                                        {/* TIME */}

                                        <RideParameter
                                            icon={Clock3}
                                            label="Time"
                                            value={
                                                ride.rideTime ||
                                                "—"
                                            }
                                        />

                                        {/* SEATS */}

                                        <RideParameter
                                            icon={Users}
                                            label="Seats"
                                            value={`${seats} Left`}
                                        />

                                        {/* PRICE */}

                                        <div className="min-w-0 rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.05] p-3">

                                            <div className="flex items-center gap-1 text-[#E8FF3D]">

                                                <IndianRupee size={14} />

                                                <span className="text-[10px] font-bold uppercase">
                                                    Fare
                                                </span>
                                            </div>

                                            <p className="mt-1.5 truncate text-xs font-black text-[#E8FF3D]">
                                                ₹
                                                {price.toLocaleString(
                                                    "en-IN"
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* CARD FOOTER */}

                                    <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">

                                        <p className="text-xs text-slate-400">
                                            Seats remaining:{" "}
                                            <span className="font-bold text-white">
                                                {seats} seat
                                                {seats !== 1
                                                    ? "s"
                                                    : ""}
                                            </span>
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                viewRide(
                                                    ride.id
                                                )
                                            }
                                            className="flex items-center justify-center gap-2 rounded-xl bg-[#E8FF3D] px-4 py-2 text-xs font-black text-slate-950 shadow-[0_0_20px_rgba(232,255,61,0.25)] transition hover:scale-[1.02] hover:bg-[#d8ef2e] active:scale-[0.98]"
                                        >
                                            <span>
                                                View & Book
                                            </span>

                                            <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

// =====================================================
// RIDE PARAMETER
// =====================================================

const RideParameter = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="min-w-0 rounded-2xl border border-white/[0.04] bg-black/40 p-3">

            <div className="flex items-center gap-1.5 text-slate-400">

                <Icon
                    size={14}
                    className="shrink-0 text-[#E8FF3D]"
                />

                <span className="text-[10px] font-bold uppercase">
                    {label}
                </span>
            </div>

            <p className="mt-1.5 truncate text-xs font-bold text-slate-200">
                {value}
            </p>
        </div>
    );
};

export default FindRides;