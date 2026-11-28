import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    CarFront,
    Clock3,
    Edit3,
    Loader2,
    MapPin,
    Route,
    Trash2,
    Users,
    Gauge,
    CircleCheck,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const DriverRideDetails = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Ride passed from MyRides.jsx
    const selectedRide = location.state?.ride;

    const [ride, setRide] = useState(selectedRide || null);
    const [loading, setLoading] = useState(!selectedRide);
    const [deleting, setDeleting] = useState(false);

    // =====================================================
    // LOAD SINGLE RIDE
    // =====================================================

    useEffect(() => {
        const loadRide = async () => {
            try {
                setLoading(true);

                const token = localStorage.getItem("token");

                if (!token) {
                    toast.error("Please login again.");
                    navigate("/login");
                    return;
                }

                // If ride was passed through navigation,
                // use its ID to fetch the latest data.
                if (!selectedRide?.id) {
                    toast.error("Ride information not found.");
                    navigate("/driver/rides");
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/rides/${selectedRide.id}`,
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

                    toast.error(
                        "Session expired. Please login again."
                    );

                    navigate("/login");
                    return;
                }

                if (error.response?.status === 404) {
                    toast.error("Ride not found.");
                    navigate("/driver/rides");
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

        loadRide();
    }, [selectedRide?.id, navigate]);

    // =====================================================
    // DELETE RIDE
    // =====================================================

    const handleDelete = async () => {
        if (!ride) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this ride?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeleting(true);

            const token = localStorage.getItem("token");

            if (!token) {
                toast.error("Please login again.");
                navigate("/login");
                return;
            }

            await axios.delete(
                `${API_URL}/api/rides/${ride.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            toast.success("Ride deleted successfully.");

            navigate("/driver/rides");
        } catch (error) {
            console.error("Delete ride failed:", error);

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
            } else if (error.response?.status === 404) {
                toast.error("Ride no longer exists.");
            } else {
                toast.error(
                    error.response?.data?.message ||
                        "Failed to delete ride."
                );
            }
        } finally {
            setDeleting(false);
        }
    };

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        return new Date(date).toLocaleDateString("en-IN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    // =====================================================
    // STATUS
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
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white">
                <div className="pointer-events-none fixed inset-0 overflow-hidden">
                    <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />

                    <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />
                </div>

                <main className="relative z-10 mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
                    <div className="h-10 w-40 animate-pulse rounded-xl bg-white/[0.05]" />

                    <div className="mt-8 space-y-5">
                        <div className="h-48 animate-pulse rounded-3xl border border-white/[0.06] bg-[#0E1318]" />

                        <div className="h-80 animate-pulse rounded-3xl border border-white/[0.06] bg-[#0E1318]" />
                    </div>
                </main>
            </div>
        );
    }

    // =====================================================
    // RIDE NOT FOUND
    // =====================================================

    if (!ride) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] px-6 text-white">
                <div className="text-center">
                    <CarFront
                        size={48}
                        className="mx-auto text-slate-600"
                    />

                    <h1 className="mt-5 text-2xl font-black">
                        Ride Not Found
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        This ride may have been deleted
                        or no longer exists.
                    </p>

                    <button
                        onClick={() =>
                            navigate("/driver/rides")
                        }
                        className="mt-6 rounded-xl bg-[#E8FF3D] px-5 py-3 text-sm font-black text-slate-950"
                    >
                        Back to My Rides
                    </button>
                </div>
            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* BACKGROUND */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />

                <div className="absolute left-1/3 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>

            {/* MAIN */}

            <main className="relative z-10 mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                {/* BACK BUTTON */}

                <button
                    onClick={() =>
                        navigate("/driver/rides")
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-black text-slate-400 transition hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-white"
                >
                    <ArrowLeft size={15} />

                    Back to My Rides
                </button>

                {/* HEADER */}

                <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/30 backdrop-blur-2xl sm:p-8">
                    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E8FF3D]/[0.07] blur-3xl" />

                    <div className="relative">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                                    <CarFront size={13} />

                                    Driver Ride
                                </div>

                                <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                                    Ride Details
                                </h1>

                                <p className="mt-2 text-sm text-slate-500">
                                    Complete information about
                                    this journey.
                                </p>
                            </div>

                            <div
                                className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-black uppercase tracking-wider ${getStatusClasses(
                                    ride.status
                                )}`}
                            >
                                <span
                                    className={`h-2 w-2 rounded-full ${getStatusDot(
                                        ride.status
                                    )}`}
                                />

                                {ride.status || "AVAILABLE"}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ROUTE */}

                <section className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-8">
                    <div className="flex items-center gap-2">
                        <Route
                            size={18}
                            className="text-[#E8FF3D]"
                        />

                        <h2 className="text-lg font-black">
                            Journey
                        </h2>
                    </div>

                    <div className="mt-8 grid gap-6 md:grid-cols-[1fr_auto_1fr] md:items-center">

                        {/* PICKUP */}

                        <LocationCard
                            label="Pickup Location"
                            value={ride.pickupLocation}
                        />

                        {/* ARROW */}

                        <div className="hidden h-12 w-12 items-center justify-center rounded-full border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D] md:flex">
                            <ArrowRight size={20} />
                        </div>

                        {/* DESTINATION */}

                        <LocationCard
                            label="Destination"
                            value={ride.dropLocation}
                        />
                    </div>
                </section>

                {/* RIDE INFORMATION */}

                <section className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-8">
                    <div className="flex items-center gap-2">
                        <CircleCheck
                            size={18}
                            className="text-[#E8FF3D]"
                        />

                        <h2 className="text-lg font-black">
                            Ride Information
                        </h2>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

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
                                ride.rideTime || "—"
                            }
                        />

                        <InfoCard
                            icon={Users}
                            label="Available Seats"
                            value={
                                ride.availableSeats ?? 0
                            }
                        />

                        <InfoCard
                            icon={Gauge}
                            label="Price / Seat"
                            value={`₹${Number(
                                ride.price || 0
                            ).toLocaleString("en-IN")}`}
                            highlight
                        />
                    </div>
                </section>

                {/* RIDE ID */}

                <section className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/20 backdrop-blur-xl">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-600">
                                Ride ID
                            </p>

                            <p className="mt-1 text-lg font-black text-white">
                                #{ride.id}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-600">
                                Driver ID
                            </p>

                            <p className="mt-1 text-lg font-black text-white">
                                #{ride.driverId}
                            </p>
                        </div>
                    </div>
                </section>

                {/* ACTIONS */}

                <section className="flex flex-col gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:justify-end">

                    <button
                        onClick={() =>
                            navigate(
                                `/driver/rides/${ride.id}/edit`
                            )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-xs font-black text-slate-300 transition hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-white"
                    >
                        <Edit3 size={15} />

                        Edit Ride
                    </button>

                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-400/15 bg-red-400/[0.04] px-5 py-3 text-xs font-black text-red-400 transition hover:border-red-400/25 hover:bg-red-400/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {deleting ? (
                            <>
                                <Loader2
                                    size={15}
                                    className="animate-spin"
                                />

                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 size={15} />

                                Delete Ride
                            </>
                        )}
                    </button>
                </section>
            </main>
        </div>
    );
};

// =====================================================
// LOCATION CARD
// =====================================================

const LocationCard = ({ label, value }) => {
    return (
        <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">
            <div className="flex items-start gap-4">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                    <MapPin size={18} />
                </div>

                <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                        {label}
                    </p>

                    <p className="mt-2 break-words text-sm font-black text-white">
                        {value || "—"}
                    </p>
                </div>
            </div>
        </div>
    );
};

// =====================================================
// INFO CARD
// =====================================================

const InfoCard = ({
    icon: Icon,
    label,
    value,
    highlight = false,
}) => {
    return (
        <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-4">
            <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500">
                    <Icon size={17} />
                </div>

                <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                        {label}
                    </p>

                    <p
                        className={`mt-1 truncate text-sm font-black ${
                            highlight
                                ? "text-[#E8FF3D]"
                                : "text-white"
                        }`}
                    >
                        {value}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DriverRideDetails;