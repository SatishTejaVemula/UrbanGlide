import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    CarFront,
    Clock3,
    IndianRupee,
    Loader2,
    ShieldCheck,
    Star,
    Users,
    Phone,
    UserRound,
    ChevronRight,
    Sparkles,
    RefreshCw,
    CheckCircle2,
} from "lucide-react";

import PassengerSidebar from "../../components/passenger/PassengerSidebar";
import PassengerTopbar from "../../components/passenger/PassengerTopbar";

const API_URL = "http://localhost:8080";

// =========================================================
// LOCAL STORAGE CACHE
// =========================================================

const CACHE_DURATION = 5 * 60 * 1000;

const getRideCacheKey = (id) => `ride_details_${id}`;

const getDriverCacheKey = (driverId) =>
    `driver_profile_${driverId}`;

// =========================================================
// GET CACHED DATA
// =========================================================

const getCachedData = (key) => {
    try {
        const cached = localStorage.getItem(key);

        if (!cached) {
            return null;
        }

        const parsed = JSON.parse(cached);

        if (!parsed?.data || !parsed?.timestamp) {
            localStorage.removeItem(key);
            return null;
        }

        const isExpired =
            Date.now() - parsed.timestamp > CACHE_DURATION;

        if (isExpired) {
            localStorage.removeItem(key);
            return null;
        }

        return parsed.data;
    } catch (error) {
        console.error("Failed to read cache:", error);
        localStorage.removeItem(key);
        return null;
    }
};

// =========================================================
// SAVE CACHED DATA
// =========================================================

const setCachedData = (key, data) => {
    try {
        localStorage.setItem(
            key,
            JSON.stringify({
                data,
                timestamp: Date.now(),
            })
        );
    } catch (error) {
        console.error("Failed to save cache:", error);
    }
};

// =========================================================
// REMOVE CACHE
// =========================================================

const removeCachedData = (key) => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error("Failed to remove cache:", error);
    }
};

// =========================================================
// COMPONENT
// =========================================================

const RideDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [ride, setRide] = useState(null);
    const [driver, setDriver] = useState(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [sidebarOpen, setSidebarOpen] = useState(false);

    // =====================================================
    // LOAD RIDE WHEN ID CHANGES
    // =====================================================

    useEffect(() => {
        loadRide();
    }, [id]);

    // =====================================================
    // LOAD RIDE
    // =====================================================

    const loadRide = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        if (!id) {
            toast.error("Ride information unavailable.");
            navigate("/passenger/rides");
            return;
        }

        try {
            setLoading(true);

            const rideCacheKey = getRideCacheKey(id);

            const cachedRide = getCachedData(rideCacheKey);

            // =================================================
            // LOAD RIDE FROM CACHE
            // =================================================

            if (cachedRide) {

                setRide(cachedRide);

                if (cachedRide.driverId) {
                    await loadDriver(
                        cachedRide.driverId,
                        token
                    );
                }

                return;
            }

            // =================================================
            // FETCH RIDE FROM API
            // =================================================

            const response = await axios.get(
                `${API_URL}/api/rides/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const rideData = response.data;

            setRide(rideData);

            setCachedData(
                rideCacheKey,
                rideData
            );

            // =================================================
            // LOAD DRIVER
            // =================================================

            if (rideData.driverId) {
                await loadDriver(
                    rideData.driverId,
                    token
                );
            }
        } catch (error) {
            console.error(
                "Failed to load ride:",
                error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                toast.error(
                    "Session expired. Please login again."
                );

                navigate("/login");
                return;
            }

            if (error.response?.status === 404) {
                removeCachedData(
                    getRideCacheKey(id)
                );

                toast.error("Ride not found.");

                navigate(
                    "/passenger/rides",
                    {
                        replace: true,
                    }
                );

                return;
            }

            toast.error(
                error.response?.data?.message ||
                    "Unable to load ride."
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // LOAD DRIVER
    // =====================================================

    const loadDriver = async (
        driverId,
        token
    ) => {
        if (!driverId) {
            return;
        }

        try {
            const driverCacheKey =
                getDriverCacheKey(driverId);

            const cachedDriver =
                getCachedData(driverCacheKey);

            // =================================================
            // DRIVER FROM CACHE
            // =================================================

            if (cachedDriver) {

                setDriver(cachedDriver);
                return;
            }

            // =================================================
            // DRIVER FROM API
            // =================================================

            const response = await axios.get(
                `${API_URL}/api/rides/driver-profile/${driverId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const driverData = response.data;

            setDriver(driverData);

            setCachedData(
                driverCacheKey,
                driverData
            );
        } catch (error) {
            console.error(
                "Failed to load driver profile:",
                error
            );

            setDriver(null);
        }
    };

    // =====================================================
    // REFRESH RIDE
    // =====================================================

    const refreshRide = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        try {
            setRefreshing(true);

            removeCachedData(
                getRideCacheKey(id)
            );

            if (ride?.driverId) {
                removeCachedData(
                    getDriverCacheKey(
                        ride.driverId
                    )
                );
            }

            const rideResponse = await axios.get(
                `${API_URL}/api/rides/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const freshRide = rideResponse.data;

            setRide(freshRide);

            setCachedData(
                getRideCacheKey(id),
                freshRide
            );

            setDriver(null);

            if (freshRide.driverId) {
                await loadDriver(
                    freshRide.driverId,
                    token
                );
            }

            toast.success(
                "Ride details refreshed."
            );
        } catch (error) {
            console.error(
                "Failed to refresh ride:",
                error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                toast.error(
                    "Session expired. Please login again."
                );

                navigate("/login");
                return;
            }

            if (error.response?.status === 404) {
                removeCachedData(
                    getRideCacheKey(id)
                );

                toast.error("Ride not found.");

                navigate(
                    "/passenger/rides",
                    {
                        replace: true,
                    }
                );

                return;
            }

            toast.error(
                error.response?.data?.message ||
                    "Unable to refresh ride."
            );
        } finally {
            setRefreshing(false);
        }
    };

    // =====================================================
    // DATE FORMAT
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
            }
        );
    };

    // =====================================================
    // OPEN DRIVER PROFILE
    // =====================================================

    const openDriverProfile = () => {
        if (!ride?.driverId) {
            toast.error(
                "Driver information unavailable."
            );

            return;
        }

        navigate(
            `/profile/${ride.driverId}`
        );
    };

    // =====================================================
    // BOOK RIDE
    // =====================================================

    const handleBookRide = () => {
        if (!isAvailable) {
            toast.error(
                "This ride is no longer available."
            );

            return;
        }

        if (!ride?.driverId) {
            toast.error(
                "Driver information is unavailable."
            );

            return;
        }

        navigate(
            `/passenger/rides/${ride.id}/book`
        );
    };

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        toast.success(
            "Logged out successfully."
        );

        navigate(
            "/login",
            {
                replace: true,
            }
        );
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] text-white">
                <div className="flex flex-col items-center gap-4">
                    <Loader2
                        size={24}
                        className="animate-spin text-[#E8FF3D]"
                    />

                    <p className="text-sm text-slate-500">
                        Loading ride details...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // NO RIDE
    // =====================================================

    if (!ride) {
        return null;
    }

    // =====================================================
    // RIDE STATUS
    // =====================================================

    const rideStatus = String(
        ride.status || ""
    ).toUpperCase();

    const isAvailable =
        rideStatus === "AVAILABLE" &&
        Number(ride.availableSeats || 0) > 0;

    // =====================================================
    // DRIVER DATA
    // =====================================================

    const driverName =
        driver?.name ||
        driver?.driverName ||
        `Driver ${ride.driverId || ""}`;

    const driverRating =
        driver?.rating !== null &&
        driver?.rating !== undefined
            ? Number(driver.rating).toFixed(1)
            : "New";

    const driverPhone =
        driver?.phone ||
        driver?.driverPhone ||
        "";

    const driverEmail =
        driver?.email ||
        driver?.driverEmail ||
        "";

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                GLOBAL AMBIENT GLOWS
            ====================================================== */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute right-1/4 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>


            {/* =====================================================
                CONTENT
            ====================================================== */}

            <div>


                {/* =================================================
                    MAIN
                ================================================== */}

                <main className="mx-auto max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* =================================================
                        PAGE HEADER
                    ================================================== */}

                    <motion.div
                        initial={{
                            opacity: 0,
                            y: 15,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        transition={{
                            duration: 0.35,
                        }}
                        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
                    >
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                                <Sparkles size={13} />

                                <span>
                                    Ride Details
                                </span>
                            </div>

                            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                                Your Journey
                            </h1>

                            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                Review the route, journey
                                information and verify your
                                driver before booking.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                            {/* STATUS */}

                            <span
                                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold backdrop-blur-xl ${
                                    isAvailable
                                        ? "border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06] text-[#E8FF3D]"
                                        : "border-red-500/20 bg-red-500/[0.06] text-red-400"
                                }`}
                            >
                                <span
                                    className={`h-2 w-2 rounded-full ${
                                        isAvailable
                                            ? "animate-pulse bg-[#E8FF3D]"
                                            : "bg-red-400"
                                    }`}
                                />

                                {rideStatus ||
                                    "UNKNOWN"}
                            </span>

                            {/* REFRESH */}

                            <button
                                type="button"
                                onClick={refreshRide}
                                disabled={refreshing}
                                className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1318]/80 px-4 py-2.5 text-xs font-bold text-slate-300 backdrop-blur-xl transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={15}
                                    className={
                                        refreshing
                                            ? "animate-spin"
                                            : ""
                                    }
                                />

                                <span className="hidden sm:inline">
                                    Refresh
                                </span>
                            </button>

                            {/* BACK */}

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/passenger/rides"
                                    )
                                }
                                className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1318]/80 px-4 py-2.5 text-xs font-bold text-slate-300 backdrop-blur-xl transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white"
                            >
                                <ArrowLeft size={15} />

                                <span className="hidden sm:inline">
                                    Back to Rides
                                </span>
                            </button>
                        </div>
                    </motion.div>

                    {/* =================================================
                        MAIN GRID
                    ================================================== */}

                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">

                        {/* =================================================
                            LEFT SIDE
                        ================================================== */}

                        <motion.div
                            initial={{
                                opacity: 0,
                                x: -15,
                            }}
                            animate={{
                                opacity: 1,
                                x: 0,
                            }}
                            transition={{
                                duration: 0.4,
                            }}
                            className="space-y-6"
                        >

                            {/* =================================================
                                ROUTE CARD
                            ================================================== */}

                            <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-2xl sm:p-7">

                                <div className="pointer-events-none absolute -right-24 -top-24 h-52 w-52 rounded-full bg-[#E8FF3D]/[0.05] blur-3xl" />

                                <div className="relative flex items-center justify-between border-b border-white/[0.06] pb-5">

                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                            <CarFront size={20} />
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Route
                                            </p>

                                            <p className="mt-0.5 text-sm font-black text-white">
                                                Ride #{ride.id}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                                            isAvailable
                                                ? "border-[#E8FF3D]/30 bg-[#E8FF3D]/10 text-[#E8FF3D]"
                                                : "border-red-500/30 bg-red-500/10 text-red-400"
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                isAvailable
                                                    ? "bg-[#E8FF3D]"
                                                    : "bg-red-400"
                                            }`}
                                        />

                                        {rideStatus}
                                    </span>
                                </div>

                                {/* ROUTE */}

                                <div className="relative mt-8 flex gap-4">

                                    <div className="flex flex-col items-center">
                                        <div className="h-3.5 w-3.5 rounded-full border-2 border-[#E8FF3D] shadow-[0_0_10px_rgba(232,255,61,0.6)]" />

                                        <div className="my-1 h-16 border-l border-dashed border-slate-700" />

                                        <div className="h-3.5 w-3.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]" />
                                    </div>

                                    <div className="min-w-0 flex-1 space-y-7">
                                        <Location
                                            label="Pickup Location"
                                            value={
                                                ride.pickupLocation
                                            }
                                        />

                                        <Location
                                            label="Destination Point"
                                            value={
                                                ride.dropLocation
                                            }
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* =================================================
                                JOURNEY INFORMATION
                            ================================================== */}

                            <section className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-2xl sm:p-7">

                                <div className="mb-5 flex items-center gap-3 border-b border-white/[0.06] pb-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                        <CalendarDays size={18} />
                                    </div>

                                    <div>
                                        <h2 className="text-base font-black text-white">
                                            Journey Information
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            Everything about this ride
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <InfoCard
                                        icon={CalendarDays}
                                        label="Date"
                                        value={formatDate(
                                            ride.rideDate
                                        )}
                                    />

                                    <InfoCard
                                        icon={Clock3}
                                        label="Departure"
                                        value={
                                            ride.rideTime
                                        }
                                    />

                                    <InfoCard
                                        icon={Users}
                                        label="Available"
                                        value={`${ride.availableSeats || 0} seats`}
                                    />

                                    <InfoCard
                                        icon={IndianRupee}
                                        label="Fare"
                                        value={`₹${Number(
                                            ride.price || 0
                                        ).toLocaleString(
                                            "en-IN"
                                        )}`}
                                        accent
                                    />
                                </div>
                            </section>

                            <section className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/80 p-5 backdrop-blur-xl sm:p-6">

                                <div className="flex gap-4">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                                        <CheckCircle2 size={21} />
                                    </div>

                                    <div>
                                        <h3 className="font-black text-white">
                                            Travel with confidence
                                        </h3>

                                        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                                            RideFlow connects you
                                            with registered users.
                                            Always verify the ride
                                            and driver details
                                            before departure.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </motion.div>

                        {/* =================================================
                            RIGHT SIDE
                        ================================================== */}

                        <motion.aside
                            initial={{
                                opacity: 0,
                                x: 15,
                            }}
                            animate={{
                                opacity: 1,
                                x: 0,
                            }}
                            transition={{
                                duration: 0.4,
                            }}
                            className="xl:sticky xl:top-24 xl:self-start"
                        >

                            <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/95 shadow-2xl shadow-black/30 backdrop-blur-2xl">

                                {/* =================================================
                                    DRIVER CARD
                                ================================================== */}

                                <div className="border-b border-white/[0.06]">

                                    {/* DRIVER HEADER */}

                                    <button
                                        type="button"
                                        onClick={
                                            openDriverProfile
                                        }
                                        disabled={
                                            !ride.driverId
                                        }
                                        className="group w-full p-5 text-left transition duration-200 hover:bg-white/[0.025] disabled:cursor-not-allowed sm:p-6"
                                    >

                                        <div className="flex items-center justify-between gap-3">

                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                                                    Your Driver
                                                </p>

                                                <p className="mt-1 text-[11px] text-slate-600">
                                                    Cross-verify before booking
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#E8FF3D] opacity-80 transition group-hover:opacity-100">
                                                <span className="hidden sm:inline">
                                                    View Profile
                                                </span>

                                                <ChevronRight
                                                    size={16}
                                                    className="transition-transform group-hover:translate-x-1"
                                                />
                                            </div>
                                        </div>

                                        {/* DRIVER */}

                                        <div className="mt-5 flex items-center gap-4">

                                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-xl font-black text-[#E8FF3D]">

                                                {driver?.profileImage ? (
                                                    <img
                                                        src={getProfileImageUrl(
                                                            driver.profileImage
                                                        )}
                                                        alt={
                                                            driverName
                                                        }
                                                        className="h-full w-full object-cover"
                                                        onError={(
                                                            event
                                                        ) => {
                                                            event.currentTarget.style.display =
                                                                "none";
                                                        }}
                                                    />
                                                ) : (
                                                    driverName
                                                        ?.charAt(
                                                            0
                                                        )
                                                        ?.toUpperCase() ||
                                                    "D"
                                                )}
                                            </div>

                                            <div className="min-w-0">

                                                <h2 className="truncate text-lg font-black text-white">
                                                    {driverName}
                                                </h2>

                                                <div className="mt-1 flex flex-wrap items-center gap-2">

                                                    <div className="flex items-center gap-1 text-yellow-400">
                                                        <Star
                                                            size={
                                                                13
                                                            }
                                                            fill="currentColor"
                                                        />

                                                        <span className="text-xs font-bold">
                                                            {
                                                                driverRating
                                                            }
                                                        </span>
                                                    </div>

                                                    <span className="text-slate-700">
                                                        •
                                                    </span>

                                                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                                                        <ShieldCheck
                                                            size={
                                                                13
                                                            }
                                                        />

                                                        Verified
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* DRIVER CONTACT */}

                                        {driverPhone && (
                                            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.04] bg-black/40 p-3">

                                                <Phone
                                                    size={15}
                                                    className="shrink-0 text-[#E8FF3D]"
                                                />

                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                        Contact
                                                    </p>

                                                    <p className="mt-1 truncate text-sm font-semibold text-slate-300">
                                                        {
                                                            driverPhone
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {driverEmail && (
                                            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-white/[0.04] bg-black/40 p-3">

                                                <UserRound
                                                    size={15}
                                                    className="shrink-0 text-slate-500"
                                                />

                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                        Email
                                                    </p>

                                                    <p className="mt-1 truncate text-xs font-semibold text-slate-400">
                                                        {
                                                            driverEmail
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-600">
                                            <ShieldCheck
                                                size={13}
                                            />

                                            <span>
                                                Click to verify
                                                complete driver
                                                profile
                                            </span>
                                        </div>
                                    </button>
                                </div>

                                {/* =================================================
                                    PRICE / BOOK
                                ================================================== */}

                                <div className="p-5 sm:p-6">

                                    <div className="flex items-end justify-between">

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Price per seat
                                            </p>

                                            <p className="mt-1 text-3xl font-black text-[#E8FF3D]">
                                                ₹
                                                {Number(
                                                    ride.price ||
                                                        0
                                                ).toLocaleString(
                                                    "en-IN"
                                                )}
                                            </p>
                                        </div>

                                        <p className="text-xs text-slate-500">
                                            / passenger
                                        </p>
                                    </div>
                                    {/* BOOK */}

                                    <button
                                        type="button"
                                        onClick={
                                            handleBookRide
                                        }
                                        disabled={
                                            !isAvailable ||
                                            !ride.driverId
                                        }
                                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-4 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.2)] transition hover:bg-[#d8ef2e] hover:shadow-[0_0_30px_rgba(232,255,61,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none"
                                    >
                                        {isAvailable ? (
                                            <>
                                                Book This Ride

                                                <ArrowRight
                                                    size={17}
                                                />
                                            </>
                                        ) : (
                                            "Ride Unavailable"
                                        )}
                                    </button>

                                    <p className="mt-4 text-center text-[11px] leading-5 text-slate-600">
                                        Review the driver
                                        profile before
                                        confirming your
                                        booking. You can
                                        choose the number of
                                        seats on the next step.
                                    </p>
                                </div>
                            </div>
                        </motion.aside>
                    </div>
                </main>
            </div>
        </div>
    );
};

// =========================================================
// PROFILE IMAGE URL
// =========================================================

const getProfileImageUrl = (profileImage) => {
    if (!profileImage) {
        return "";
    }

    if (
        profileImage.startsWith("http://") ||
        profileImage.startsWith("https://") ||
        profileImage.startsWith("blob:")
    ) {
        return profileImage;
    }

    if (
        profileImage.startsWith(
            "/api/users/profile-images/"
        )
    ) {
        return `${API_URL}${profileImage}`;
    }

    if (
        profileImage.startsWith(
            "/profile-images/"
        )
    ) {
        return `${API_URL}/api/users${profileImage}`;
    }

    return `${API_URL}/api/users/profile-images/${encodeURIComponent(
        profileImage
    )}`;
};

// =========================================================
// LOCATION
// =========================================================

const Location = ({
    label,
    value,
}) => {
    return (
        <div className="relative flex items-center gap-5">

            <div className="relative z-10 h-[23px] w-[23px] shrink-0 rounded-full border-2 border-[#E8FF3D] bg-[#0E1318] ring-[6px] ring-[#0E1318] shadow-[0_0_10px_rgba(232,255,61,0.4)]" />

            <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    {label}
                </p>

                <p className="mt-1 break-words text-lg font-black text-white sm:text-xl">
                    {value ||
                        "Location unavailable"}
                </p>
            </div>
        </div>
    );
};

// =========================================================
// INFO CARD
// =========================================================

const InfoCard = ({
    icon: Icon,
    label,
    value,
    accent = false,
}) => {
    return (
        <div
            className={`rounded-2xl border p-3 ${
                accent
                    ? "border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.05]"
                    : "border-white/[0.04] bg-black/40"
            }`}
        >
            <div
                className={`flex items-center gap-1.5 ${
                    accent
                        ? "text-[#E8FF3D]"
                        : "text-slate-400"
                }`}
            >
                <Icon size={14} />

                <p className="text-[10px] font-bold uppercase tracking-wider">
                    {label}
                </p>
            </div>

            <p
                className={`mt-1.5 truncate text-xs font-bold ${
                    accent
                        ? "text-[#E8FF3D]"
                        : "text-slate-200"
                }`}
            >
                {value || "—"}
            </p>
        </div>
    );
};

export default RideDetails;