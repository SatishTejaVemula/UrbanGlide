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
    CheckCircle2,
    Clock3,
    IndianRupee,
    Loader2,
    MapPin,
    ShieldCheck,
    Users,
    Sparkles,
} from "lucide-react";


const API_URL = "http://localhost:8080";

const BookRide = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    // =========================
    // STATE
    // =========================
    const [ride, setRide] = useState(null);
    const [user, setUser] = useState(null);
    const [seats, setSeats] = useState(1);

    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // =========================
    // LOAD RIDE + USER
    // =========================
    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            setUser(JSON.parse(storedUser));

            const response = await axios.get(
                `${API_URL}/api/rides/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setRide(response.data);
        } catch (error) {
            console.error("Failed to load ride:", error);

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                toast.error("Session expired. Please login again.");

                navigate("/login");
                return;
            }

            toast.error("Unable to load ride.");
            navigate("/passenger/dashboard");
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // TOTAL PRICE
    // =========================
    const totalPrice =
        Number(ride?.price || 0) * Number(seats);

    // =========================
    // SEAT CHANGE
    // =========================
    const handleSeatsChange = (value) => {
        const selectedSeats = Number(value);

        if (!ride) return;

        if (selectedSeats < 1) {
            setSeats(1);
            return;
        }

        if (
            selectedSeats >
            Number(ride.availableSeats || 0)
        ) {
            setSeats(Number(ride.availableSeats));

            toast.error(
                `Only ${ride.availableSeats} seat(s) available.`
            );

            return;
        }

        setSeats(selectedSeats);
    };

    // =========================
    // BOOK RIDE
    // =========================
    const handleBooking = async () => {
        const token = localStorage.getItem("token");

        if (!token || !user) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        if (!ride) {
            toast.error("Ride information unavailable.");
            return;
        }

        const status = String(
            ride.status || ""
        ).toUpperCase();

        if (status !== "AVAILABLE") {
            toast.error("This ride is no longer available.");
            return;
        }

        if (Number(ride.availableSeats || 0) < seats) {
            toast.error(
                `Only ${ride.availableSeats} seat(s) available.`
            );
            return;
        }

        setBooking(true);

        try {
            const payload = {
                rideId: Number(id),
                passengerId: Number(user.id),
                seatsBooked: Number(seats),
            };


            const response = await axios.post(
                `${API_URL}/api/bookings`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );


            toast.success("Ride booked successfully! 🎉");

            navigate("/passenger/bookings");
        } catch (error) {
            console.error("Booking failed:", error);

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
                    "You are not authorized to book this ride."
                );
                return;
            }

            if (error.response?.status === 400) {
                toast.error(
                    error.response?.data?.message ||
                        "Invalid booking request."
                );
                return;
            }

            toast.error(
                error.response?.data?.message ||
                    "Booking failed. Please try again."
            );
        } finally {
            setBooking(false);
        }
    };

    // =========================
    // LOGOUT
    // =========================
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", {
            replace: true,
        });
    };

    // =========================
    // LOADING
    // =========================
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] text-white">
                <div className="flex items-center gap-3 text-sm text-slate-400">
                    <Loader2
                        size={20}
                        className="animate-spin text-[#E8FF3D]"
                    />
                    Loading booking...
                </div>
            </div>
        );
    }

    if (!ride) {
        return null;
    }

    const rideStatus = String(
        ride.status || ""
    ).toUpperCase();

    const isAvailable =
        rideStatus === "AVAILABLE" &&
        Number(ride.availableSeats || 0) > 0;

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                GLOBAL AMBIENT GLOWS
            ====================================================== */}
            <div className="pointer-events-none fixed inset-0">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute right-1/4 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>

            {/* =====================================================
                CONTENT AREA
            ====================================================== */}
            <div>

                {/* =================================================
                    MAIN CONTENT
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
                                <Sparkles
                                    size={13}
                                    className="text-[#E8FF3D]"
                                />

                                <span>
                                    Secure Booking
                                </span>
                            </div>

                            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                                Book Your Ride
                            </h1>

                            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                Review your journey, choose the number
                                of seats, and confirm your booking.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    `/passenger/rides/${id}`
                                )
                            }
                            className="flex w-fit items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1318]/80 px-4 py-2.5 text-xs font-bold text-slate-300 backdrop-blur-xl transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white"
                        >
                            <ArrowLeft size={15} />

                            <span>
                                Back to Ride
                            </span>
                        </button>
                    </motion.div>

                    {/* =================================================
                        CONTENT GRID
                    ================================================== */}
                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">

                        {/* =================================================
                            LEFT COLUMN
                        ================================================== */}
                        <motion.section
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
                                RIDE SUMMARY
                            ================================================== */}
                            <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-2xl sm:p-7">

                                <div className="pointer-events-none absolute -right-24 -top-24 h-52 w-52 rounded-full bg-[#E8FF3D]/[0.05] blur-3xl" />

                                {/* Card header */}
                                <div className="relative flex items-center justify-between border-b border-white/[0.06] pb-5">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                            <CarFront size={20} />
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Ride Summary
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

                                        {rideStatus || "UNKNOWN"}
                                    </span>

                                </div>

                                {/* =================================================
                                    ROUTE
                                ================================================== */}
                                <div className="relative mt-7 flex gap-4">

                                    <div className="flex flex-col items-center">

                                        <div className="h-3.5 w-3.5 rounded-full border-2 border-[#E8FF3D] shadow-[0_0_10px_rgba(232,255,61,0.6)]" />

                                        <div className="my-1 h-16 border-l border-dashed border-slate-700" />

                                        <div className="h-3.5 w-3.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]" />

                                    </div>

                                    <div className="min-w-0 flex-1 space-y-7">

                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                                                Pickup Location
                                            </p>

                                            <p className="mt-1 truncate text-base font-black text-white sm:text-lg">
                                                {ride.pickupLocation ||
                                                    "Pickup location"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                                                Destination Point
                                            </p>

                                            <p className="mt-1 truncate text-base font-black text-white sm:text-lg">
                                                {ride.dropLocation ||
                                                    "Drop location"}
                                            </p>
                                        </div>

                                    </div>
                                </div>

                                {/* =================================================
                                    RIDE INFORMATION
                                ================================================== */}
                                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

                                    <Info
                                        icon={CalendarDays}
                                        label="Date"
                                        value={
                                            ride.rideDate || "—"
                                        }
                                    />

                                    <Info
                                        icon={Clock3}
                                        label="Time"
                                        value={
                                            ride.rideTime || "—"
                                        }
                                    />

                                    <Info
                                        icon={Users}
                                        label="Seats"
                                        value={`${ride.availableSeats || 0} Left`}
                                    />

                                    <Info
                                        icon={IndianRupee}
                                        label="Fare"
                                        value={`₹${Number(
                                            ride.price || 0
                                        ).toLocaleString("en-IN")}`}
                                        accent
                                    />

                                </div>

                            </section>

                            {/* =================================================
                                PASSENGER DETAILS
                            ================================================== */}
                            <section className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-2xl sm:p-7">

                                <div className="mb-5 flex items-center gap-3 border-b border-white/[0.06] pb-4">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                        <Users size={18} />
                                    </div>

                                    <div>
                                        <h2 className="text-base font-black text-white">
                                            Passenger Details
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            Booking will be made under
                                            this account
                                        </p>
                                    </div>

                                </div>

                                <div className="flex items-center gap-4">

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 font-black text-[#E8FF3D]">
                                        {user?.name
                                            ?.charAt(0)
                                            ?.toUpperCase() || "P"}
                                    </div>

                                    <div className="min-w-0">

                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                            Passenger
                                        </p>

                                        <p className="mt-1 truncate text-sm font-black text-white">
                                            {user?.name ||
                                                "Passenger"}
                                        </p>

                                        <p className="truncate text-xs text-slate-500">
                                            {user?.email ||
                                                "Email unavailable"}
                                        </p>

                                    </div>

                                </div>

                            </section>

                            {/* =================================================
                                TRUST CARD
                            ================================================== */}
                            <section className="rounded-3xl border border-[#E8FF3D]/10 bg-[#E8FF3D]/[0.035] p-5 backdrop-blur-xl">

                                <div className="flex gap-3">

                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10">
                                        <ShieldCheck
                                            size={18}
                                            className="text-[#E8FF3D]"
                                        />
                                    </div>

                                    <div>
                                        <p className="text-xs font-black text-white">
                                            Secure booking
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-slate-500">
                                            Your booking request is
                                            securely processed through
                                            RideFlow. Please verify the
                                            route, date, time and fare
                                            before confirming.
                                        </p>
                                    </div>

                                </div>

                            </section>

                        </motion.section>

                        {/* =================================================
                            RIGHT BOOKING PANEL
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
                                    PANEL HEADER
                                ================================================== */}
                                <div className="border-b border-white/[0.06] p-5 sm:p-6">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                            <Users size={20} />
                                        </div>

                                        <div>
                                            <p className="font-black text-white">
                                                Select Seats
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                Choose how many seats
                                                you need
                                            </p>
                                        </div>

                                    </div>

                                </div>

                                <div className="p-5 sm:p-6">

                                    {/* =================================================
                                        SEAT SELECTOR
                                    ================================================== */}
                                    <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-3">

                                        <div className="flex items-center justify-between">

                                            <button
                                                type="button"
                                                disabled={seats <= 1}
                                                onClick={() =>
                                                    handleSeatsChange(
                                                        seats - 1
                                                    )
                                                }
                                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.05] text-xl font-bold text-white transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-[#E8FF3D] disabled:cursor-not-allowed disabled:opacity-25"
                                            >
                                                −
                                            </button>

                                            <div className="text-center">

                                                <p className="text-3xl font-black text-white">
                                                    {seats}
                                                </p>

                                                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                    {seats === 1
                                                        ? "Seat"
                                                        : "Seats"}
                                                </p>

                                            </div>

                                            <button
                                                type="button"
                                                disabled={
                                                    seats >=
                                                    Number(
                                                        ride.availableSeats ||
                                                            0
                                                    )
                                                }
                                                onClick={() =>
                                                    handleSeatsChange(
                                                        seats + 1
                                                    )
                                                }
                                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.05] text-xl font-bold text-white transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-[#E8FF3D] disabled:cursor-not-allowed disabled:opacity-25"
                                            >
                                                +
                                            </button>

                                        </div>

                                    </div>

                                    <p className="mt-3 text-center text-[11px] text-slate-500">
                                        {ride.availableSeats || 0}{" "}
                                        seat(s) available
                                    </p>

                                    {/* =================================================
                                        PRICE
                                    ================================================== */}
                                    <div className="my-7 border-y border-white/[0.06] py-6">

                                        <div className="flex items-center justify-between text-sm">

                                            <span className="text-slate-500">
                                                ₹
                                                {Number(
                                                    ride.price || 0
                                                ).toLocaleString(
                                                    "en-IN"
                                                )}{" "}
                                                × {seats}{" "}
                                                {seats === 1
                                                    ? "seat"
                                                    : "seats"}
                                            </span>

                                            <span className="font-bold text-slate-300">
                                                ₹
                                                {totalPrice.toLocaleString(
                                                    "en-IN"
                                                )}
                                            </span>

                                        </div>

                                        <div className="mt-5 flex items-end justify-between">

                                            <span className="text-sm font-bold text-slate-300">
                                                Total Fare
                                            </span>

                                            <span className="text-3xl font-black text-[#E8FF3D]">
                                                ₹
                                                {totalPrice.toLocaleString(
                                                    "en-IN"
                                                )}
                                            </span>

                                        </div>

                                    </div>

                                    {/* =================================================
                                        CONFIRM BUTTON
                                    ================================================== */}
                                    <button
                                        type="button"
                                        onClick={handleBooking}
                                        disabled={
                                            booking ||
                                            !isAvailable ||
                                            Number(
                                                ride.availableSeats ||
                                                    0
                                            ) < seats
                                        }
                                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-4 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.2)] transition hover:bg-[#d8ef2e] hover:shadow-[0_0_30px_rgba(232,255,61,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none"
                                    >

                                        {booking ? (
                                            <>
                                                <Loader2
                                                    size={18}
                                                    className="animate-spin"
                                                />

                                                Confirming...
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2
                                                    size={17}
                                                />

                                                Confirm Booking

                                                <ArrowRight
                                                    size={17}
                                                />
                                            </>
                                        )}

                                    </button>

                                    {!isAvailable && (
                                        <p className="mt-3 text-center text-xs font-bold text-red-400">
                                            This ride is no longer
                                            available for booking.
                                        </p>
                                    )}

                                    <p className="mt-4 text-center text-[10px] leading-5 text-slate-600">
                                        By confirming, you agree to
                                        the RideFlow booking terms.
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
// LOCATION COMPONENT
// =========================================================
const Location = ({
    color,
    label,
    value,
}) => {
    return (
        <div className="relative flex items-center gap-5">

            <div
                className={`relative z-10 h-[23px] w-[23px] shrink-0 rounded-full ${color} ring-[6px] ring-[#0E1318]`}
            />

            <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    {label}
                </p>

                <p className="mt-1 truncate text-lg font-black text-white sm:text-xl">
                    {value || "Location unavailable"}
                </p>
            </div>

        </div>
    );
};

// =========================================================
// INFO COMPONENT
// =========================================================
const Info = ({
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
                {value}
            </p>
        </div>
    );
};

export default BookRide;