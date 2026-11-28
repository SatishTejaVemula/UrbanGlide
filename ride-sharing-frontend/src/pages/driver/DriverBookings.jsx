import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import {
    BarChart3,
    Check,
    CircleDollarSign,
    Clock3,
    Mail,
    MapPin,
    Phone,
    Search,
    UserRound,
    Users,
    X,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const DriverBookings = () => {
    const navigate = useNavigate();
    const { user } = useOutletContext();

    const [bookings, setBookings] = useState([]);
    const [rides, setRides] = useState({});
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const driverId = user?.authUserId;

    // =========================================================
    // LOAD DRIVER BOOKINGS
    // =========================================================

    const loadBookings = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.get(
                `${API_URL}/api/bookings/driver`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const bookingData = Array.isArray(response.data)
                ? response.data
                : [];

            setBookings(bookingData);

            // =====================================================
            // FETCH RIDE DETAILS FOR EACH UNIQUE RIDE
            // =====================================================

            const uniqueRideIds = [
                ...new Set(
                    bookingData
                        .map((booking) => booking?.rideId)
                        .filter(Boolean)
                ),
            ];

            const rideResults = await Promise.all(
                uniqueRideIds.map(async (rideId) => {
                    try {
                        const rideResponse = await axios.get(
                            `${API_URL}/api/rides/${rideId}`,
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );

                        return {
                            rideId,
                            ride: rideResponse.data,
                        };
                    } catch (error) {
                        console.error(
                            `Failed to load ride ${rideId}:`,
                            error
                        );

                        return {
                            rideId,
                            ride: null,
                        };
                    }
                })
            );

            const rideMap = {};

            rideResults.forEach(({ rideId, ride }) => {
                if (ride) {
                    rideMap[rideId] = ride;
                }
            });

            setRides(rideMap);
        } catch (error) {
            console.error(
                "Failed to load driver bookings:",
                error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                localStorage.removeItem("role");

                toast.error(
                    "Session expired. Please login again."
                );

                navigate("/login");
                return;
            }

            toast.error(
                error.response?.data?.message ||
                    "Failed to load bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {
        if (driverId) {
            loadBookings();
        }
    }, [driverId]);

    // =========================================================
    // OPEN PASSENGER PROFILE
    // =========================================================
    // IMPORTANT:
    // Keep this function ONLY ONCE in this file.
    // =========================================================

    const openPassengerProfile = (passengerId) => {
        if (!passengerId) {
            toast.error(
                "Passenger information unavailable."
            );
            return;
        }

        navigate(
            `/driver/passenger/${passengerId}`
        );
    };

    // =========================================================
    // ACCEPT BOOKING
    // =========================================================

    const handleAccept = async (bookingId) => {
        const token = localStorage.getItem("token");

        if (!bookingId || !token) {
            return;
        }

        try {
            setActionLoading(
                `accept-${bookingId}`
            );

            await axios.put(
                `${API_URL}/api/bookings/${bookingId}/accept`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            toast.success(
                "Booking accepted successfully."
            );

            await loadBookings();
        } catch (error) {
            console.error(
                "Failed to accept booking:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                    "Failed to accept booking."
            );
        } finally {
            setActionLoading(null);
        }
    };

    // =========================================================
    // REJECT BOOKING
    // =========================================================

    const handleReject = async (bookingId) => {
        const token = localStorage.getItem("token");

        if (!bookingId || !token) {
            return;
        }

        try {
            setActionLoading(
                `reject-${bookingId}`
            );

            await axios.put(
                `${API_URL}/api/bookings/${bookingId}/reject`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            toast.success(
                "Booking rejected."
            );

            await loadBookings();
        } catch (error) {
            console.error(
                "Failed to reject booking:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                    "Failed to reject booking."
            );
        } finally {
            setActionLoading(null);
        }
    };

    // =========================================================
    // GET BOOKING STATUS
    // =========================================================

    const getStatus = (booking) => {
        return (
            booking?.status ||
            booking?.bookingStatus ||
            "PENDING"
        ).toUpperCase();
    };

    // =========================================================
    // GET PASSENGER NAME
    // =========================================================

    const getPassengerName = (booking) => {
        return (
            booking?.passengerName ||
            booking?.passenger?.name ||
            booking?.userName ||
            "Passenger"
        );
    };

    // =========================================================
    // GET PASSENGER EMAIL
    // =========================================================

    const getPassengerEmail = (booking) => {
        return (
            booking?.passengerEmail ||
            booking?.passenger?.email ||
            booking?.email ||
            "Email unavailable"
        );
    };

    // =========================================================
    // GET PASSENGER PHONE
    // =========================================================

    const getPassengerPhone = (booking) => {
        return (
            booking?.passengerPhone ||
            booking?.passenger?.phone ||
            "Phone unavailable"
        );
    };

    // =========================================================
    // GET RIDE
    // =========================================================

    const getRide = (booking) => {
        return rides[booking?.rideId];
    };

    // =========================================================
    // FILTER BOOKINGS
    // =========================================================

    const filteredBookings = useMemo(() => {
        return bookings.filter((booking) => {
            const status = getStatus(booking);

            const passengerName =
                getPassengerName(
                    booking
                ).toLowerCase();

            const passengerEmail =
                getPassengerEmail(
                    booking
                ).toLowerCase();

            const ride = getRide(booking);

            const source = String(
                ride?.source ||
                    ride?.pickupLocation ||
                    ride?.from ||
                    ""
            ).toLowerCase();

            const destination = String(
                ride?.destination ||
                    ride?.dropLocation ||
                    ride?.to ||
                    ""
            ).toLowerCase();

            const search = searchTerm
                .trim()
                .toLowerCase();

            const matchesStatus =
                statusFilter === "ALL" ||
                status === statusFilter;

            const matchesSearch =
                !search ||
                passengerName.includes(search) ||
                passengerEmail.includes(search) ||
                source.includes(search) ||
                destination.includes(search);

            return (
                matchesStatus &&
                matchesSearch
            );
        });
    }, [
        bookings,
        rides,
        searchTerm,
        statusFilter,
    ]);

    // =========================================================
    // STATISTICS
    // =========================================================

    const stats = useMemo(() => {
        let pending = 0;
        let confirmed = 0;
        let rejected = 0;
        let cancelled = 0;
        let revenue = 0;
        let seats = 0;

        bookings.forEach((booking) => {
            const status = getStatus(booking);

            if (status === "PENDING") {
                pending++;
            }

            if (
                status === "CONFIRMED" ||
                status === "ACCEPTED"
            ) {
                confirmed++;
            }

            if (status === "REJECTED") {
                rejected++;
            }

            if (status === "CANCELLED") {
                cancelled++;
            }

            if (
                status === "CONFIRMED" ||
                status === "ACCEPTED"
            ) {
                const amount = Number(
                    booking?.amount ||
                        booking?.price ||
                        booking?.fare ||
                        0
                );

                revenue += amount;

                const bookingSeats = Number(
                    booking?.seats ||
                        booking?.seatCount ||
                        1
                );

                seats += bookingSeats;
            }
        });

        return {
            total: bookings.length,
            pending,
            confirmed,
            rejected,
            cancelled,
            revenue,
            seats,
        };
    }, [bookings]);

    // =========================================================
    // FORMAT DATE
    // =========================================================

    const formatDate = (value) => {
        if (!value) {
            return "Date unavailable";
        }

        try {
            return new Date(value).toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                }
            );
        } catch {
            return String(value);
        }
    };

    // =========================================================
    // FORMAT TIME
    // =========================================================

    const formatTime = (value) => {
        if (!value) {
            return "";
        }

        try {
            return new Date(value).toLocaleTimeString(
                "en-IN",
                {
                    hour: "2-digit",
                    minute: "2-digit",
                }
            );
        } catch {
            return "";
        }
    };

    // =========================================================
    // STATUS STYLES
    // =========================================================

    const getStatusStyles = (status) => {
        switch (status) {
            case "CONFIRMED":
            case "ACCEPTED":
                return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

            case "REJECTED":
                return "border-rose-400/20 bg-rose-400/10 text-rose-300";

            case "CANCELLED":
                return "border-orange-400/20 bg-orange-400/10 text-orange-300";

            default:
                return "border-yellow-400/20 bg-yellow-400/10 text-yellow-300";
        }
    };

    // =========================================================
    // UI
    // =========================================================

    return (
        <div className="min-h-full bg-[#080B0E] px-4 py-6 text-white sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="mb-8">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

                        <div>
                            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.25em] text-[#E8FF3D]">
                                Booking Management
                            </p>

                            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                                Passenger{" "}
                                <span className="text-[#E8FF3D]">
                                    Bookings
                                </span>
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                                Manage passengers who have requested
                                seats on your rides.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3">
                            <Users
                                size={17}
                                className="text-[#E8FF3D]"
                            />

                            <span className="text-xs font-bold text-slate-300">
                                {stats.total} Total Bookings
                            </span>
                        </div>
                    </div>
                </div>

                {/* =================================================
                    STATS
                ================================================= */}

                <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-5">

                    <StatCard
                        icon={BarChart3}
                        label="Total"
                        value={stats.total}
                    />

                    <StatCard
                        icon={Clock3}
                        label="Pending"
                        value={stats.pending}
                    />

                    <StatCard
                        icon={Check}
                        label="Confirmed"
                        value={stats.confirmed}
                    />

                    <StatCard
                        icon={Users}
                        label="Seats"
                        value={stats.seats}
                    />

                    <StatCard
                        icon={CircleDollarSign}
                        label="Revenue"
                        value={`₹${stats.revenue.toLocaleString(
                            "en-IN"
                        )}`}
                    />

                </div>

                {/* =================================================
                    FILTER BAR
                ================================================= */}

                <div className="mb-6 rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-4 shadow-2xl shadow-black/20">

                    <div className="flex flex-col gap-3 lg:flex-row">

                        <div className="relative flex-1">

                            <Search
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(
                                        event.target.value
                                    )
                                }
                                placeholder="Search passenger or route..."
                                className="h-12 w-full rounded-2xl border border-white/[0.08] bg-black/20 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#E8FF3D]/40 focus:ring-2 focus:ring-[#E8FF3D]/10"
                            />

                        </div>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value
                                )
                            }
                            className="h-12 rounded-2xl border border-white/[0.08] bg-[#080B0E] px-4 text-sm font-bold text-slate-300 outline-none focus:border-[#E8FF3D]/40"
                        >
                            <option value="ALL">
                                All Status
                            </option>

                            <option value="PENDING">
                                Pending
                            </option>

                            <option value="CONFIRMED">
                                Confirmed
                            </option>

                            <option value="ACCEPTED">
                                Accepted
                            </option>

                            <option value="REJECTED">
                                Rejected
                            </option>

                            <option value="CANCELLED">
                                Cancelled
                            </option>
                        </select>

                    </div>
                </div>

                {/* =================================================
                    BOOKINGS
                ================================================= */}

                {loading ? (
                    <div className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-12 text-center">

                        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E8FF3D]" />

                        <p className="text-sm font-bold text-slate-400">
                            Loading bookings...
                        </p>

                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#0E1318]/60 p-12 text-center">

                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
                            <Users
                                size={25}
                                className="text-slate-500"
                            />
                        </div>

                        <h3 className="text-lg font-black text-white">
                            No bookings found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Try changing your search or
                            status filter.
                        </p>

                    </div>
                ) : (
                    <div className="space-y-4">

                        {filteredBookings.map(
                            (booking) => {

                                const status =
                                    getStatus(
                                        booking
                                    );

                                const ride =
                                    getRide(
                                        booking
                                    );

                                // =================================================
                                // PASSENGER ID
                                // =================================================

                                const passengerId =
                                    booking?.passengerId ||
                                    booking?.passenger?.authUserId ||
                                    booking?.passenger?.id;

                                const passengerName =
                                    getPassengerName(
                                        booking
                                    );

                                const passengerEmail =
                                    getPassengerEmail(
                                        booking
                                    );

                                const passengerPhone =
                                    getPassengerPhone(
                                        booking
                                    );

                                const source =
                                    ride?.source ||
                                    ride?.pickupLocation ||
                                    ride?.from ||
                                    "Pickup unavailable";

                                const destination =
                                    ride?.destination ||
                                    ride?.dropLocation ||
                                    ride?.to ||
                                    "Destination unavailable";

                                const rideDate =
                                    ride?.departureTime ||
                                    ride?.startTime ||
                                    ride?.date;

                                const bookingId =
                                    booking.id ||
                                    booking.bookingId;

                                return (
                                    <div
                                        key={bookingId}
                                        className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 shadow-xl shadow-black/10 transition hover:border-white/[0.12]"
                                    >

                                        <div className="p-5 sm:p-6">

                                            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

                                                {/* =================================================
                                                    PASSENGER
                                                ================================================= */}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openPassengerProfile(
                                                            passengerId
                                                        )
                                                    }
                                                    className="group flex min-w-0 items-center gap-4 text-left"
                                                >

                                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06]">
                                                        <UserRound
                                                            size={23}
                                                            className="text-[#E8FF3D]"
                                                        />
                                                    </div>

                                                    <div className="min-w-0">

                                                        <div className="flex flex-wrap items-center gap-2">

                                                            <h3 className="truncate text-base font-black text-white transition group-hover:text-[#E8FF3D]">
                                                                {
                                                                    passengerName
                                                                }
                                                            </h3>

                                                            <span
                                                                className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${getStatusStyles(
                                                                    status
                                                                )}`}
                                                            >
                                                                {
                                                                    status
                                                                }
                                                            </span>

                                                        </div>

                                                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">

                                                            <span className="flex items-center gap-1.5">
                                                                <Mail
                                                                    size={13}
                                                                />

                                                                {
                                                                    passengerEmail
                                                                }
                                                            </span>

                                                            <span className="flex items-center gap-1.5">
                                                                <Phone
                                                                    size={13}
                                                                />

                                                                {
                                                                    passengerPhone
                                                                }
                                                            </span>

                                                        </div>

                                                        <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D]/70">
                                                            View passenger profile →
                                                        </p>

                                                    </div>

                                                </button>

                                                {/* =================================================
                                                    ROUTE
                                                ================================================= */}

                                                <div className="min-w-0 flex-1 xl:max-w-xl">

                                                    <div className="flex items-center gap-3">

                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10">
                                                            <MapPin
                                                                size={16}
                                                                className="text-emerald-400"
                                                            />
                                                        </div>

                                                        <div className="min-w-0">

                                                            <p className="truncate text-sm font-black text-white">
                                                                {
                                                                    source
                                                                }
                                                            </p>

                                                            <div className="my-1 h-px w-16 bg-white/[0.08]" />

                                                            <p className="truncate text-sm font-black text-white">
                                                                {
                                                                    destination
                                                                }
                                                            </p>

                                                        </div>

                                                    </div>

                                                    {rideDate && (
                                                        <p className="mt-3 text-xs text-slate-500">

                                                            {
                                                                formatDate(
                                                                    rideDate
                                                                )
                                                            }

                                                            {formatTime(
                                                                rideDate
                                                            ) &&
                                                                ` • ${formatTime(
                                                                    rideDate
                                                                )}`}

                                                        </p>
                                                    )}

                                                </div>

                                                {/* =================================================
                                                    ACTIONS
                                                ================================================= */}

                                                <div className="flex shrink-0 items-center gap-2">

                                                    {status ===
                                                        "PENDING" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleAccept(
                                                                        bookingId
                                                                    )
                                                                }
                                                                disabled={
                                                                    actionLoading !==
                                                                    null
                                                                }
                                                                className="flex items-center gap-2 rounded-2xl bg-[#E8FF3D] px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-[#d8ef2e] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >

                                                                <Check
                                                                    size={16}
                                                                />

                                                                {actionLoading ===
                                                                `accept-${bookingId}`
                                                                    ? "Accepting..."
                                                                    : "Accept"}

                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleReject(
                                                                        bookingId
                                                                    )
                                                                }
                                                                disabled={
                                                                    actionLoading !==
                                                                    null
                                                                }
                                                                className="flex items-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs font-black text-rose-300 transition hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >

                                                                <X
                                                                    size={16}
                                                                />

                                                                {actionLoading ===
                                                                `reject-${bookingId}`
                                                                    ? "Rejecting..."
                                                                    : "Reject"}

                                                            </button>
                                                        </>
                                                    )}

                                                </div>

                                            </div>

                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>
                )}

            </div>
        </div>
    );
};

// =========================================================
// STAT CARD
// =========================================================

const StatCard = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0E1318]/90 p-4">

            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8FF3D]/[0.08]">

                <Icon
                    size={17}
                    className="text-[#E8FF3D]"
                />

            </div>

            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {label}
            </p>

            <p className="mt-1 text-xl font-black text-white">
                {value}
            </p>

        </div>
    );
};

export default DriverBookings;