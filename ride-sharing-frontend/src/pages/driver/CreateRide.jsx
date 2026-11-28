import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import {
    ArrowLeft,
    CarFront,
    MapPin,
    CalendarDays,
    Clock3,
    Users,
    IndianRupee,
    Loader2,
    Route,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const CreateRide = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        pickupLocation: "",
        dropLocation: "",
        rideDate: "",
        rideTime: "",
        availableSeats: 1,
        price: "",
    });

    const [loading, setLoading] = useState(false);

    // =====================================================
    // HANDLE INPUT CHANGE
    // =====================================================

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =====================================================
    // HANDLE SUBMIT
    // =====================================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        // -------------------------------------------------
        // TOKEN CHECK
        // -------------------------------------------------

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        // -------------------------------------------------
        // USER CHECK
        // -------------------------------------------------

        if (!storedUser) {
            toast.error("Driver information not found.");
            return;
        }

        let user;

        try {
            user = JSON.parse(storedUser);
        } catch {
            toast.error("Invalid user session.");
            return;
        }

        const driverId = user?.authUserId;

        if (!driverId) {
            toast.error("Driver ID not found.");
            return;
        }

        // -------------------------------------------------
        // PICKUP VALIDATION
        // -------------------------------------------------

        if (!formData.pickupLocation.trim()) {
            toast.error("Enter the pickup location.");
            return;
        }

        // -------------------------------------------------
        // DROP VALIDATION
        // -------------------------------------------------

        if (!formData.dropLocation.trim()) {
            toast.error("Enter the drop location.");
            return;
        }

        // -------------------------------------------------
        // SAME LOCATION VALIDATION
        // -------------------------------------------------

        if (
            formData.pickupLocation
                .trim()
                .toLowerCase() ===
            formData.dropLocation
                .trim()
                .toLowerCase()
        ) {
            toast.error(
                "Pickup and drop locations must be different."
            );
            return;
        }

        // -------------------------------------------------
        // DATE VALIDATION
        // -------------------------------------------------

        if (!formData.rideDate) {
            toast.error("Select a ride date.");
            return;
        }

        // -------------------------------------------------
        // TIME VALIDATION
        // -------------------------------------------------

        if (!formData.rideTime) {
            toast.error("Select a ride time.");
            return;
        }

        // -------------------------------------------------
        // SEATS / PRICE
        // -------------------------------------------------

        const seats = Number(formData.availableSeats);
        const price = Number(formData.price);

        if (
            !Number.isInteger(seats) ||
            seats < 1 ||
            seats > 10
        ) {
            toast.error(
                "Seats must be between 1 and 10."
            );
            return;
        }

        if (
            !Number.isFinite(price) ||
            price <= 0
        ) {
            toast.error("Enter a valid price.");
            return;
        }

        // =================================================
        // CREATE RIDE
        // =================================================

        try {
            setLoading(true);

            const payload = {
                driverId: Number(driverId),
                pickupLocation:
                    formData.pickupLocation.trim(),
                dropLocation:
                    formData.dropLocation.trim(),
                rideDate: formData.rideDate,
                rideTime: formData.rideTime,
                availableSeats: seats,
                price: price,
                status: "AVAILABLE",
            };

            await axios.post(
                `${API_URL}/api/rides`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type":
                            "application/json",
                    },
                }
            );

            toast.success(
                "Ride created successfully! 🚗"
            );

            setTimeout(() => {
                navigate("/driver/dashboard");
            }, 700);
        } catch (error) {
            console.error(
                "Create ride failed:",
                error
            );

            if (
                error.response?.status === 401
            ) {
                toast.error(
                    "Your session has expired. Please login again."
                );

                localStorage.removeItem("token");
                localStorage.removeItem("user");
                localStorage.removeItem("role");

                navigate("/login");
            } else if (
                error.response?.status === 403
            ) {
                toast.error(
                    "Only drivers can create rides."
                );
            } else {
                toast.error(
                    error.response?.data?.message ||
                        "Failed to create ride."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // TODAY
    // =====================================================

    const today = new Date()
        .toISOString()
        .split("T")[0];

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white">

            {/* =================================================
                AMBIENT BACKGROUND
            ================================================= */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">

                <div
                    className="
                        absolute
                        -left-48
                        -top-48
                        h-[500px]
                        w-[500px]
                        rounded-full
                        bg-[#E8FF3D]/[0.045]
                        blur-[140px]
                    "
                />

                <div
                    className="
                        absolute
                        -bottom-48
                        -right-48
                        h-[500px]
                        w-[500px]
                        rounded-full
                        bg-[#E8FF3D]/[0.035]
                        blur-[140px]
                    "
                />

                <div
                    className="
                        absolute
                        left-1/3
                        top-1/2
                        h-[400px]
                        w-[400px]
                        rounded-full
                        bg-[#b9ff66]/[0.02]
                        blur-[160px]
                    "
                />

            </div>

            {/* =================================================
                PAGE CONTENT
            ================================================= */}

            <main
                className="
                    relative
                    z-10
                    mx-auto
                    w-full
                    max-w-[1600px]
                    px-4
                    py-6
                    sm:px-6
                    lg:px-8
                    lg:py-8
                "
            >

                {/* =================================================
                    PAGE HEADING
                ================================================= */}

                <div className="mb-8">

                    <div
                        className="
                            mb-4
                            inline-flex
                            items-center
                            gap-2
                            rounded-full
                            border
                            border-[#E8FF3D]/15
                            bg-[#E8FF3D]/[0.06]
                            px-3
                            py-1.5
                            text-xs
                            font-semibold
                            text-[#E8FF3D]
                        "
                    >
                        <Route size={14} />

                        Driver workspace
                    </div>

                    <h1
                        className="
                            text-3xl
                            font-black
                            tracking-tight
                            text-white
                            sm:text-4xl
                        "
                    >
                        Create a new ride
                    </h1>

                    <p
                        className="
                            mt-2
                            max-w-2xl
                            text-sm
                            leading-6
                            text-white/40
                        "
                    >
                        Add your journey details and make
                        your available seats visible to
                        passengers.
                    </p>

                </div>

                {/* =================================================
                    FORM + PREVIEW
                ================================================= */}

                <form
                    onSubmit={handleSubmit}
                    className="
                        grid
                        gap-6
                        lg:grid-cols-[minmax(0,1fr)_340px]
                    "
                >

                    {/* =================================================
                        FORM CARD
                    ================================================= */}

                    <div
                        className="
                            rounded-3xl
                            border
                            border-white/[0.08]
                            bg-white/[0.025]
                            p-5
                            shadow-2xl
                            shadow-black/20
                            backdrop-blur-xl
                            sm:p-7
                        "
                    >

                        {/* Card heading */}

                        <div className="mb-7">

                            <div className="flex items-center gap-3">

                                <div
                                    className="
                                        flex
                                        h-10
                                        w-10
                                        items-center
                                        justify-center
                                        rounded-xl
                                        bg-[#E8FF3D]/[0.08]
                                        text-[#E8FF3D]
                                    "
                                >
                                    <CarFront
                                        size={19}
                                    />
                                </div>

                                <div>
                                    <h2
                                        className="
                                            text-lg
                                            font-bold
                                            text-white
                                        "
                                    >
                                        Journey details
                                    </h2>

                                    <p
                                        className="
                                            mt-0.5
                                            text-xs
                                            text-white/30
                                        "
                                    >
                                        Tell passengers where
                                        and when you're
                                        travelling.
                                    </p>
                                </div>

                            </div>

                        </div>

                        {/* =================================================
                            LOCATIONS
                        ================================================= */}

                        <div
                            className="
                                grid
                                gap-5
                                sm:grid-cols-2
                            "
                        >

                            <FormField
                                label="Pickup location"
                                icon={MapPin}
                                name="pickupLocation"
                                value={
                                    formData.pickupLocation
                                }
                                onChange={handleChange}
                                placeholder="e.g. Hyderabad"
                            />

                            <FormField
                                label="Drop location"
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

                        <div
                            className="
                                mt-5
                                grid
                                gap-5
                                sm:grid-cols-2
                            "
                        >

                            <FormField
                                label="Ride date"
                                icon={CalendarDays}
                                type="date"
                                name="rideDate"
                                value={
                                    formData.rideDate
                                }
                                onChange={handleChange}
                                min={today}
                            />

                            <FormField
                                label="Departure time"
                                icon={Clock3}
                                type="time"
                                name="rideTime"
                                value={
                                    formData.rideTime
                                }
                                onChange={handleChange}
                            />

                        </div>

                        {/* =================================================
                            SEATS / PRICE
                        ================================================= */}

                        <div
                            className="
                                mt-5
                                grid
                                gap-5
                                sm:grid-cols-2
                            "
                        >

                            <FormField
                                label="Available seats"
                                icon={Users}
                                type="number"
                                name="availableSeats"
                                value={
                                    formData.availableSeats
                                }
                                onChange={handleChange}
                                min="1"
                                max="10"
                            />

                            <FormField
                                label="Price per seat"
                                icon={IndianRupee}
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="e.g. 350"
                                min="1"
                                step="0.01"
                            />

                        </div>

                        {/* =================================================
                            SUBMIT BUTTONS
                        ================================================= */}

                        <div
                            className="
                                mt-8
                                flex
                                flex-col-reverse
                                gap-3
                                sm:flex-row
                                sm:justify-end
                            "
                        >

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/driver/dashboard"
                                    )
                                }
                                className="
                                    rounded-2xl
                                    border
                                    border-white/[0.08]
                                    px-6
                                    py-3
                                    text-sm
                                    font-semibold
                                    text-white/45
                                    transition
                                    hover:bg-white/[0.05]
                                    hover:text-white
                                "
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="
                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-2xl
                                    bg-[#E8FF3D]
                                    px-7
                                    py-3
                                    text-sm
                                    font-bold
                                    text-[#080B0E]
                                    shadow-lg
                                    shadow-[#E8FF3D]/10
                                    transition
                                    hover:bg-[#f0ff72]
                                    active:scale-[0.98]
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />

                                        Creating ride...
                                    </>
                                ) : (
                                    <>
                                        <CarFront
                                            size={17}
                                        />

                                        Create ride
                                    </>
                                )}
                            </button>

                        </div>

                    </div>

                    {/* =================================================
                        RIDE PREVIEW
                    ================================================= */}

                    <div
                        className="
                            lg:sticky
                            lg:top-24
                            lg:self-start
                        "
                    >

                        <div
                            className="
                                overflow-hidden
                                rounded-3xl
                                border
                                border-white/[0.08]
                                bg-white/[0.025]
                                shadow-2xl
                                shadow-black/20
                                backdrop-blur-xl
                            "
                        >

                            {/* Preview header */}

                            <div
                                className="
                                    border-b
                                    border-white/[0.08]
                                    p-6
                                "
                            >

                                <div
                                    className="
                                        flex
                                        items-center
                                        gap-2
                                        text-[10px]
                                        font-bold
                                        uppercase
                                        tracking-[0.18em]
                                        text-white/30
                                    "
                                >
                                    <Route size={13} />

                                    Ride preview
                                </div>

                                <h2
                                    className="
                                        mt-3
                                        break-words
                                        text-lg
                                        font-bold
                                        text-white
                                    "
                                >
                                    {formData.pickupLocation ||
                                        "Pickup"}{" "}
                                    <span className="text-[#E8FF3D]">
                                        →
                                    </span>{" "}
                                    {formData.dropLocation ||
                                        "Destination"}
                                </h2>

                            </div>

                            {/* Preview details */}

                            <div className="space-y-4 p-6">

                                <PreviewItem
                                    icon={CalendarDays}
                                    label="Date"
                                    value={
                                        formData.rideDate
                                            ? new Date(
                                                  `${formData.rideDate}T00:00:00`
                                              ).toLocaleDateString(
                                                  "en-IN",
                                                  {
                                                      weekday:
                                                          "short",
                                                      day: "2-digit",
                                                      month: "short",
                                                      year: "numeric",
                                                  }
                                              )
                                            : "Not selected"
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
                                        formData.availableSeats ||
                                        "0"
                                    }
                                />

                                <PreviewItem
                                    icon={IndianRupee}
                                    label="Price per seat"
                                    value={
                                        formData.price
                                            ? `₹${Number(
                                                  formData.price
                                              ).toLocaleString(
                                                  "en-IN"
                                              )}`
                                            : "Not set"
                                    }
                                />

                            </div>

                            {/* Available status */}

                            <div
                                className="
                                    m-4
                                    rounded-2xl
                                    border
                                    border-[#E8FF3D]/10
                                    bg-[#E8FF3D]/[0.035]
                                    p-4
                                "
                            >

                                <div
                                    className="
                                        flex
                                        items-center
                                        gap-2
                                    "
                                >

                                    <span
                                        className="
                                            h-2
                                            w-2
                                            rounded-full
                                            bg-[#E8FF3D]
                                            shadow-[0_0_10px_rgba(232,255,61,0.6)]
                                        "
                                    />

                                    <span
                                        className="
                                            text-xs
                                            font-semibold
                                            text-[#E8FF3D]
                                        "
                                    >
                                        Available for booking
                                    </span>

                                </div>

                                <p
                                    className="
                                        mt-2
                                        text-xs
                                        leading-5
                                        text-white/30
                                    "
                                >
                                    Your ride will be published
                                    with AVAILABLE status.
                                </p>

                            </div>

                        </div>

                    </div>

                </form>

            </main>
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

            <span
                className="
                    mb-2
                    block
                    text-xs
                    font-semibold
                    text-white/45
                "
            >
                {label}
            </span>

            <div className="group relative">

                <Icon
                    size={17}
                    className="
                        pointer-events-none
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-white/25
                        transition
                        group-focus-within:text-[#E8FF3D]
                    "
                />

                <input
                    {...props}
                    type={type}
                    className="
                        h-12
                        w-full
                        rounded-2xl
                        border
                        border-white/[0.08]
                        bg-[#080B0E]/70
                        pl-11
                        pr-4
                        text-sm
                        font-medium
                        text-white
                        outline-none
                        transition
                        placeholder:text-white/20
                        hover:border-white/[0.12]
                        focus:border-[#E8FF3D]/40
                        focus:bg-[#080B0E]
                        focus:ring-4
                        focus:ring-[#E8FF3D]/[0.06]
                    "
                />

            </div>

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
        <div className="flex items-center gap-3">

            <div
                className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-white/[0.06]
                    bg-[#080B0E]
                    text-white/30
                "
            >
                <Icon size={17} />
            </div>

            <div className="min-w-0">

                <p
                    className="
                        text-[11px]
                        text-white/25
                    "
                >
                    {label}
                </p>

                <p
                    className="
                        mt-0.5
                        truncate
                        text-sm
                        font-semibold
                        text-white/75
                    "
                >
                    {value}
                </p>

            </div>

        </div>
    );
};

export default CreateRide;