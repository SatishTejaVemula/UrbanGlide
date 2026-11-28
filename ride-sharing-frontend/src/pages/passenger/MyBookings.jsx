
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    CarFront,
    CheckCircle2,
    Clock3,
    IndianRupee,
    Loader2,
    MapPin,
    RefreshCw,
    Ticket,
    Users,
    XCircle,
    AlertTriangle,
    CreditCard,
} from "lucide-react";

const API_URL = "http://localhost:8080";

// ======================================================
// CACHE SETTINGS
// ======================================================

const BOOKINGS_CACHE_PREFIX = "RideShare_bookings_";
const RIDE_CACHE_PREFIX = "RideShare_ride_";

const CACHE_DURATION = 5 * 60 * 1000;

// ======================================================
// MY BOOKINGS
// ======================================================

const MyBookings = () => {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [paidBookingIds, setPaidBookingIds] = useState([]);

    // ==================================================
    // CACHE KEY
    // ==================================================

    const getBookingsCacheKey = (userId) => {
        return `${BOOKINGS_CACHE_PREFIX}${userId}`;
    };

    const getRideCacheKey = (rideId) => {
        return `${RIDE_CACHE_PREFIX}${rideId}`;
    };

    // ==================================================
    // READ BOOKINGS FROM LOCAL STORAGE
    // ==================================================

    const getCachedBookings = (userId) => {
        try {
            const cacheKey = getBookingsCacheKey(userId);
            const cached = localStorage.getItem(cacheKey);

            if (!cached) return null;

            const parsed = JSON.parse(cached);

            if (!parsed.timestamp || !Array.isArray(parsed.data)) {
                localStorage.removeItem(cacheKey);
                return null;
            }

            const cacheAge = Date.now() - parsed.timestamp;

            if (cacheAge > CACHE_DURATION) {
                localStorage.removeItem(cacheKey);
                return null;
            }

            return parsed.data;
        } catch (error) {
            console.error("Failed to read bookings cache:", error);
            return null;
        }
    };

    // ==================================================
    // SAVE BOOKINGS TO LOCAL STORAGE
    // ==================================================

    const saveBookingsToCache = (userId, data) => {
        try {
            const cacheKey = getBookingsCacheKey(userId);

            localStorage.setItem(
                cacheKey,
                JSON.stringify({
                    timestamp: Date.now(),
                    data,
                })
            );
        } catch (error) {
            console.error("Failed to save bookings cache:", error);
        }
    };

    // ==================================================
    // SAVE RIDE TO LOCAL STORAGE
    // ==================================================

    const saveRideToCache = (ride) => {
        if (!ride?.id) return;

        try {
            localStorage.setItem(
                getRideCacheKey(ride.id),
                JSON.stringify({
                    timestamp: Date.now(),
                    data: ride,
                })
            );
        } catch (error) {
            console.error("Failed to save ride cache:", error);
        }
    };

    // ==================================================
    // READ RIDE FROM LOCAL STORAGE
    // ==================================================

    const getCachedRide = (rideId) => {
        try {
            const cacheKey = getRideCacheKey(rideId);
            const cached = localStorage.getItem(cacheKey);

            if (!cached) return null;

            const parsed = JSON.parse(cached);

            if (!parsed.timestamp || !parsed.data) {
                localStorage.removeItem(cacheKey);
                return null;
            }

            const cacheAge = Date.now() - parsed.timestamp;

            if (cacheAge > CACHE_DURATION) {
                localStorage.removeItem(cacheKey);
                return null;
            }

            return parsed.data;
        } catch (error) {
            console.error("Failed to read ride cache:", error);
            return null;
        }
    };

    // ==================================================
    // LOAD BOOKINGS
    // ==================================================

    useEffect(() => {
        loadBookings(false);
    }, []);

    const loadBookings = async (forceRefresh = false) => {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        let user;

        try {
            user = JSON.parse(storedUser);
        } catch (error) {
            console.error("Invalid stored user:", error);

            localStorage.removeItem("user");

            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        if (!user?.id) {
            toast.error("User information unavailable.");
            navigate("/login");
            return;
        }

        // USE CACHE FIRST

        // USE CACHE FIRST, BUT ALWAYS FETCH LATEST PAYMENT STATUS

        if (!forceRefresh) {
            const cachedBookings = getCachedBookings(user.id);

            if (cachedBookings) {
                try {
                    const paymentResponse = await axios.get(
                        `${API_URL}/api/payments/my`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    const paymentData = Array.isArray(paymentResponse.data)
                        ? paymentResponse.data
                        : paymentResponse.data?.content ||
                        paymentResponse.data?.payments ||
                        paymentResponse.data?.data ||
                        [];

                    const successfulBookingIds = paymentData
                        .filter(
                            (payment) =>
                                String(payment.paymentStatus || "").toUpperCase() === "SUCCESS"
                        )
                        .map((payment) => Number(payment.bookingId));

                    setPaidBookingIds(successfulBookingIds);
                } catch (error) {
                    console.error("Failed to fetch payment history:", error);
                    toast.error("Unable to verify payment status.");
                }

                setBookings(cachedBookings);
                setLoading(false);
                return;
            }
        }

        // FETCH FROM BACKEND

        try {
            setLoading(true);

            const response = await axios.get(
                `${API_URL}/api/bookings/passenger`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const bookingData = response.data || [];
            // Fetch passenger payment history
            const paymentResponse = await axios.get(
                `${API_URL}/api/payments/my`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const paymentData = Array.isArray(paymentResponse.data)
                ? paymentResponse.data
                : paymentResponse.data?.content ||
                paymentResponse.data?.payments ||
                paymentResponse.data?.data ||
                [];

            const successfulBookingIds = paymentData
                .filter(
                    (payment) =>
                        String(payment.paymentStatus || "").toUpperCase() === "SUCCESS"
                )
                .map((payment) => Number(payment.bookingId));

            setPaidBookingIds(successfulBookingIds);

            // FETCH RIDE DETAILS

            const bookingsWithRides = await Promise.all(
                bookingData.map(async (booking) => {
                    try {
                        // Check ride cache first

                        if (!forceRefresh) {
                            const cachedRide = getCachedRide(
                                booking.rideId
                            );

                            if (cachedRide) {
                                return {
                                    ...booking,
                                    ride: cachedRide,
                                };
                            }
                        }

                        // Fetch ride

                        const rideResponse = await axios.get(
                            `${API_URL}/api/rides/${booking.rideId}`,
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );

                        const ride = rideResponse.data;

                        saveRideToCache(ride);

                        return {
                            ...booking,
                            ride,
                        };
                    } catch (error) {
                        console.error(
                            `Failed to load ride ${booking.rideId}`,
                            error
                        );

                        const fallbackRide = getCachedRide(
                            booking.rideId
                        );

                        return {
                            ...booking,
                            ride: fallbackRide || null,
                        };
                    }
                })
            );

            // SAVE COMPLETE BOOKINGS

            setBookings(bookingsWithRides);

            saveBookingsToCache(
                user.id,
                bookingsWithRides
            );
        } catch (error) {
            console.error("Failed to load bookings:", error);

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                toast.error(
                    "Session expired. Please login again."
                );

                navigate("/login");
                return;
            }

            if (error.response?.status === 403) {
                toast.error(
                    "You are not authorized to view these bookings."
                );
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to load bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // CANCEL BOOKING
    // ==================================================

    const cancelBooking = async (bookingId) => {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            navigate("/login");
            return;
        }

        let user;

        try {
            user = JSON.parse(storedUser);
        } catch {
            navigate("/login");
            return;
        }

        try {
            setCancellingId(bookingId);

            const response = await axios.put(
                `${API_URL}/api/bookings/${bookingId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const newStatus =
                response.data?.status || "CANCELLED";

            setBookings((current) => {
                const updated = current.map((booking) =>
                    booking.id === bookingId
                        ? {
                            ...booking,
                            status: newStatus,
                        }
                        : booking
                );

                saveBookingsToCache(user.id, updated);

                return updated;
            });

            toast.success("Booking cancelled successfully.");
        } catch (error) {
            console.error("Failed to cancel booking:", error);

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                toast.error(
                    "Session expired. Please login again."
                );

                navigate("/login");
                return;
            }

            if (error.response?.status === 403) {
                toast.error(
                    "You are not authorized to cancel this booking."
                );
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to cancel booking."
            );
        } finally {
            setCancellingId(null);
        }
    };

    // ==================================================
    // STATS
    // ==================================================

    const confirmedCount = bookings.filter(
        (booking) =>
            String(booking.status || "").toUpperCase() ===
            "CONFIRMED"
    ).length;

    const pendingCount = bookings.filter(
        (booking) =>
            String(booking.status || "").toUpperCase() ===
            "PENDING"
    ).length;

    const cancelledCount = bookings.filter(
        (booking) =>
            String(booking.status || "").toUpperCase() ===
            "CANCELLED"
    ).length;

    const totalSpent = bookings
        .filter(
            (booking) =>
                String(booking.status || "").toUpperCase() ===
                "CONFIRMED"
        )
        .reduce(
            (total, booking) =>
                total + Number(booking.totalPrice || 0),
            0
        );

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* AMBIENT BACKGROUND */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute right-1/4 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>

            <div>

                {/* HEADER */}

                <header className="border-b border-white/[0.06] bg-[#080B0E]/70 backdrop-blur-2xl">
                    <div className="mx-auto flex min-h-20 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">

                        <button
                            onClick={() =>
                                navigate("/passenger/dashboard")
                            }
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
                        >
                            <ArrowLeft size={17} />

                            <span className="hidden sm:inline">
                                Explore rides
                            </span>
                        </button>

                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                <CarFront size={18} />
                            </div>

                            <span className="text-lg font-black">
                                RideShare
                                <span className="text-[#E8FF3D]">.</span>
                            </span>
                        </div>

                        <button
                            onClick={() => loadBookings(true)}
                            disabled={loading}
                            className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs font-bold text-slate-400 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <RefreshCw
                                size={15}
                                className={loading ? "animate-spin" : ""}
                            />

                            <span className="hidden sm:inline">
                                Refresh
                            </span>
                        </button>
                    </div>
                </header>

                {/* MAIN */}

                <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* HEADING */}

                    <motion.section
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                            <Ticket size={13} />
                            Your journeys
                        </div>

                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                            My Bookings
                        </h1>

                        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                            Manage your upcoming and previous
                            RideShare journeys from one place.
                        </p>
                    </motion.section>

                    {/* STATS */}

                    <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
                        <StatCard
                            icon={Ticket}
                            label="Total bookings"
                            value={bookings.length}
                        />

                        <StatCard
                            icon={Clock3}
                            label="Pending"
                            value={pendingCount}
                            type="pending"
                        />

                        <StatCard
                            icon={CheckCircle2}
                            label="Confirmed"
                            value={confirmedCount}
                            type="confirmed"
                        />

                        <StatCard
                            icon={XCircle}
                            label="Cancelled"
                            value={cancelledCount}
                            type="cancelled"
                        />

                        <StatCard
                            icon={IndianRupee}
                            label="Total spent"
                            value={`₹${totalSpent.toLocaleString("en-IN")}`}
                        />
                    </div>

                    {/* BOOKINGS */}

                    <section className="mt-10">

                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-black">
                                    Booking history
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Your saved journeys
                                </p>
                            </div>

                            <span className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs font-bold text-slate-400">
                                {bookings.length}{" "}
                                {bookings.length === 1
                                    ? "booking"
                                    : "bookings"}
                            </span>
                        </div>

                        {loading ? (
                            <div className="grid gap-4">
                                {[1, 2, 3].map((item) => (
                                    <div
                                        key={item}
                                        className="h-48 animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.02]"
                                    />
                                ))}
                            </div>
                        ) : bookings.length === 0 ? (
                            <EmptyState
                                onExplore={() =>
                                    navigate("/passenger/dashboard")
                                }
                            />
                        ) : (
                            <div className="space-y-4">
                                {bookings.map((booking, index) => (
                                    <BookingCard
                                        key={booking.id}
                                        booking={booking}
                                        index={index}
                                        onCancel={cancelBooking}
                                        cancellingId={cancellingId}
                                        isPaid={paidBookingIds.includes(Number(booking.id))}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </main>
            </div>
        </div>
    );
};

// ======================================================
// STAT CARD
// ======================================================

const StatCard = ({
    icon: Icon,
    label,
    value,
    type,
}) => {
    let iconClass =
        "border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]";

    if (type === "pending") {
        iconClass =
            "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
    }

    if (type === "confirmed") {
        iconClass =
            "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    }

    if (type === "cancelled") {
        iconClass =
            "border-red-500/20 bg-red-500/10 text-red-400";
    }

    return (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0E1318]/90 p-4 backdrop-blur-xl transition hover:border-white/[0.12] sm:p-5">
            <div className="flex items-center justify-between">
                <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border ${iconClass}`}
                >
                    <Icon size={17} />
                </div>
            </div>

            <p className="mt-4 text-2xl font-black">
                {value}
            </p>

            <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {label}
            </p>
        </div>
    );
};

// ======================================================
// BOOKING CARD
// ======================================================

const BookingCard = ({
    booking,
    index,
    onCancel,
    cancellingId,
    isPaid,
}) => {
    const navigate = useNavigate();

    const [confirmCancel, setConfirmCancel] = useState(false);

    const status = String(
        booking.status || ""
    ).toUpperCase();

    const isCancelled = status === "CANCELLED";
    const isConfirmed = status === "CONFIRMED";
    const isPending = status === "PENDING";

    // ==================================================
    // OPEN CHECKOUT
    // ==================================================

    const handlePayment = () => {
        if (!isConfirmed) {
            return;
        }

        navigate(
            `/passenger/payments/checkout/${booking.id}`
        );
    };

    return (
        <>
            <motion.article
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`overflow-hidden rounded-3xl border bg-[#0E1318]/90 shadow-xl backdrop-blur-xl transition ${isCancelled
                    ? "border-white/[0.05] opacity-70"
                    : "border-white/[0.08] hover:border-[#E8FF3D]/25"
                    }`}
            >
                <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center">

                        {/* BOOKING ID */}

                        <div className="flex items-center gap-4 lg:w-44">
                            <div
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${isCancelled
                                    ? "border-red-500/20 bg-red-500/10 text-red-400"
                                    : isPending
                                        ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
                                        : "border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]"
                                    }`}
                            >
                                {isCancelled ? (
                                    <XCircle size={22} />
                                ) : isPending ? (
                                    <Clock3 size={22} />
                                ) : (
                                    <Ticket size={22} />
                                )}
                            </div>

                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Booking
                                </p>

                                <p className="mt-1 font-black">
                                    #{booking.id}
                                </p>
                            </div>
                        </div>

                        {/* ROUTE */}

                        <div className="min-w-0 flex-1">
                            {booking.ride ? (
                                <>
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Pickup
                                            </p>

                                            <div className="mt-1 flex items-center gap-2">
                                                <MapPin
                                                    size={14}
                                                    className="shrink-0 text-[#E8FF3D]"
                                                />

                                                <p className="truncate text-sm font-bold text-white">
                                                    {booking.ride.pickupLocation}
                                                </p>
                                            </div>
                                        </div>

                                        <ArrowRight
                                            size={18}
                                            className="hidden shrink-0 text-slate-700 sm:block"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Destination
                                            </p>

                                            <div className="mt-1 flex items-center gap-2">
                                                <MapPin
                                                    size={14}
                                                    className="shrink-0 text-emerald-400"
                                                />

                                                <p className="truncate text-sm font-bold text-white">
                                                    {booking.ride.dropLocation}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIDE INFO */}

                                    <div className="mt-4 flex flex-wrap gap-4">
                                        <SmallInfo
                                            icon={CalendarDays}
                                            text={booking.ride.rideDate}
                                        />

                                        <SmallInfo
                                            icon={Clock3}
                                            text={booking.ride.rideTime}
                                        />

                                        <SmallInfo
                                            icon={Users}
                                            text={`${booking.seatsBooked} ${booking.seatsBooked === 1
                                                ? "seat"
                                                : "seats"
                                                }`}
                                        />

                                        <SmallInfo
                                            icon={IndianRupee}
                                            text={`₹${Number(
                                                booking.totalPrice || 0
                                            ).toLocaleString("en-IN")}`}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Ride
                                    </p>

                                    <p className="mt-1 text-sm font-bold">
                                        Ride #{booking.rideId}
                                    </p>
                                </>
                            )}
                        </div>

                        {/* STATUS + ACTIONS */}

                        <div className="flex flex-row flex-wrap items-center justify-between gap-3 lg:w-64 lg:flex-col lg:items-end">
                            <StatusBadge status={booking.status} />

                            <div className="flex flex-wrap gap-2">

                                {/* PAY NOW - CONFIRMED BOOKINGS ONLY */}

                                {isConfirmed && (
                                    isPaid ? (
                                        <div className="flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-black text-emerald-400">
                                            <CheckCircle2 size={14} />
                                            Paid
                                        </div>
                                    ) : (
                                        <button
                                            onClick={handlePayment}
                                            className="flex items-center gap-1.5 rounded-xl bg-[#E8FF3D] px-3 py-2 text-xs font-black text-black shadow-[0_0_18px_rgba(232,255,61,0.12)] transition hover:bg-[#d8ef2e]"
                                        >
                                            <CreditCard size={14} />
                                            Pay Now
                                        </button>
                                    )
                                )}

                                {/* VIEW RIDE */}

                                {(isConfirmed || isPending) &&
                                    booking.ride && (
                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/passenger/rides/${booking.rideId}`
                                                )
                                            }
                                            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-xs font-bold text-slate-400 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white"
                                        >
                                            View ride

                                            <ArrowRight size={13} />
                                        </button>
                                    )}

                                {/* CANCEL */}

                                {(isConfirmed || isPending) && (
                                    <button
                                        onClick={() =>
                                            setConfirmCancel(true)
                                        }
                                        disabled={cancellingId === booking.id}
                                        className="flex items-center gap-1.5 rounded-xl border border-red-500/10 px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {cancellingId === booking.id ? (
                                            <>
                                                <Loader2
                                                    size={13}
                                                    className="animate-spin"
                                                />
                                                Cancelling...
                                            </>
                                        ) : (
                                            "Cancel"
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </motion.article>

            {/* CANCEL MODAL */}

            <AnimatePresence>
                {confirmCancel && (
                    <motion.div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setConfirmCancel(false)}
                    >
                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: 0.95,
                                y: 20,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                y: 0,
                            }}
                            exit={{
                                opacity: 0,
                                scale: 0.95,
                                y: 20,
                            }}
                            transition={{ duration: 0.2 }}
                            onClick={(event) => event.stopPropagation()}
                            className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#0E1318] p-6 shadow-2xl"
                        >
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
                                    <AlertTriangle size={24} />
                                </div>

                                <div>
                                    <h3 className="text-lg font-black text-white">
                                        Cancel booking?
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-400">
                                        Are you sure you want to cancel
                                        booking #{booking.id}? This action
                                        cannot be undone.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    onClick={() =>
                                        setConfirmCancel(false)
                                    }
                                    disabled={cancellingId === booking.id}
                                    className="rounded-xl border border-white/[0.08] px-4 py-2.5 text-sm font-bold text-slate-400 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
                                >
                                    Keep booking
                                </button>

                                <button
                                    onClick={() => {
                                        setConfirmCancel(false);
                                        onCancel(booking.id);
                                    }}
                                    disabled={cancellingId === booking.id}
                                    className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {cancellingId === booking.id ? (
                                        <>
                                            <Loader2
                                                size={15}
                                                className="animate-spin"
                                            />
                                            Cancelling...
                                        </>
                                    ) : (
                                        <>
                                            <XCircle size={15} />
                                            Yes, cancel
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

// ======================================================
// STATUS BADGE
// ======================================================

const StatusBadge = ({ status }) => {
    const normalizedStatus = String(status || "").toUpperCase();

    if (normalizedStatus === "PENDING") {
        return (
            <div className="flex items-center gap-1.5 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-yellow-400">
                <Clock3 size={13} />
                PENDING
            </div>
        );
    }

    if (normalizedStatus === "CONFIRMED") {
        return (
            <div className="flex items-center gap-1.5 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D]">
                <CheckCircle2 size={13} />
                CONFIRMED
            </div>
        );
    }

    if (normalizedStatus === "CANCELLED") {
        return (
            <div className="flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-400">
                <XCircle size={13} />
                CANCELLED
            </div>
        );
    }

    if (normalizedStatus === "REJECTED") {
        return (
            <div className="flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-red-400">
                <XCircle size={13} />
                REJECTED
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {normalizedStatus || "UNKNOWN"}
        </div>
    );
};

// ======================================================
// SMALL INFO
// ======================================================

const SmallInfo = ({ icon: Icon, text }) => {
    return (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Icon
                size={13}
                className="text-[#E8FF3D]"
            />
            {text || "—"}
        </div>
    );
};

// ======================================================
// EMPTY STATE
// ======================================================

const EmptyState = ({ onExplore }) => {
    return (
        <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/[0.1] bg-[#0E1318]/60 px-6 text-center backdrop-blur-xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                <Ticket size={28} />
            </div>

            <h3 className="mt-5 text-xl font-black">
                No bookings yet
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Find a ride and book your first journey with RideShare.
            </p>

            <button
                onClick={onExplore}
                className="mt-6 flex items-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.2)] transition hover:bg-[#d8ef2e]"
            >
                Explore rides
                <ArrowRight size={16} />
            </button>
        </div>
    );
};

export default MyBookings;
