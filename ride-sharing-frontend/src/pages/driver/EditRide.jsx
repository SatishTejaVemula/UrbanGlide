import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import DriverSidebar from "../../components/driver/DriverSidebar";
import DriverTopbar from "../../components/driver/DriverTopbar";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    CarFront,
    Clock3,
    IndianRupee,
    Loader2,
    MapPin,
    Save,
    Users,
    Info,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const EditRide = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        pickupLocation: "",
        dropLocation: "",
        rideDate: "",
        rideTime: "",
        availableSeats: 0,
        price: "",
        status: "AVAILABLE",
    });

    // =====================================================
    // SESSION EXPIRED
    // =====================================================

    const handleSessionExpired = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        toast.error("Session expired. Please login again.");

        navigate("/login");
    };

    // =====================================================
    // LOAD RIDE
    // =====================================================

    useEffect(() => {
        const loadRide = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                toast.error("Please login again.");
                navigate("/login");
                return;
            }

            try {
                setLoading(true);

                const response = await axios.get(
                    `${API_URL}/api/rides/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const ride = response.data;

                setFormData({
                    pickupLocation: ride.pickupLocation || "",
                    dropLocation: ride.dropLocation || "",
                    rideDate: ride.rideDate || "",
                    rideTime: ride.rideTime || "",
                    availableSeats: ride.availableSeats ?? 0,
                    price: ride.price ?? "",
                    status: ride.status || "AVAILABLE",
                });
            } catch (error) {
                console.error("Failed to load ride:", error);

                if (error.response?.status === 401) {
                    handleSessionExpired();
                    return;
                }

                if (error.response?.status === 403) {
                    toast.error("You cannot edit this ride.");
                    navigate("/driver/rides");
                    return;
                }

                if (error.response?.status === 404) {
                    toast.error("Ride not found.");
                    navigate("/driver/rides");
                    return;
                }

                toast.error(
                    error.response?.data?.message ||
                        "Failed to load ride."
                );
            } finally {
                setLoading(false);
            }
        };

        loadRide();
    }, [id, navigate]);

    // =====================================================
    // HANDLE INPUT
    // =====================================================

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            handleSessionExpired();
            return;
        }

        // -------------------------------------------------
        // VALIDATION
        // -------------------------------------------------

        const pickup = formData.pickupLocation.trim();
        const drop = formData.dropLocation.trim();

        if (!pickup) {
            toast.error("Enter pickup location.");
            return;
        }

        if (!drop) {
            toast.error("Enter drop location.");
            return;
        }

        if (pickup.toLowerCase() === drop.toLowerCase()) {
            toast.error(
                "Pickup and drop locations must be different."
            );
            return;
        }

        if (!formData.rideDate) {
            toast.error("Select a ride date.");
            return;
        }

        if (!formData.rideTime) {
            toast.error("Select a ride time.");
            return;
        }

        const price = Number(formData.price);

        if (!Number.isFinite(price) || price <= 0) {
            toast.error("Enter a valid price.");
            return;
        }

        // -------------------------------------------------
        // IMPORTANT
        //
        // availableSeats is NOT sent here.
        //
        // It is controlled by:
        // ACCEPT BOOKING -> decrease seats
        // CANCEL CONFIRMED -> restore seats
        //
        // -------------------------------------------------

        try {
            setSaving(true);

            await axios.put(
                `${API_URL}/api/rides/${id}`,
                {
                    pickupLocation: pickup,
                    dropLocation: drop,
                    rideDate: formData.rideDate,
                    rideTime: formData.rideTime,
                    price: price,
                    status: formData.status,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            toast.success("Ride updated successfully! 🚗");

            setTimeout(() => {
                navigate("/driver/rides");
            }, 700);
        } catch (error) {
            console.error("Update ride failed:", error);

            if (error.response?.status === 401) {
                handleSessionExpired();
                return;
            }

            if (error.response?.status === 403) {
                toast.error(
                    "You can only edit your own rides."
                );
                return;
            }

            if (error.response?.status === 404) {
                toast.error("Ride not found.");
                navigate("/driver/rides");
                return;
            }

            toast.error(
                error.response?.data?.message ||
                    "Failed to update ride."
            );
        } finally {
            setSaving(false);
        }
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080B0E] text-white">
                <DriverSidebar />

                <div className="lg:pl-[280px]">
                    <DriverTopbar />

                    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center">
                        <div className="flex items-center gap-3 text-sm text-slate-400">
                            <Loader2
                                size={20}
                                className="animate-spin text-[#E8FF3D]"
                            />

                            Loading ride...
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">


            {/* =====================================================
                BACKGROUND
            ===================================================== */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden lg:pl-[280px]">

                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px]" />

                <div className="absolute left-1/3 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />

            </div>

            {/* =====================================================
                PAGE
            ===================================================== */}

            <div>


                {/* =================================================
                    MAIN
                ================================================= */}

                <main className="relative z-10 mx-auto max-w-[1500px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* =================================================
                        HEADER
                    ================================================= */}

                    <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/40 backdrop-blur-2xl sm:p-8">

                        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E8FF3D]/[0.07] blur-3xl" />

                        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.025] blur-3xl" />

                        <div className="relative flex flex-col gap-5">

                            {/* BACK */}

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/driver/rides")
                                }
                                className="group flex w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
                            >
                                <ArrowLeft
                                    size={18}
                                    className="transition-transform group-hover:-translate-x-0.5"
                                />

                                Back to My Rides
                            </button>

                            {/* TITLE */}

                            <div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">

                                    <CarFront size={13} />

                                    Ride Management

                                </div>

                                <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                                    Edit Ride
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                                    Update your journey details.
                                    Confirmed bookings automatically
                                    control the remaining seat count.
                                </p>

                            </div>

                        </div>
                    </section>

                    {/* =================================================
                        FORM
                    ================================================= */}

                    <form
                        onSubmit={handleSubmit}
                        className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"
                    >

                        {/* =================================================
                            FORM CARD
                        ================================================= */}

                        <div className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/30 backdrop-blur-xl sm:p-7">

                            {/* HEADER */}

                            <div className="mb-7">

                                <div className="flex items-center gap-3">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                        <CarFront size={20} />
                                    </div>

                                    <div>

                                        <h2 className="text-lg font-black">
                                            Journey Details
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Modify your ride information
                                            below.
                                        </p>

                                    </div>

                                </div>

                            </div>

                            {/* =================================================
                                LOCATIONS
                            ================================================= */}

                            <div className="grid gap-5 sm:grid-cols-2">

                                <FormField
                                    label="Pickup Location"
                                    icon={MapPin}
                                    name="pickupLocation"
                                    value={
                                        formData.pickupLocation
                                    }
                                    onChange={handleChange}
                                    placeholder="e.g. Hyderabad"
                                />

                                <FormField
                                    label="Drop Location"
                                    icon={MapPin}
                                    name="dropLocation"
                                    value={
                                        formData.dropLocation
                                    }
                                    onChange={handleChange}
                                    placeholder="e.g. Vijayawada"
                                />

                            </div>

                            {/* =================================================
                                DATE / TIME
                            ================================================= */}

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">

                                <FormField
                                    label="Ride Date"
                                    icon={CalendarDays}
                                    type="date"
                                    name="rideDate"
                                    value={formData.rideDate}
                                    onChange={handleChange}
                                />

                                <FormField
                                    label="Departure Time"
                                    icon={Clock3}
                                    type="time"
                                    name="rideTime"
                                    value={formData.rideTime}
                                    onChange={handleChange}
                                />

                            </div>

                            {/* =================================================
                                SEATS / PRICE
                            ================================================= */}

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">

                                {/* AVAILABLE SEATS - READ ONLY */}

                                <ReadOnlyField
                                    label="Available Seats"
                                    icon={Users}
                                    value={formData.availableSeats}
                                />

                                <FormField
                                    label="Price Per Seat"
                                    icon={IndianRupee}
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    min="1"
                                    step="0.01"
                                    placeholder="e.g. 500"
                                />

                            </div>

                            {/* =================================================
                                SEAT INFORMATION
                            ================================================= */}

                            <div className="mt-4 flex gap-3 rounded-2xl border border-[#E8FF3D]/10 bg-[#E8FF3D]/[0.035] p-4">

                                <Info
                                    size={18}
                                    className="mt-0.5 shrink-0 text-[#E8FF3D]"
                                />

                                <div>

                                    <p className="text-xs font-bold text-[#E8FF3D]">
                                        Seat count is managed automatically
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Available seats decrease when
                                        you accept a passenger booking
                                        and are restored when a confirmed
                                        booking is cancelled.
                                    </p>

                                </div>

                            </div>

                            {/* =================================================
                                STATUS
                            ================================================= */}

                            <div className="mt-5">

                                <label className="block">

                                    <span className="mb-2 block text-xs font-semibold text-slate-400">
                                        Ride Status
                                    </span>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="h-12 w-full rounded-2xl border border-white/[0.08] bg-[#080B0E]/80 px-4 text-sm font-medium text-white outline-none transition focus:border-[#E8FF3D]/50 focus:ring-4 focus:ring-[#E8FF3D]/10"
                                    >

                                        <option value="AVAILABLE">
                                            AVAILABLE
                                        </option>

                                        <option value="FULL">
                                            FULL
                                        </option>

                                        <option value="CANCELLED">
                                            CANCELLED
                                        </option>

                                    </select>

                                </label>

                            </div>

                            {/* =================================================
                                ACTIONS
                            ================================================= */}

                            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(
                                            "/driver/rides"
                                        )
                                    }
                                    className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-7 py-3 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.12)] transition hover:bg-[#d8ef2e] disabled:cursor-not-allowed disabled:opacity-60"
                                >

                                    {saving ? (
                                        <>
                                            <Loader2
                                                size={17}
                                                className="animate-spin"
                                            />

                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={17} />

                                            Save Changes
                                        </>
                                    )}

                                </button>

                            </div>

                        </div>

                        {/* =================================================
                            PREVIEW
                        ================================================= */}

                        <div className="xl:sticky xl:top-24 xl:self-start">

                            <div className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/30 backdrop-blur-xl">

                                {/* PREVIEW HEADER */}

                                <div className="flex items-center gap-3">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                        <CarFront size={20} />
                                    </div>

                                    <div>

                                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">
                                            Live Preview
                                        </p>

                                        <p className="mt-1 text-xs font-semibold text-slate-400">
                                            Ride #{id}
                                        </p>

                                    </div>

                                </div>

                                {/* ROUTE */}

                                <div className="mt-6 rounded-2xl border border-white/[0.06] bg-black/20 p-4">

                                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                                        Route
                                    </p>

                                    <div className="mt-3 flex items-center gap-3">

                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                            <MapPin size={16} />
                                        </div>

                                        <div className="min-w-0">

                                            <p className="truncate text-sm font-black text-white">
                                                {formData.pickupLocation ||
                                                    "Pickup"}
                                            </p>

                                            <div className="my-1 flex items-center gap-1 text-slate-700">
                                                <div className="h-px w-6 bg-slate-700" />

                                                <ArrowRight size={12} />
                                            </div>

                                            <p className="truncate text-sm font-black text-white">
                                                {formData.dropLocation ||
                                                    "Destination"}
                                            </p>

                                        </div>

                                    </div>

                                </div>

                                {/* DETAILS */}

                                <div className="mt-4 space-y-3">

                                    <PreviewItem
                                        icon={CalendarDays}
                                        label="Date"
                                        value={
                                            formData.rideDate ||
                                            "Not selected"
                                        }
                                    />

                                    <PreviewItem
                                        icon={Clock3}
                                        label="Departure"
                                        value={
                                            formData.rideTime ||
                                            "Not selected"
                                        }
                                    />

                                    <PreviewItem
                                        icon={Users}
                                        label="Available seats"
                                        value={
                                            formData.availableSeats
                                        }
                                    />

                                    <PreviewItem
                                        icon={IndianRupee}
                                        label="Price per seat"
                                        value={`₹${Number(
                                            formData.price || 0
                                        ).toLocaleString(
                                            "en-IN"
                                        )}`}
                                    />

                                </div>

                                {/* STATUS */}

                                <div className="mt-5 rounded-2xl border border-[#E8FF3D]/10 bg-[#E8FF3D]/[0.035] p-4">

                                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                                        Current Status
                                    </p>

                                    <p className="mt-1 text-sm font-black text-[#E8FF3D]">
                                        {formData.status}
                                    </p>

                                </div>

                                {/* SEAT INFO */}

                                <div className="mt-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">

                                    <div className="flex items-start gap-3">

                                        <Users
                                            size={17}
                                            className="mt-0.5 shrink-0 text-[#E8FF3D]"
                                        />

                                        <div>

                                            <p className="text-xs font-bold text-slate-300">
                                                {formData.availableSeats}{" "}
                                                seat
                                                {formData.availableSeats === 1
                                                    ? ""
                                                    : "s"}{" "}
                                                currently available
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                Seat availability is
                                                controlled by booking
                                                acceptance and cancellation.
                                            </p>

                                        </div>

                                    </div>

                                </div>

                                {/* RIDE INFO */}

                                <div className="mt-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">

                                    <p className="text-xs font-semibold text-slate-300">
                                        Ride #{id}
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Changes to route, date, time,
                                        price and status will be saved
                                        when you click Save Changes.
                                    </p>

                                </div>

                            </div>

                        </div>

                    </form>

                </main>

            </div>
        </div>
    );
};

// =====================================================
// FORM FIELD
// =====================================================

const FormField = ({
    label,
    icon: Icon,
    type = "text",
    ...props
}) => {
    return (
        <label className="block">

            <span className="mb-2 block text-xs font-semibold text-slate-400">
                {label}
            </span>

            <div className="group relative">

                <Icon
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 transition group-focus-within:text-[#E8FF3D]"
                />

                <input
                    {...props}
                    type={type}
                    className="h-12 w-full rounded-2xl border border-white/[0.08] bg-[#080B0E]/80 pl-11 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-slate-600 focus:border-[#E8FF3D]/50 focus:ring-4 focus:ring-[#E8FF3D]/10"
                />

            </div>

        </label>
    );
};

// =====================================================
// READ ONLY FIELD
// =====================================================

const ReadOnlyField = ({
    label,
    icon: Icon,
    value,
}) => {
    return (
        <label className="block">

            <span className="mb-2 block text-xs font-semibold text-slate-400">
                {label}
            </span>

            <div className="relative">

                <Icon
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
                />

                <input
                    type="number"
                    value={value}
                    readOnly
                    className="h-12 w-full cursor-not-allowed rounded-2xl border border-white/[0.06] bg-black/30 pl-11 pr-4 text-sm font-bold text-slate-400 outline-none"
                />

            </div>

            <p className="mt-2 text-[10px] text-slate-600">
                Managed automatically by bookings
            </p>

        </label>
    );
};

// =====================================================
// PREVIEW ITEM
// =====================================================

const PreviewItem = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-black/20 p-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500">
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

export default EditRide;