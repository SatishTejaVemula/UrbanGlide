import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
    ArrowRight,
    CarFront,
    CheckCircle2,
    Clock,
    IndianRupee,
    MapPin,
    RefreshCw,
    Ticket,
    TrendingUp,
    Users,
    WalletCards,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const DriverEarnings = () => {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [rides, setRides] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // =====================================================
    // LOAD EARNINGS
    // =====================================================

    const loadEarnings = async (isRefresh = false) => {
        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            // -------------------------------------------------
            // GET DRIVER BOOKINGS
            // -------------------------------------------------

            const bookingResponse = await axios.get(
                `${API_URL}/api/bookings/driver`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const allBookings = Array.isArray(bookingResponse.data)
                ? bookingResponse.data
                : [];

            // Only confirmed bookings count as earnings
            const confirmedBookings = allBookings.filter(
                (booking) => booking.status === "CONFIRMED"
            );

            setBookings(confirmedBookings);

            // -------------------------------------------------
            // GET UNIQUE RIDE IDS
            // -------------------------------------------------

            const rideIds = [
                ...new Set(
                    confirmedBookings
                        .map((booking) => booking.rideId)
                        .filter(
                            (rideId) =>
                                rideId !== null &&
                                rideId !== undefined
                        )
                ),
            ];

            if (rideIds.length === 0) {
                setRides([]);
                return;
            }

            // -------------------------------------------------
            // GET RIDES
            // -------------------------------------------------

            const responses = await Promise.all(
                rideIds.map((rideId) =>
                    axios.get(
                        `${API_URL}/api/rides/${rideId}`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    )
                )
            );

            const rideData = responses
                .map((response) => response.data)
                .filter(Boolean);

            setRides(rideData);
        } catch (error) {
            console.error(
                "Failed to load earnings:",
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
                    "Unable to load earnings."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {
        loadEarnings();
    }, []);

    // =====================================================
    // RIDE MAP
    // =====================================================

    const rideMap = useMemo(() => {
        return new Map(
            rides.map((ride) => [ride.id, ride])
        );
    }, [rides]);

    // =====================================================
    // TOTAL EARNINGS
    // =====================================================

    const totalEarnings = useMemo(() => {
        return bookings.reduce(
            (sum, booking) =>
                sum + Number(booking.totalPrice || 0),
            0
        );
    }, [bookings]);

    // =====================================================
    // TOTAL SEATS
    // =====================================================

    const totalSeats = useMemo(() => {
        return bookings.reduce(
            (sum, booking) =>
                sum + Number(booking.seatsBooked || 0),
            0
        );
    }, [bookings]);

    // =====================================================
    // AVERAGE BOOKING
    // =====================================================

    const averageBooking = bookings.length
        ? totalEarnings / bookings.length
        : 0;

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "—";
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                BACKGROUND
            ===================================================== */}

            <div className="pointer-events-none fixed inset-0 lg:pl-[270px]">

                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />

                <div className="absolute left-1/3 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />

            </div>

            {/* =====================================================
                PAGE CONTENT
            ===================================================== */}

            <div>


                {/* =================================================
                    MAIN
                ================================================= */}

                <main className="relative z-10 mx-auto max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* =================================================
                        HERO
                    ================================================= */}

                    <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/40 backdrop-blur-2xl sm:p-8">

                        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E8FF3D]/[0.07] blur-3xl" />

                        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.025] blur-3xl" />

                        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

                            {/* HERO TEXT */}

                            <div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">

                                    <TrendingUp size={13} />

                                    Driver Finance

                                </div>

                                <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                                    Your Earnings
                                </h1>

                                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                    Track confirmed passenger bookings,
                                    seats sold, and the money generated
                                    from your rides.
                                </p>

                            </div>

                            {/* TOTAL EARNINGS */}

                            <div className="flex items-center gap-3 rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.04] px-5 py-4">

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">

                                    <WalletCards size={20} />

                                </div>

                                <div>

                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Total earned
                                    </p>

                                    <p className="mt-1 text-2xl font-black text-[#E8FF3D]">

                                        ₹
                                        {totalEarnings.toLocaleString(
                                            "en-IN"
                                        )}

                                    </p>

                                </div>

                            </div>

                        </div>

                    </section>

                    {/* =================================================
                        STATS
                    ================================================= */}

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <DashboardStat
                            icon={IndianRupee}
                            title="Total Earnings"
                            value={`₹${totalEarnings.toLocaleString(
                                "en-IN"
                            )}`}
                            subtitle="From confirmed bookings"
                        />

                        <DashboardStat
                            icon={CheckCircle2}
                            title="Confirmed Bookings"
                            value={bookings.length}
                            subtitle="Successfully accepted"
                        />

                        <DashboardStat
                            icon={Users}
                            title="Seats Sold"
                            value={totalSeats}
                            subtitle="Passenger seats booked"
                        />

                        <DashboardStat
                            icon={Ticket}
                            title="Average Booking"
                            value={`₹${Math.round(
                                averageBooking
                            ).toLocaleString("en-IN")}`}
                            subtitle="Average booking value"
                        />

                    </section>

                    {/* =================================================
                        BOOKINGS
                    ================================================= */}

                    {loading ? (

                        <div className="space-y-4">

                            {[1, 2, 3].map((item) => (

                                <div
                                    key={item}
                                    className="h-56 animate-pulse rounded-3xl border border-white/[0.05] bg-white/[0.02]"
                                />

                            ))}

                        </div>

                    ) : bookings.length === 0 ? (

                        <EmptyEarnings
                            onRides={() =>
                                navigate("/driver/rides")
                            }
                        />

                    ) : (

                        <section>

                            {/* SECTION HEADER */}

                            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">

                                <div>

                                    <div className="flex items-center gap-2">

                                        <span className="h-2 w-2 rounded-full bg-[#E8FF3D]" />

                                        <h2 className="text-lg font-black">
                                            Confirmed Bookings
                                        </h2>

                                    </div>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Earnings generated from your
                                        accepted passenger bookings.
                                    </p>

                                </div>

                                <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">

                                    <span className="text-xs font-bold text-slate-400">

                                        {bookings.length}{" "}

                                        {bookings.length === 1
                                            ? "booking"
                                            : "bookings"}

                                    </span>

                                </div>

                            </div>

                            {/* BOOKING LIST */}

                            <div className="space-y-4">

                                {bookings.map((booking) => {

                                    const ride = rideMap.get(
                                        booking.rideId
                                    );

                                    return (

                                        <article
                                            key={booking.id}
                                            className="group overflow-hidden rounded-3xl border border-white/[0.07] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-xl transition hover:border-[#E8FF3D]/20 sm:p-6"
                                        >

                                            {/* =================================================
                                                TOP
                                            ================================================= */}

                                            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                                                {/* RIDE INFO */}

                                                <div className="min-w-0 flex-1">

                                                    <div className="flex items-start gap-3">

                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">

                                                            <CarFront
                                                                size={20}
                                                            />

                                                        </div>

                                                        <div className="min-w-0">

                                                            <div className="flex flex-wrap items-center gap-2">

                                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">

                                                                    Booking #
                                                                    {booking.id}

                                                                </p>

                                                                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-400">

                                                                    Confirmed

                                                                </span>

                                                            </div>

                                                            <h3 className="mt-2 text-base font-black sm:text-lg">

                                                                {ride
                                                                    ? `${ride.pickupLocation} → ${ride.dropLocation}`
                                                                    : `Ride #${booking.rideId}`}

                                                            </h3>

                                                        </div>

                                                    </div>

                                                    {/* RIDE DETAILS */}

                                                    {ride && (

                                                        <div className="mt-5 grid gap-3 sm:grid-cols-3">

                                                            <Info
                                                                icon={MapPin}
                                                                label="Route"
                                                                value={`${ride.pickupLocation} → ${ride.dropLocation}`}
                                                            />

                                                            <Info
                                                                icon={Clock}
                                                                label="Ride date"
                                                                value={formatDate(
                                                                    ride.rideDate
                                                                )}
                                                            />

                                                            <Info
                                                                icon={Users}
                                                                label="Seats"
                                                                value={
                                                                    booking.seatsBooked ||
                                                                    0
                                                                }
                                                            />

                                                        </div>

                                                    )}

                                                </div>

                                                {/* =================================================
                                                    AMOUNT
                                                ================================================= */}

                                                <div className="flex flex-col gap-4 border-t border-white/[0.06] pt-4 lg:min-w-[230px] lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">

                                                    <div className="flex items-center justify-between gap-4 lg:justify-end">

                                                        <div className="lg:text-right">

                                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                                                                Passenger
                                                            </p>

                                                            <p className="mt-1 text-sm font-bold text-slate-300">
                                                                {booking.passengerName
                                                                    ? ` (${booking.passengerName})`
                                                                    : "passenger"}

                                                            </p>

                                                        </div>

                                                    </div>

                                                    <div className="flex items-end justify-between gap-5 lg:block lg:text-right">

                                                        <div className="flex items-center gap-1 text-[#E8FF3D] lg:justify-end">

                                                            <CheckCircle2
                                                                size={14}
                                                            />

                                                            <span className="text-[10px] font-black uppercase tracking-wider">
                                                                Payment value
                                                            </span>

                                                        </div>

                                                        <p className="mt-1 text-2xl font-black text-[#E8FF3D] sm:text-3xl">

                                                            ₹
                                                            {Number(
                                                                booking.totalPrice ||
                                                                    0
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )}

                                                        </p>

                                                    </div>

                                                </div>

                                            </div>

                                            {/* =================================================
                                                FOOTER
                                            ================================================= */}

                                            <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">

                                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">

                                                    <span className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">

                                                        Ride #
                                                        {booking.rideId}

                                                    </span>

                                                    <span className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">

                                                        {booking.seatsBooked ||
                                                            0}{" "}

                                                        seat
                                                        {Number(
                                                            booking.seatsBooked
                                                        ) === 1
                                                            ? ""
                                                            : "s"}

                                                    </span>

                                                </div>

                                                {ride && (

                                                    <button
                                                        onClick={() =>
                                                            navigate("/driver/rides/view", {
                                                                state: { ride },})
                                                        }
                                                        className="flex items-center justify-center gap-2 rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.05] px-4 py-2.5 text-xs font-black text-[#E8FF3D] transition hover:bg-[#E8FF3D] hover:text-slate-950"
                                                    >

                                                        View Ride

                                                        <ArrowRight
                                                            size={14}
                                                        />

                                                    </button>

                                                )}

                                            </div>

                                        </article>

                                    );

                                })}

                            </div>

                        </section>

                    )}

                </main>

            </div>

        </div>
    );
};

// =====================================================
// DASHBOARD STAT
// =====================================================

const DashboardStat = ({
    icon: Icon,
    title,
    value,
    subtitle,
}) => {

    return (

        <div className="group rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 backdrop-blur-xl transition hover:border-[#E8FF3D]/20">

            <div className="flex items-center justify-between">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D] transition group-hover:bg-[#E8FF3D]/15">

                    <Icon size={20} />

                </div>

                <span className="text-right text-2xl font-black sm:text-3xl">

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
// INFO
// =====================================================

const Info = ({
    icon: Icon,
    label,
    value,
}) => {

    return (

        <div className="group flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-black/20 p-3 transition hover:border-[#E8FF3D]/15">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500 group-hover:text-[#E8FF3D]">

                <Icon size={16} />

            </div>

            <div className="min-w-0">

                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                    {label}
                </p>

                <p className="mt-1 truncate text-xs font-bold text-slate-300">
                    {value}
                </p>

            </div>

        </div>

    );
};

// =====================================================
// EMPTY EARNINGS
// =====================================================

const EmptyEarnings = ({ onRides }) => {

    return (

        <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-white/[0.10] bg-[#0E1318]/70 px-6 text-center backdrop-blur-xl">

            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8FF3D]/[0.04] blur-3xl" />

            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">

                <IndianRupee size={28} />

            </div>

            <h2 className="relative mt-5 text-xl font-black">
                No Earnings Yet
            </h2>

            <p className="relative mt-2 max-w-md text-xs leading-6 text-slate-500">

                Your earnings will appear here after
                passengers make confirmed bookings
                on your rides.

            </p>

            <button
                onClick={onRides}
                className="relative mt-6 flex items-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-xs font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.15)] transition hover:scale-[1.02] hover:bg-[#d8ef2e]"
            >

                <CarFront size={16} />

                View My Rides

                <ArrowRight size={14} />

            </button>

        </div>

    );
};

export default DriverEarnings;