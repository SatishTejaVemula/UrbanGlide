import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    Mail,
    Phone,
    ShieldCheck,
    UserRound,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const ViewPassengerProfile = () => {
    const navigate = useNavigate();
    const { passengerId } = useParams();

    const [passenger, setPassenger] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadPassengerProfile = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            if (!passengerId) {
                toast.error("Passenger information unavailable.");
                navigate(-1);
                return;
            }

            try {
                setLoading(true);

                const response = await axios.get(
                    `${API_URL}/api/users/profile/${passengerId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setPassenger(response.data);
            } catch (error) {
                console.error(
                    "Failed to load passenger profile:",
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
                        "Failed to load passenger profile."
                );

                navigate(-1);
            } finally {
                setLoading(false);
            }
        };

        loadPassengerProfile();
    }, [passengerId, navigate]);

    const getProfileImage = () => {
        if (!passenger?.profileImage) {
            return null;
        }

        const image = passenger.profileImage;

        if (
            image.startsWith("http://") ||
            image.startsWith("https://")
        ) {
            return image;
        }

        if (image.startsWith("/api/users/profile-images/")) {
            return `${API_URL}${image}`;
        }

        if (image.startsWith("/profile-images/")) {
            return `${API_URL}${image}`;
        }

        return `${API_URL}/api/users/profile-images/${image}`;
    };

    if (loading) {
        return (
            <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E8FF3D]" />

                    <p className="text-sm font-semibold text-slate-400">
                        Loading passenger profile...
                    </p>
                </div>
            </div>
        );
    }

    if (!passenger) {
        return null;
    }

    const profileImage = getProfileImage();

    return (
        <div className="min-h-[calc(100vh-5rem)] bg-[#080B0E] px-4 py-6 text-white sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl">
                {/* Back */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/[0.06] hover:text-[#E8FF3D]"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>

                {/* Header */}
                <div className="mb-6">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8FF3D]">
                        Passenger Profile
                    </p>

                    <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                        Passenger Details
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        View the passenger information associated
                        with this booking.
                    </p>
                </div>

                {/* Profile Card */}
                <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 shadow-2xl shadow-black/20">
                    {/* Top section */}
                    <div className="border-b border-white/[0.08] px-6 py-8 sm:px-8">
                        <div className="flex flex-col items-center gap-5 sm:flex-row">
                            {/* Avatar */}
                            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E8FF3D]/30 bg-[#E8FF3D]/[0.08] shadow-[0_0_30px_rgba(232,255,61,0.08)]">
                                {profileImage ? (
                                    <img
                                        src={profileImage}
                                        alt={
                                            passenger.name ||
                                            "Passenger"
                                        }
                                        className="h-full w-full object-cover"
                                        onError={(event) => {
                                            event.currentTarget.style.display =
                                                "none";
                                        }}
                                    />
                                ) : (
                                    <UserRound
                                        size={48}
                                        className="text-[#E8FF3D]"
                                    />
                                )}
                            </div>

                            <div className="text-center sm:text-left">
                                <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                    <h2 className="text-2xl font-black">
                                        {passenger.name ||
                                            "Passenger"}
                                    </h2>

                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D]">
                                        <ShieldCheck size={12} />
                                        Passenger
                                    </span>
                                </div>

                                <p className="text-sm text-slate-500">
                                    RideShare Passenger
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Information */}
                    <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
                        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06]">
                                <Mail
                                    size={18}
                                    className="text-[#E8FF3D]"
                                />
                            </div>

                            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                                Email
                            </p>

                            <p className="break-all text-sm font-semibold text-slate-200">
                                {passenger.email ||
                                    "Not provided"}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06]">
                                <Phone
                                    size={18}
                                    className="text-[#E8FF3D]"
                                />
                            </div>

                            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                                Phone
                            </p>

                            <p className="text-sm font-semibold text-slate-200">
                                {passenger.phone ||
                                    "Not provided"}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:col-span-2">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06]">
                                <UserRound
                                    size={18}
                                    className="text-[#E8FF3D]"
                                />
                            </div>

                            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                                Name
                            </p>

                            <p className="text-sm font-semibold text-slate-200">
                                {passenger.name ||
                                    "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewPassengerProfile;