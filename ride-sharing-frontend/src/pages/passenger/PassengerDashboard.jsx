import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
    CarFront,
    CalendarCheck,
    MapPin,
    Search,
    Users,
    Sparkles,
    ArrowRight,
    ArrowUpRight,
    ShieldCheck,
    Clock,
} from "lucide-react";
import toast from "react-hot-toast";

const API_URL = "http://localhost:8080";

const PassengerDashboard = () => {
    const navigate = useNavigate();
    const { user } = useOutletContext();

    const [rides, setRides] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // =====================================================
    // LOAD DASHBOARD DATA
    // =====================================================

    useEffect(() => {
        const loadDashboard = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                setLoading(true);

                const authConfig = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                };

                // Load rides
                const ridesResponse = await axios.get(
                    `${API_URL}/api/rides`,
                    authConfig
                );

                setRides(ridesResponse.data || []);

                // Load passenger bookings
                const bookingsResponse = await axios.get(
                    `${API_URL}/api/bookings/passenger`,
                    authConfig
                );

                setBookings(bookingsResponse.data || []);
            } catch (error) {
                console.error(
                    "Failed to load passenger dashboard:",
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

                toast.error(
                    error.response?.data?.message ||
                    "Unable to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [navigate]);

    // =====================================================
    // AVAILABLE RIDES
    // =====================================================

    const availableRides = useMemo(() => {
        return rides.filter(
            (ride) =>
                ride.status === "AVAILABLE" &&
                Number(ride.availableSeats || 0) > 0
        );
    }, [rides]);

    // =====================================================
    // UPCOMING RIDES
    // =====================================================

    const upcomingRides = useMemo(() => {
        return [...availableRides]
            .sort((a, b) => {
                const dateA = new Date(
                    `${a.rideDate}T${a.rideTime || "00:00"}`
                );

                const dateB = new Date(
                    `${b.rideDate}T${b.rideTime || "00:00"}`
                );

                return dateA - dateB;
            })
            .slice(0, 4);
    }, [availableRides]);

    // =====================================================
    // ACTIVE BOOKINGS
    // =====================================================

    const activeBookings = useMemo(() => {
        return bookings.filter(
            (booking) =>
                booking.status === "PENDING" ||
                booking.status === "CONFIRMED"
        );
    }, [bookings]);

    // =====================================================
    // COMPLETED BOOKINGS
    // =====================================================

    const completedBookings = useMemo(() => {
        return bookings.filter(
            (booking) => booking.status === "COMPLETED"
        );
    }, [bookings]);

    // =====================================================
    // AVAILABLE SEATS
    // =====================================================

    const availableSeats = useMemo(() => {
        return availableRides.reduce(
            (total, ride) =>
                total + Number(ride.availableSeats || 0),
            0
        );
    }, [availableRides]);

    // =====================================================
    // TOTAL BOOKED SEATS
    // =====================================================

    const totalSeatsBooked = useMemo(() => {
        return bookings.reduce(
            (total, booking) =>
                total + Number(booking.seatsBooked || 0),
            0
        );
    }, [bookings]);

    // =====================================================
    // NAVIGATION
    // =====================================================

    const handleFindRides = () => {
        navigate("/passenger/rides");
    };

    const handleBookings = () => {
        navigate("/passenger/bookings");
    };

    const handleRideDetails = (rideId) => {
        navigate(`/passenger/rides/${rideId}`);
    };

    return (
        <div className="relative min-h-[calc(100vh-5rem)] overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                BACKGROUND
            ===================================================== */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />

                <div className="absolute left-1/3 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>

            {/* =====================================================
                MAIN CONTENT
            ===================================================== */}

            <main className="relative z-10 mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:space-y-8 lg:px-8 lg:py-8">

                {/* =====================================================
                    HERO
                ===================================================== */}

                <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/40 backdrop-blur-2xl sm:p-7 lg:p-8">

                    <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.08] blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

                        {/* LEFT */}
                        <div className="min-w-0 max-w-2xl">

                            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                                <Sparkles size={13} />
                                Passenger Console
                            </div>

                            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                                Good day{" "}
                                <span className="bg-gradient-to-r from-white via-slate-100 to-[#E8FF3D] bg-clip-text text-transparent">
                                    {user?.name?.split(" ")[0] ||
                                        "Passenger"}
                                </span>{" "}
                                👋
                            </h1>

                            <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                Discover verified shared routes,
                                review driver profiles, compare
                                rides, and book confidently.
                            </p>
                        </div>

                        {/* ACTIONS */}
                        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">

                            <button
                                onClick={handleFindRides}
                                className="flex items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3.5 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.25)] transition hover:scale-[1.02] hover:bg-[#d8ef2e]"
                            >
                                <Search size={16} />
                                Find Rides
                                <ArrowUpRight size={15} />
                            </button>
                            

                            <button
                                onClick={handleBookings}
                                className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5 text-sm font-bold text-slate-200 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/[0.05]"
                            >
                                <CalendarCheck
                                    size={16}
                                    className="text-[#E8FF3D]"
                                />
                                My Bookings
                            </button>

                            <button
                                onClick={() =>
                                    navigate("/passenger/request-ride")
                                }
                                className="rounded-2xl bg-[#E8FF3D] px-6 py-3 font-black text-black"
                            >
                                Request Instant Ride
                            </button>

                        </div>
                    </div>
                </section>

                {/* =====================================================
                    STATS
                ===================================================== */}

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <DashboardStat
                        icon={CarFront}
                        title="Available Rides"
                        value={availableRides.length}
                        subtitle="Currently accepting"
                    />

                    <DashboardStat
                        icon={CalendarCheck}
                        title="My Bookings"
                        value={bookings.length}
                        subtitle="Total bookings"
                    />

                    <DashboardStat
                        icon={Users}
                        title="Active Bookings"
                        value={activeBookings.length}
                        subtitle="Pending or confirmed"
                    />

                    <DashboardStat
                        icon={MapPin}
                        title="Available Seats"
                        value={availableSeats}
                        subtitle="Across available rides"
                    />



                </section>

                {/* =====================================================
                    MAIN CONTENT GRID
                ===================================================== */}

                <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">

                    {/* =================================================
                        AVAILABLE RIDES
                    ================================================= */}

                    <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/30 backdrop-blur-2xl sm:p-6">

                        <div className="mb-6 flex flex-col gap-4 border-b border-white/[0.06] pb-4 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#E8FF3D]" />

                                    <h2 className="text-lg font-black">
                                        Available Rides
                                    </h2>
                                </div>

                                <p className="mt-1 text-xs text-slate-400">
                                    Review the driver and ride before
                                    booking
                                </p>
                            </div>

                            <button
                                onClick={handleFindRides}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-2 text-xs font-bold text-[#E8FF3D] transition hover:bg-[#E8FF3D] hover:text-slate-950 sm:w-auto"
                            >
                                <Search size={14} />
                                Browse All
                                <ArrowRight size={13} />
                            </button>
                        </div>

                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map((item) => (
                                    <div
                                        key={item}
                                        className="h-44 animate-pulse rounded-3xl border border-white/[0.05] bg-white/[0.02]"
                                    />
                                ))}
                            </div>
                        ) : upcomingRides.length > 0 ? (
                            <div className="space-y-4">
                                {upcomingRides.map((ride) => (
                                    <PassengerRideCard
                                        key={ride.id}
                                        ride={ride}
                                        onView={() =>
                                            handleRideDetails(
                                                ride.id
                                            )
                                        }
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyRides
                                onFind={handleFindRides}
                            />
                        )}
                    </div>

                    {/* =================================================
                        RIGHT COLUMN
                    ================================================= */}

                    <div className="min-w-0 space-y-6">

                        {/* ACTIVITY */}

                        <div className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/30 backdrop-blur-2xl sm:p-6">

                            <h2 className="text-lg font-black">
                                Your Activity
                            </h2>

                            <p className="mt-1 text-xs text-slate-400">
                                Booking overview
                            </p>

                            <div className="mt-6 space-y-4">

                                <ActivityItem
                                    icon={CalendarCheck}
                                    title="Active Bookings"
                                    value={activeBookings.length}
                                />

                                <ActivityItem
                                    icon={CarFront}
                                    title="Available Routes"
                                    value={availableRides.length}
                                />

                                <ActivityItem
                                    icon={Clock}
                                    title="Completed Trips"
                                    value={completedBookings.length}
                                />

                                <div className="rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.04] p-4">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                            <Users size={20} />
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Seats Reserved
                                            </p>

                                            <p className="text-2xl font-black">
                                                {totalSeatsBooked}
                                            </p>
                                        </div>

                                    </div>
                                </div>

                                <button
                                    onClick={handleFindRides}
                                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-4 py-3 text-sm font-black text-slate-950 transition hover:bg-[#d8ef2e]"
                                >
                                    <Search size={16} />
                                    Find Your Next Ride
                                </button>

                            </div>
                        </div>

                        {/* TRUST BOX */}

                        <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.04] p-5 sm:p-6">

                            <div className="flex items-start gap-3">

                                <ShieldCheck
                                    size={22}
                                    className="mt-0.5 shrink-0 text-emerald-400"
                                />

                                <div className="min-w-0">
                                    <h3 className="font-bold">
                                        Book with confidence
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-slate-400">
                                        Open a ride to review the
                                        driver's profile, vehicle
                                        information and ride details
                                        before confirming your booking.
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

// =====================================================
// STAT
// =====================================================

const DashboardStat = ({
    icon: Icon,
    title,
    value,
    subtitle,
}) => {
    return (
        <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 backdrop-blur-xl">

            <div className="flex items-center justify-between gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8FF3D]/10 text-[#E8FF3D]">
                    <Icon size={20} />
                </div>

                <span className="truncate text-2xl font-black">
                    {value}
                </span>
            </div>

            <p className="mt-4 text-sm font-bold">
                {title}
            </p>

            <p className="mt-1 text-xs text-slate-500">
                {subtitle}
            </p>
        </div>
    );
};

// =====================================================
// RIDE CARD
// =====================================================

const PassengerRideCard = ({ ride, onView }) => {
    return (
        <div className="group min-w-0 rounded-3xl border border-white/[0.07] bg-black/30 p-4 transition hover:border-[#E8FF3D]/30 sm:p-5">

            <div className="flex flex-col gap-5">

                {/* ROUTE + PRICE */}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8FF3D]/10 text-[#E8FF3D]">
                            <CarFront size={20} />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-black">
                                {ride.pickupLocation || "Pickup Location"}
                            </p>

                            <div className="my-1 flex items-center gap-2 text-slate-600">
                                <div className="h-px w-6 bg-slate-700" />
                                <ArrowRight size={12} />
                                <div className="h-px w-6 bg-slate-700" />
                            </div>

                            <p className="truncate text-sm font-black">
                                {ride.dropLocation || "Destination"}
                            </p>
                        </div>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">

                        <p className="text-xl font-black text-[#E8FF3D]">
                            ₹{ride.price || ride.fare || 0}
                        </p>

                        <p className="text-[10px] text-slate-500">
                            per seat
                        </p>
                    </div>
                </div>

                {/* RIDE INFORMATION */}

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">

                    <MiniInfo
                        icon={Clock}
                        label="Date"
                        value={ride.rideDate || "—"}
                    />

                    <MiniInfo
                        icon={Clock}
                        label="Time"
                        value={ride.rideTime || "—"}
                    />

                    <MiniInfo
                        icon={Users}
                        label="Seats"
                        value={`${ride.availableSeats || 0} available`}
                    />

                    <MiniInfo
                        icon={ShieldCheck}
                        label="Status"
                        value="Available"
                    />

                </div>

                {/* BUTTON */}

                <button
                    onClick={onView}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-[#d8ef2e] sm:w-auto sm:self-end"
                >
                    View Ride & Driver
                    <ArrowRight size={14} />
                </button>

            </div>
        </div>
    );
};

// =====================================================
// MINI INFO
// =====================================================

const MiniInfo = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="min-w-0 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">

            <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-600">
                <Icon size={11} />
                {label}
            </div>

            <p className="mt-1 truncate text-xs font-bold text-slate-300">
                {value}
            </p>

        </div>
    );
};

// =====================================================
// ACTIVITY
// =====================================================

const ActivityItem = ({
    icon: Icon,
    title,
    value,
}) => {
    return (
        <div className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-black/30 p-4">

            <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-400">
                    <Icon size={18} />
                </div>

                <span className="truncate text-sm font-semibold text-slate-300">
                    {title}
                </span>
            </div>

            <span className="ml-3 text-lg font-black text-[#E8FF3D]">
                {value}
            </span>
        </div>
    );
};

// =====================================================
// EMPTY
// =====================================================

const EmptyRides = ({ onFind }) => {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-black/20 p-8 text-center">

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                <CarFront size={28} />
            </div>

            <h3 className="mt-4 font-bold">
                No Rides Available
            </h3>

            <p className="mt-1 max-w-sm text-xs text-slate-400">
                There are no published rides available right now.
            </p>

            <button
                onClick={onFind}
                className="mt-5 rounded-xl bg-[#E8FF3D] px-5 py-2.5 text-xs font-black text-slate-950"
            >
                Search Rides
            </button>
        </div>
    );
};

export default PassengerDashboard;