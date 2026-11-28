import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    updateDriverLocation,
    getSearchingRideRequests,
    acceptRideRequest,
} from "../../api/rideRequestApi";
import {
    CarFront,
    CircleDollarSign,
    Star,
    Users,
    ShieldCheck,
    ArrowRight,
    Sparkles,
    Plus,
    Clock3,
} from "lucide-react";
import toast from "react-hot-toast";

import { useOutletContext } from "react-router-dom";

import StatCard from "../../components/driver/StatCard";
import RideCard from "../../components/driver/RideCard";

const API_URL = "http://localhost:8080";
const DriverDashboard = () => {
    const navigate = useNavigate();

    // =====================================================
    // USER FROM DRIVER LAYOUT
    // =====================================================

    const { user } = useOutletContext();

    // =====================================================
    // STATE
    // =====================================================

    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);

    // =====================================================
    // ON-DEMAND RIDE REQUESTS
    // =====================================================

    const [rideRequests, setRideRequests] = useState([]);

    // Send driver's current location every 10 seconds
    useEffect(() => {
        const sendLocation = () => {
            if (!navigator.geolocation) {
                console.warn("Geolocation is not supported by this browser.");
                return;
            }

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        const storedUser = localStorage.getItem("user");
                        const currentUser = storedUser
                            ? JSON.parse(storedUser)
                            : null;

                        const currentDriverId =
                            currentUser?.authUserId || currentUser?.id;

                        if (!currentDriverId) {
                            return;
                        }

                        await updateDriverLocation({
                            driverId: currentDriverId,
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude,
                            online: true,
                            available: true,
                        });
                    } catch (error) {
                        console.error(
                            "Location update failed:",
                            error
                        );
                    }
                },
                (error) => {
                    console.error(
                        "Unable to get driver location:",
                        error
                    );
                }
            );
        };

        sendLocation();

        const interval = setInterval(
            sendLocation,
            10000
        );

        return () => clearInterval(interval);
    }, []);

    // Poll for incoming on-demand ride requests every 3 seconds
    useEffect(() => {
        const loadRideRequests = async () => {
            try {
                const requests =
                    await getSearchingRideRequests();

                setRideRequests(
                    Array.isArray(requests)
                        ? requests
                        : []
                );
            } catch (error) {
                console.error(
                    "Failed to load ride requests:",
                    error
                );
            }
        };

        loadRideRequests();

        const interval = setInterval(
            loadRideRequests,
            3000
        );

        return () => clearInterval(interval);
    }, []);

    // =====================================================
    // DRIVER ID
    // =====================================================

    const driverId = useMemo(() => {
        return user?.authUserId || user?.id;
    }, [user]);

    // =====================================================
    // LOAD RIDES
    // =====================================================

    useEffect(() => {
        const loadRides = async () => {
            const token =
                localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                setLoading(true);

                const response =
                    await axios.get(
                        `${API_URL}/api/rides`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`,
                            },
                        }
                    );

                setRides(response.data || []);

            } catch (error) {
                console.error(
                    "Failed to load driver rides:",
                    error
                );

                // ==========================================
                // SESSION EXPIRED
                // ==========================================

                if (
                    error.response?.status ===
                    401
                ) {
                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );

                    localStorage.removeItem(
                        "role"
                    );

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
    }, [navigate]);

    // =====================================================
    // MY RIDES
    // =====================================================

    const myRides = useMemo(() => {
        if (!driverId) {
            return [];
        }

        return rides.filter(
            (ride) =>
                Number(ride.driverId) ===
                Number(driverId)
        );
    }, [rides, driverId]);

    // =====================================================
    // AVAILABLE RIDES
    // =====================================================

    const availableRides = useMemo(() => {
        return myRides.filter(
            (ride) =>
                ride.status?.toUpperCase() ===
                "AVAILABLE"
        );
    }, [myRides]);

    // =====================================================
    // FULL RIDES
    // =====================================================

    const fullRides = useMemo(() => {
        return myRides.filter(
            (ride) =>
                ride.status?.toUpperCase() ===
                "FULL"
        );
    }, [myRides]);

    // =====================================================
    // COMPLETED RIDES
    // =====================================================

    const completedRides = useMemo(() => {
        return myRides.filter(
            (ride) =>
                ride.status?.toUpperCase() ===
                "COMPLETED"
        );
    }, [myRides]);

    // =====================================================
    // TOTAL AVAILABLE SEATS
    // =====================================================

    const totalSeats = useMemo(() => {
        return myRides.reduce(
            (total, ride) =>
                total +
                Number(
                    ride.availableSeats || 0
                ),
            0
        );
    }, [myRides]);

    // =====================================================
    // ESTIMATED REVENUE
    // =====================================================

    const estimatedRevenue = useMemo(() => {
        return myRides.reduce(
            (total, ride) =>
                total +
                Number(ride.price || 0),
            0
        );
    }, [myRides]);

    // =====================================================
    // UPCOMING RIDES
    // =====================================================

    const upcomingRides = useMemo(() => {
        return [...myRides]
            .sort((a, b) => {
                const dateA = new Date(
                    `${a.rideDate}T${a.rideTime || "00:00"
                    }`
                );

                const dateB = new Date(
                    `${b.rideDate}T${b.rideTime || "00:00"
                    }`
                );

                return dateA - dateB;
            })
            .slice(0, 4);
    }, [myRides]);

    // =====================================================
    // AVAILABILITY PERCENTAGE
    // =====================================================

    const availabilityPercentage =
        myRides.length > 0
            ? Math.round(
                (availableRides.length /
                    myRides.length) *
                100
            )
            : 0;

    // =====================================================
    // SEAT PERCENTAGE
    // =====================================================

    const seatPercentage =
        totalSeats > 0
            ? Math.min(totalSeats * 10, 100)
            : 0;

    // =====================================================
    // NAVIGATION
    // =====================================================

    const handleCreateRide = () => {
        navigate("/driver/create-ride");
    };

    const handleViewRides = () => {
        navigate("/driver/rides");
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                relative
                min-h-[calc(100vh-80px)]
                overflow-x-hidden
                bg-[#080B0E]
                text-white
                selection:bg-[#E8FF3D]
                selection:text-black
            "
        >
            {/* =================================================
                BACKGROUND
            ================================================= */}

            <div
                className="
                    pointer-events-none
                    fixed
                    inset-0
                    overflow-hidden
                "
            >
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
                MAIN CONTENT

                IMPORTANT:

                DriverLayout already provides:

                lg:pl-[280px]
                pt-20

                Therefore DO NOT add either of them here.
            ================================================= */}

            <main
                className="
                    relative
                    z-10
                    mx-auto
                    w-full
                    max-w-[1600px]
                    space-y-8
                    px-4
                    py-6
                    sm:px-6
                    lg:px-8
                    lg:py-8
                "
            >
                {/* =================================================
                    HERO
                ================================================= */}

                <section
                    className="
                        relative
                        overflow-hidden
                        rounded-3xl
                        border
                        border-white/[0.08]
                        bg-[#0E1318]/90
                        p-6
                        shadow-xl
                        shadow-black/40
                        backdrop-blur-2xl
                        sm:p-8
                    "
                >
                    <div
                        className="
                            pointer-events-none
                            absolute
                            -right-20
                            -top-20
                            h-64
                            w-64
                            rounded-full
                            bg-[#E8FF3D]/[0.08]
                            blur-3xl
                        "
                    />

                    <div
                        className="
                            relative
                            flex
                            flex-col
                            justify-between
                            gap-6
                            lg:flex-row
                            lg:items-center
                        "
                    >
                        {/* HERO TEXT */}

                        <div className="max-w-2xl">

                            <div
                                className="
                                    inline-flex
                                    items-center
                                    gap-2
                                    rounded-full
                                    border
                                    border-[#E8FF3D]/30
                                    bg-[#E8FF3D]/10
                                    px-3.5
                                    py-1
                                    text-xs
                                    font-bold
                                    text-[#E8FF3D]
                                "
                            >
                                <Sparkles size={13} />

                                Driver Console
                            </div>

                            <h1
                                className="
                                    mt-3
                                    text-2xl
                                    font-black
                                    tracking-tight
                                    sm:text-3xl
                                    lg:text-4xl
                                "
                            >
                                Good day,{" "}

                                <span
                                    className="
                                        bg-gradient-to-r
                                        from-white
                                        via-slate-100
                                        to-[#E8FF3D]
                                        bg-clip-text
                                        text-transparent
                                    "
                                >
                                    {user?.name?.split(
                                        " "
                                    )[0] || "Driver"}
                                </span>{" "}

                                👋
                            </h1>

                            <p
                                className="
                                    mt-2
                                    text-xs
                                    leading-relaxed
                                    text-slate-400
                                    sm:text-sm
                                "
                            >
                                Manage your rides,
                                track availability,
                                review your
                                performance, and keep
                                your passengers moving.
                            </p>
                        </div>

                        {/* HERO BUTTONS */}

                        <div
                            className="
                                flex
                                flex-col
                                gap-3
                                sm:flex-row
                            "
                        >
                            <button
                                type="button"
                                onClick={
                                    handleCreateRide
                                }
                                className="
                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-2xl
                                    bg-[#E8FF3D]
                                    px-5
                                    py-3.5
                                    text-sm
                                    font-black
                                    text-slate-950
                                    shadow-[0_0_25px_rgba(232,255,61,0.25)]
                                    transition
                                    hover:scale-[1.02]
                                    hover:bg-[#d8ef2e]
                                "
                            >
                                <Plus size={16} />

                                Create Ride
                            </button>

                            <button
                                type="button"
                                onClick={
                                    handleViewRides
                                }
                                className="
                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-2xl
                                    border
                                    border-white/10
                                    bg-white/[0.04]
                                    px-5
                                    py-3.5
                                    text-sm
                                    font-bold
                                    text-slate-200
                                    transition
                                    hover:border-[#E8FF3D]/30
                                    hover:bg-[#E8FF3D]/[0.05]
                                "
                            >
                                <CarFront
                                    size={16}
                                    className="text-[#E8FF3D]"
                                />

                                My Rides
                            </button>
                        </div>
                    </div>
                </section>

                {/* =================================================
                    STATS
                ================================================= */}

                <section
                    className="
                        grid
                        gap-4
                        sm:grid-cols-2
                        xl:grid-cols-4
                    "
                >
                    <StatCard
                        title="Total Rides"
                        value={myRides.length}
                        subtitle="All created rides"
                        icon={CarFront}
                        trend="Active"
                        trendUp
                    />

                    <StatCard
                        title="Available Rides"
                        value={
                            availableRides.length
                        }
                        subtitle="Currently accepting"
                        icon={Users}
                        trend="Live"
                        trendUp
                    />

                    <StatCard
                        title="Estimated Earnings"
                        value={`₹${estimatedRevenue.toLocaleString(
                            "en-IN"
                        )}`}
                        subtitle="Listed ride value"
                        icon={CircleDollarSign}
                        trend="Revenue"
                        trendUp
                    />

                    <StatCard
                        title="Driver Rating"
                        value="5.0"
                        subtitle="Based on your profile"
                        icon={Star}
                        trend="Excellent"
                        trendUp
                    />
                </section>

                {/* =================================================
                    CONTENT
                ================================================= */}

                <section
                    className="
                        grid
                        gap-6
                        xl:grid-cols-[1.6fr_1fr]
                    "
                >
                    {/* =================================================
                        RIDES
                    ================================================= */}

                    <div
                        className="
                            rounded-3xl
                            border
                            border-white/[0.08]
                            bg-[#0E1318]/90
                            p-5
                            shadow-xl
                            shadow-black/30
                            backdrop-blur-2xl
                            sm:p-6
                        "
                    >
                        <div
                            className="
                                mb-6
                                flex
                                flex-col
                                gap-4
                                border-b
                                border-white/[0.06]
                                pb-4
                                sm:flex-row
                                sm:items-center
                                sm:justify-between
                            "
                        >
                            <div>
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
                                            animate-pulse
                                            rounded-full
                                            bg-[#E8FF3D]
                                        "
                                    />

                                    <h2
                                        className="
                                            text-lg
                                            font-black
                                        "
                                    >
                                        Your Upcoming
                                        Rides
                                    </h2>
                                </div>

                                <p
                                    className="
                                        mt-1
                                        text-xs
                                        text-slate-400
                                    "
                                >
                                    Your latest scheduled
                                    journeys
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={
                                    handleViewRides
                                }
                                className="
                                    flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-xl
                                    border
                                    border-[#E8FF3D]/30
                                    bg-[#E8FF3D]/10
                                    px-3.5
                                    py-2
                                    text-xs
                                    font-bold
                                    text-[#E8FF3D]
                                    transition
                                    hover:bg-[#E8FF3D]
                                    hover:text-slate-950
                                "
                            >
                                View All

                                <ArrowRight size={13} />
                            </button>
                        </div>

                        {/* RIDES */}

                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(
                                    (item) => (
                                        <div
                                            key={item}
                                            className="
                                                h-44
                                                animate-pulse
                                                rounded-3xl
                                                border
                                                border-white/[0.05]
                                                bg-white/[0.02]
                                            "
                                        />
                                    )
                                )}
                            </div>
                        ) : upcomingRides.length >
                            0 ? (
                            <div className="space-y-4">
                                {upcomingRides.map(
                                    (ride) => (
                                        <RideCard
                                            key={ride.id}
                                            ride={ride}
                                        />
                                    )
                                )}
                            </div>
                        ) : (
                            <div
                                className="
                                    flex
                                    min-h-64
                                    flex-col
                                    items-center
                                    justify-center
                                    rounded-3xl
                                    border
                                    border-dashed
                                    border-white/10
                                    bg-black/20
                                    p-8
                                    text-center
                                "
                            >
                                <div
                                    className="
                                        flex
                                        h-16
                                        w-16
                                        items-center
                                        justify-center
                                        rounded-2xl
                                        border
                                        border-[#E8FF3D]/20
                                        bg-[#E8FF3D]/10
                                        text-[#E8FF3D]
                                    "
                                >
                                    <CarFront size={28} />
                                </div>

                                <h3
                                    className="
                                        mt-4
                                        font-bold
                                    "
                                >
                                    No Rides Yet
                                </h3>

                                <p
                                    className="
                                        mt-1
                                        max-w-sm
                                        text-xs
                                        text-slate-400
                                    "
                                >
                                    Create your first
                                    ride and start
                                    sharing your journey
                                    with passengers.
                                </p>

                                <button
                                    type="button"
                                    onClick={
                                        handleCreateRide
                                    }
                                    className="
                                        mt-5
                                        flex
                                        items-center
                                        gap-2
                                        rounded-xl
                                        bg-[#E8FF3D]
                                        px-5
                                        py-2.5
                                        text-xs
                                        font-black
                                        text-slate-950
                                        transition
                                        hover:bg-[#d8ef2e]
                                    "
                                >
                                    <Plus size={15} />

                                    Create Ride
                                </button>
                            </div>
                        )}
                    </div>

                    {/* =================================================
                        PERFORMANCE
                    ================================================= */}

                    <div className="space-y-6">

                        {/* PERFORMANCE CARD */}

                        <div
                            className="
                                rounded-3xl
                                border
                                border-white/[0.08]
                                bg-[#0E1318]/90
                                p-5
                                shadow-xl
                                shadow-black/30
                                backdrop-blur-2xl
                                sm:p-6
                            "
                        >
                            <h2
                                className="
                                    text-lg
                                    font-black
                                "
                            >
                                Driver Performance
                            </h2>

                            <p
                                className="
                                    mt-1
                                    text-xs
                                    text-slate-400
                                "
                            >
                                A quick look at your
                                activity
                            </p>

                            <div className="mt-6 space-y-5">

                                {/* AVAILABILITY */}

                                <div>
                                    <div
                                        className="
                                            mb-2
                                            flex
                                            justify-between
                                        "
                                    >
                                        <span
                                            className="
                                                text-sm
                                                text-slate-400
                                            "
                                        >
                                            Ride
                                            Availability
                                        </span>

                                        <span
                                            className="
                                                text-sm
                                                font-bold
                                                text-[#E8FF3D]
                                            "
                                        >
                                            {
                                                availabilityPercentage
                                            }
                                            %
                                        </span>
                                    </div>

                                    <div
                                        className="
                                            h-2
                                            overflow-hidden
                                            rounded-full
                                            bg-white/[0.06]
                                        "
                                    >
                                        <div
                                            className="
                                                h-full
                                                rounded-full
                                                bg-[#E8FF3D]
                                                transition-all
                                                duration-500
                                            "
                                            style={{
                                                width: `${availabilityPercentage}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* SEATS */}

                                <div>
                                    <div
                                        className="
                                            mb-2
                                            flex
                                            justify-between
                                        "
                                    >
                                        <span
                                            className="
                                                text-sm
                                                text-slate-400
                                            "
                                        >
                                            Available
                                            Seats
                                        </span>

                                        <span
                                            className="
                                                text-sm
                                                font-bold
                                                text-[#E8FF3D]
                                            "
                                        >
                                            {totalSeats}
                                        </span>
                                    </div>

                                    <div
                                        className="
                                            h-2
                                            overflow-hidden
                                            rounded-full
                                            bg-white/[0.06]
                                        "
                                    >
                                        <div
                                            className="
                                                h-full
                                                rounded-full
                                                bg-[#E8FF3D]
                                                transition-all
                                                duration-500
                                            "
                                            style={{
                                                width: `${seatPercentage}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* RATING */}

                                <div
                                    className="
                                        rounded-3xl
                                        border
                                        border-[#E8FF3D]/20
                                        bg-[#E8FF3D]/[0.04]
                                        p-5
                                    "
                                >
                                    <div
                                        className="
                                            flex
                                            items-center
                                            gap-3
                                        "
                                    >
                                        <div
                                            className="
                                                flex
                                                h-11
                                                w-11
                                                items-center
                                                justify-center
                                                rounded-2xl
                                                border
                                                border-[#E8FF3D]/25
                                                bg-[#E8FF3D]/10
                                                text-[#E8FF3D]
                                            "
                                        >
                                            <Star
                                                size={20}
                                                fill="currentColor"
                                            />
                                        </div>

                                        <div>
                                            <p
                                                className="
                                                    text-[10px]
                                                    font-bold
                                                    uppercase
                                                    tracking-wider
                                                    text-slate-500
                                                "
                                            >
                                                Current
                                                Rating
                                            </p>

                                            <p
                                                className="
                                                    mt-1
                                                    text-xl
                                                    font-black
                                                "
                                            >
                                                5.0

                                                <span
                                                    className="
                                                        ml-1
                                                        text-sm
                                                        font-normal
                                                        text-slate-500
                                                    "
                                                >
                                                    / 5.0
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    <p
                                        className="
                                            mt-4
                                            text-xs
                                            leading-5
                                            text-slate-400
                                        "
                                    >
                                        Keep providing
                                        reliable rides to
                                        maintain your
                                        excellent driver
                                        rating.
                                    </p>
                                </div>

                                {/* STATISTICS */}

                                <div
                                    className="
                                        grid
                                        grid-cols-2
                                        gap-3
                                    "
                                >
                                    <div
                                        className="
                                            rounded-2xl
                                            border
                                            border-white/[0.06]
                                            bg-black/30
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
                                            <CarFront
                                                size={15}
                                                className="text-[#E8FF3D]"
                                            />

                                            <p
                                                className="
                                                    text-xs
                                                    text-slate-500
                                                "
                                            >
                                                Full Rides
                                            </p>
                                        </div>

                                        <p
                                            className="
                                                mt-2
                                                text-2xl
                                                font-black
                                            "
                                        >
                                            {
                                                fullRides.length
                                            }
                                        </p>
                                    </div>

                                    <div
                                        className="
                                            rounded-2xl
                                            border
                                            border-white/[0.06]
                                            bg-black/30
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
                                            <Users
                                                size={15}
                                                className="text-[#E8FF3D]"
                                            />

                                            <p
                                                className="
                                                    text-xs
                                                    text-slate-500
                                                "
                                            >
                                                Seats Open
                                            </p>
                                        </div>

                                        <p
                                            className="
                                                mt-2
                                                text-2xl
                                                font-black
                                            "
                                        >
                                            {totalSeats}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* TRUST BOX */}

                        <div
                            className="
                                rounded-3xl
                                border
                                border-[#E8FF3D]/20
                                bg-[#E8FF3D]/[0.04]
                                p-5
                                sm:p-6
                            "
                        >
                            <div
                                className="
                                    flex
                                    items-start
                                    gap-3
                                "
                            >
                                <ShieldCheck
                                    size={22}
                                    className="
                                        mt-0.5
                                        shrink-0
                                        text-[#E8FF3D]
                                    "
                                />

                                <div>
                                    <h3 className="font-bold">
                                        Keep your
                                        passengers
                                        confident
                                    </h3>

                                    <p
                                        className="
                                            mt-1
                                            text-xs
                                            leading-5
                                            text-slate-400
                                        "
                                    >
                                        Keep your ride
                                        information, vehicle
                                        details and profile
                                        up to date so
                                        passengers can book
                                        with confidence.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* QUICK STATS */}

                        <div
                            className="
                                grid
                                grid-cols-2
                                gap-4
                            "
                        >
                            <div
                                className="
                                    rounded-3xl
                                    border
                                    border-white/[0.08]
                                    bg-[#0E1318]/90
                                    p-5
                                "
                            >
                                <div
                                    className="
                                        flex
                                        h-10
                                        w-10
                                        items-center
                                        justify-center
                                        rounded-xl
                                        bg-[#E8FF3D]/10
                                        text-[#E8FF3D]
                                    "
                                >
                                    <Clock3 size={18} />
                                </div>

                                <p
                                    className="
                                        mt-4
                                        text-[10px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-500
                                    "
                                >
                                    Completed
                                </p>

                                <p
                                    className="
                                        mt-1
                                        text-2xl
                                        font-black
                                    "
                                >
                                    {
                                        completedRides.length
                                    }
                                </p>
                            </div>

                            <div
                                className="
                                    rounded-3xl
                                    border
                                    border-white/[0.08]
                                    bg-[#0E1318]/90
                                    p-5
                                "
                            >
                                <div
                                    className="
                                        flex
                                        h-10
                                        w-10
                                        items-center
                                        justify-center
                                        rounded-xl
                                        bg-[#E8FF3D]/10
                                        text-[#E8FF3D]
                                    "
                                >
                                    <Users size={18} />
                                </div>

                                <p
                                    className="
                                        mt-4
                                        text-[10px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        text-slate-500
                                    "
                                >
                                    Seats Open
                                </p>

                                <p
                                    className="
                                        mt-1
                                        text-2xl
                                        font-black
                                    "
                                >
                                    {totalSeats}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
                {rideRequests.length > 0 && (

                    <div className="space-y-4">

                        <h2 className="text-xl font-black">
                            Incoming Ride Requests
                        </h2>

                        {rideRequests.map((request) => (

                            <div
                                key={request.id}
                                className="rounded-3xl border border-[#E8FF3D]/20 bg-[#0E1318] p-5"
                            >

                                <div className="flex justify-between">

                                    <div>

                                        <p className="text-xs text-slate-500">
                                            Distance
                                        </p>

                                        <p className="font-bold">
                                            {request.distanceKm?.toFixed(2)}
                                            {" "}km
                                        </p>

                                    </div>

                                    <div>

                                        <p className="text-xs text-slate-500">
                                            Fare
                                        </p>

                                        <p className="text-2xl font-black text-[#E8FF3D]">
                                            ₹{request.estimatedFare}
                                        </p>

                                    </div>

                                </div>

                                <button
                                    onClick={async () => {

                                        try {

                                            const storedUser =
                                                localStorage.getItem("user");

                                            const currentUser = storedUser
                                                ? JSON.parse(storedUser)
                                                : null;

                                            const currentDriverId =
                                                currentUser?.authUserId ||
                                                currentUser?.id;

                                            if (!currentDriverId) {
                                                toast.error(
                                                    "Unable to identify driver."
                                                );
                                                return;
                                            }

                                            await acceptRideRequest(
                                                request.id,
                                                currentDriverId
                                            );

                                            toast.success(
                                                "Ride accepted!"
                                            );

                                            setRideRequests(
                                                prev =>
                                                    prev.filter(
                                                        r =>
                                                            r.id !==
                                                            request.id
                                                    )
                                            );

                                        } catch (error) {

                                            console.error(
                                                "Failed to accept ride:",
                                                error
                                            );

                                            toast.error(
                                                error.response?.data?.message ||
                                                "Ride already accepted"
                                            );

                                        }

                                    }}
                                    className="mt-4 w-full rounded-xl bg-[#E8FF3D] py-3 font-black text-black"
                                >
                                    Accept Ride
                                </button>

                            </div>

                        ))}

                    </div>

                )}
            </main>
        </div>
    );
};

export default DriverDashboard;