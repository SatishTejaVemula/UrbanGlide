import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import DriverSidebar from "../../components/driver/DriverSidebar";
import DriverTopbar from "../../components/driver/DriverTopbar";

import {
    ArrowRight,
    CalendarDays,
    CarFront,
    Clock3,
    Edit3,
    Loader2,
    MapPin,
    Plus,
    Trash2,
    Users,
    Route,
    CircleCheck,
    Gauge,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const MyRides = () => {
    const navigate = useNavigate();

    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    const [user, setUser] = useState(null);

    // =====================================================
    // LOAD USER FROM LOCAL STORAGE
    // =====================================================

    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            navigate("/login");
            return;
        }

        try {
            setUser(JSON.parse(storedUser));
        } catch (error) {
            console.error("Invalid user data:", error);

            localStorage.removeItem("user");
            navigate("/login");
        }
    }, [navigate]);

    // =====================================================
    // DRIVER ID
    // =====================================================

    const driverId = user?.authUserId;

    // =====================================================
    // LOAD RIDES
    // =====================================================

    useEffect(() => {
        if (!driverId) {
            return;
        }

        const loadRides = async () => {
            try {
                setLoading(true);

                const token = localStorage.getItem("token");

                if (!token) {
                    toast.error("Please login again.");
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/rides/driver/${driverId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setRides(response.data || []);
            } catch (error) {
                console.error(
                    "Failed to load rides:",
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
                    "Unable to load your rides."
                );
            } finally {
                setLoading(false);
            }
        };

        loadRides();
    }, [driverId, navigate]);

    // =====================================================
    // SORT RIDES
    // =====================================================

    const sortedRides = useMemo(() => {
        return [...rides].sort((a, b) => {
            const dateA = new Date(
                `${a.rideDate}T${a.rideTime || "00:00"}`
            );

            const dateB = new Date(
                `${b.rideDate}T${b.rideTime || "00:00"}`
            );

            return dateA - dateB;
        });
    }, [rides]);

    // =====================================================
    // STATS
    // =====================================================

    const availableCount = rides.filter(
        (ride) => ride.status === "AVAILABLE"
    ).length;

    const fullCount = rides.filter(
        (ride) => ride.status === "FULL"
    ).length;

    const cancelledCount = rides.filter(
        (ride) => ride.status === "CANCELLED"
    ).length;

    const totalSeats = rides.reduce(
        (sum, ride) =>
            sum + Number(ride.availableSeats || 0),
        0
    );

    // =====================================================
    // DELETE RIDE
    // =====================================================

    const handleDelete = async (rideId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this ride?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingId(rideId);

            const token = localStorage.getItem("token");

            if (!token) {
                toast.error("Please login again.");
                navigate("/login");
                return;
            }

            await axios.delete(
                `${API_URL}/api/rides/${rideId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setRides((previous) =>
                previous.filter(
                    (ride) => ride.id !== rideId
                )
            );

            toast.success(
                "Ride deleted successfully."
            );
        } catch (error) {
            console.error(
                "Delete ride failed:",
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

            if (error.response?.status === 403) {
                toast.error(
                    "You can only delete your own rides."
                );
            } else if (
                error.response?.status === 404
            ) {
                toast.error(
                    "Ride no longer exists."
                );
            } else {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to delete ride."
                );
            }
        } finally {
            setDeletingId(null);
        }
    };

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        return new Date(date).toLocaleDateString(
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
    // STATUS STYLES
    // =====================================================

    const getStatusClasses = (status) => {
        if (status === "FULL") {
            return "border-orange-400/20 bg-orange-400/10 text-orange-400";
        }

        if (status === "CANCELLED") {
            return "border-red-400/20 bg-red-400/10 text-red-400";
        }

        return "border-emerald-400/20 bg-emerald-400/10 text-emerald-400";
    };

    // =====================================================
    // STATUS DOT
    // =====================================================

    const getStatusDot = (status) => {
        if (status === "FULL") {
            return "bg-orange-400";
        }

        if (status === "CANCELLED") {
            return "bg-red-400";
        }

        return "bg-emerald-400";
    };

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                BACKGROUND
            ===================================================== */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">

                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />

                <div className="absolute left-1/3 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />

            </div>


            {/* =====================================================
                PAGE CONTENT
            ===================================================== */}

            <div>


                {/* =====================================================
                    MAIN
                ===================================================== */}

                <main className="relative z-10 mx-auto max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* =====================================================
                        HERO
                    ===================================================== */}

                    <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/40 backdrop-blur-2xl sm:p-8">

                        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E8FF3D]/[0.07] blur-3xl" />

                        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.025] blur-3xl" />

                        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

                            <div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">

                                    <CarFront size={13} />

                                    Driver Workspace

                                </div>

                                <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                                    My Rides
                                </h1>

                                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                    Manage every journey you've
                                    created, update ride details,
                                    and keep track of available
                                    seats.
                                </p>

                            </div>

                            <button
                                onClick={() =>
                                    navigate("/driver/create-ride")
                                }
                                className="flex items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.15)] transition hover:scale-[1.02] hover:bg-[#d8ef2e]"
                            >
                                <Plus size={17} />

                                Create Ride

                                <ArrowRight size={15} />
                            </button>

                        </div>

                    </section>

                    {/* =====================================================
                        STATS
                    ===================================================== */}

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <SummaryCard
                            label="Total Rides"
                            value={rides.length}
                            icon={CarFront}
                            subtitle="Created by you"
                        />

                        <SummaryCard
                            label="Available"
                            value={availableCount}
                            icon={CircleCheck}
                            subtitle="Open for bookings"
                        />

                        <SummaryCard
                            label="Full Rides"
                            value={fullCount}
                            icon={Users}
                            subtitle="No seats remaining"
                        />

                        <SummaryCard
                            label="Open Seats"
                            value={totalSeats}
                            icon={Gauge}
                            subtitle="Currently available"
                        />

                    </section>

                    {/* =====================================================
                        RIDE SECTION HEADER
                    ===================================================== */}

                    <section>

                        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

                            <div>

                                <div className="flex items-center gap-2">

                                    <span className="h-2 w-2 rounded-full bg-[#E8FF3D]" />

                                    <h2 className="text-lg font-black">
                                        Your Rides
                                    </h2>

                                </div>

                                <p className="mt-1 text-xs text-slate-400">
                                    View and manage all journeys
                                    created from your driver account.
                                </p>

                            </div>

                            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">

                                <span className="text-xs font-bold text-slate-400">

                                    {rides.length}{" "}

                                    {rides.length === 1
                                        ? "ride"
                                        : "rides"}

                                </span>

                            </div>

                        </div>

                        {/* =====================================================
                            LOADING
                        ===================================================== */}

                        {loading ? (

                            <div className="space-y-4">

                                {[1, 2, 3].map(
                                    (item) => (
                                        <div
                                            key={item}
                                            className="h-64 animate-pulse rounded-3xl border border-white/[0.05] bg-white/[0.02]"
                                        />
                                    )
                                )}

                            </div>

                        ) : sortedRides.length === 0 ? (

                            <EmptyRides
                                onCreate={() =>
                                    navigate(
                                        "/driver/rides/create"
                                    )
                                }
                            />

                        ) : (

                            /* =====================================================
                               RIDES
                            ===================================================== */

                            <div className="space-y-4">

                                {sortedRides.map(
                                    (ride) => (

                                        <article
                                            key={ride.id}
                                            className="group overflow-hidden rounded-3xl border border-white/[0.07] bg-[#0E1318]/90 shadow-xl shadow-black/20 backdrop-blur-xl transition hover:border-[#E8FF3D]/20"
                                        >

                                            <div className="p-5 sm:p-6">

                                                {/* TOP */}

                                                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                                                    {/* RIDE INFORMATION */}

                                                    <div className="min-w-0 flex-1">

                                                        <div className="mb-4 flex flex-wrap items-center gap-2">

                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-wider ${getStatusClasses(
                                                                    ride.status
                                                                )}`}
                                                            >

                                                                <span
                                                                    className={`h-1.5 w-1.5 rounded-full ${getStatusDot(
                                                                        ride.status
                                                                    )}`}
                                                                />

                                                                {ride.status ||
                                                                    "AVAILABLE"}

                                                            </span>

                                                            <span className="text-[10px] font-bold text-slate-600">
                                                                Ride #
                                                                {ride.id}
                                                            </span>

                                                        </div>

                                                        {/* ROUTE */}

                                                        <div className="flex flex-col gap-4 md:flex-row md:items-center">

                                                            {/* PICKUP */}

                                                            <div className="flex min-w-0 flex-1 items-center gap-3">

                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D]">

                                                                    <MapPin
                                                                        size={
                                                                            18
                                                                        }
                                                                    />

                                                                </div>

                                                                <div className="min-w-0">

                                                                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                                                                        Pickup
                                                                    </p>

                                                                    <p className="mt-1 truncate text-sm font-black text-white">
                                                                        {ride.pickupLocation ||
                                                                            "—"}
                                                                    </p>

                                                                </div>

                                                            </div>

                                                            {/* ARROW */}

                                                            <div className="hidden shrink-0 md:block">

                                                                <ArrowRight
                                                                    size={
                                                                        20
                                                                    }
                                                                    className="text-[#E8FF3D]/50"
                                                                />

                                                            </div>

                                                            {/* DESTINATION */}

                                                            <div className="flex min-w-0 flex-1 items-center gap-3">

                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D]">

                                                                    <MapPin
                                                                        size={
                                                                            18
                                                                        }
                                                                    />

                                                                </div>

                                                                <div className="min-w-0">

                                                                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                                                                        Destination
                                                                    </p>

                                                                    <p className="mt-1 truncate text-sm font-black text-white">
                                                                        {ride.dropLocation ||
                                                                            "—"}
                                                                    </p>

                                                                </div>

                                                            </div>

                                                        </div>

                                                    </div>

                                                    {/* PRICE */}

                                                    <div className="rounded-2xl border border-[#E8FF3D]/10 bg-[#E8FF3D]/[0.04] px-5 py-4 lg:min-w-[170px] lg:text-right">

                                                        <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                                                            Price / Seat
                                                        </p>

                                                        <p className="mt-1 text-2xl font-black text-[#E8FF3D]">

                                                            ₹
                                                            {Number(
                                                                ride.price ||
                                                                0
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )}

                                                        </p>

                                                    </div>

                                                </div>

                                                {/* DETAILS */}

                                                <div className="mt-6 grid gap-3 border-t border-white/[0.06] pt-5 sm:grid-cols-2 lg:grid-cols-4">

                                                    <Detail
                                                        icon={
                                                            CalendarDays
                                                        }
                                                        label="Date"
                                                        value={formatDate(
                                                            ride.rideDate
                                                        )}
                                                    />

                                                    <Detail
                                                        icon={Clock3}
                                                        label="Departure"
                                                        value={
                                                            ride.rideTime ||
                                                            "—"
                                                        }
                                                    />

                                                    <Detail
                                                        icon={Users}
                                                        label="Available Seats"
                                                        value={
                                                            ride.availableSeats ??
                                                            0
                                                        }
                                                    />

                                                    <Detail
                                                        icon={Route}
                                                        label="Ride ID"
                                                        value={`#${ride.id}`}
                                                    />

                                                </div>

                                                {/* ACTIONS */}

                                                <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:justify-end">

                                                    <button
                                                        onClick={() =>
                                                            navigate("/driver/rides/view", {
                                                                state: { ride },}
                                                            )
                                                        }
                                                        className="flex items-center justify-center gap-2 rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.04] px-4 py-2.5 text-xs font-black text-[#E8FF3D] transition hover:bg-[#E8FF3D] hover:text-slate-950"
                                                    >

                                                        View Ride

                                                        <ArrowRight
                                                            size={
                                                                14
                                                            }
                                                        />

                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            navigate(
                                                                `/driver/rides/${ride.id}/edit`
                                                            )
                                                        }
                                                        className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-black text-slate-400 transition hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-white"
                                                    >

                                                        <Edit3
                                                            size={
                                                                15
                                                            }
                                                        />

                                                        Edit Ride

                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(
                                                                ride.id
                                                            )
                                                        }
                                                        disabled={
                                                            deletingId ===
                                                            ride.id
                                                        }
                                                        className="flex items-center justify-center gap-2 rounded-xl border border-red-400/15 bg-red-400/[0.04] px-4 py-2.5 text-xs font-black text-red-400 transition hover:border-red-400/25 hover:bg-red-400/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                                                    >

                                                        {deletingId ===
                                                            ride.id ? (
                                                            <>
                                                                <Loader2
                                                                    size={
                                                                        15
                                                                    }
                                                                    className="animate-spin"
                                                                />

                                                                Deleting...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Trash2
                                                                    size={
                                                                        15
                                                                    }
                                                                />

                                                                Delete Ride
                                                            </>
                                                        )}

                                                    </button>

                                                </div>

                                            </div>

                                        </article>

                                    )
                                )}

                            </div>

                        )}

                    </section>

                </main>

            </div>

        </div>
    );
};

// =====================================================
// SUMMARY CARD
// =====================================================

const SummaryCard = ({
    label,
    value,
    icon: Icon,
    subtitle,
}) => {

    return (
        <div className="group rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 backdrop-blur-xl transition hover:border-[#E8FF3D]/20">

            <div className="flex items-center justify-between">

                <div>

                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-600">
                        {label}
                    </p>

                    <p className="mt-2 text-3xl font-black">
                        {value}
                    </p>

                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D] transition group-hover:bg-[#E8FF3D]/15">

                    <Icon size={20} />

                </div>

            </div>

            <p className="mt-4 text-xs text-slate-500">
                {subtitle}
            </p>

        </div>
    );
};

// =====================================================
// DETAIL
// =====================================================

const Detail = ({
    icon: Icon,
    label,
    value,
}) => {

    return (
        <div className="group flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-black/20 p-3 transition hover:border-[#E8FF3D]/15">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500 transition group-hover:text-[#E8FF3D]">

                <Icon size={16} />

            </div>

            <div className="min-w-0">

                <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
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
// EMPTY RIDES
// =====================================================

const EmptyRides = ({ onCreate }) => {

    return (
        <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-white/[0.10] bg-[#0E1318]/70 px-6 text-center backdrop-blur-xl">

            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8FF3D]/[0.04] blur-3xl" />

            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">

                <CarFront size={28} />

            </div>

            <h2 className="relative mt-5 text-xl font-black">
                No Rides Yet
            </h2>

            <p className="relative mt-2 max-w-md text-xs leading-6 text-slate-500">

                You haven't created any rides yet.
                Create your first ride and start
                sharing your journey with passengers.

            </p>

            <button
                onClick={onCreate}
                className="relative mt-6 flex items-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-xs font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.15)] transition hover:scale-[1.02] hover:bg-[#d8ef2e]"
            >

                <Plus size={16} />

                Create Your First Ride

                <ArrowRight size={14} />

            </button>

        </div>
    );
};

export default MyRides;