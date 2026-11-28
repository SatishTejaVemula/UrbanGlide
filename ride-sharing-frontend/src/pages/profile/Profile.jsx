import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import {
    ArrowLeft,
    CarFront,
    Mail,
    Pencil,
    Phone,
    Save,
    ShieldCheck,
    UserRound,
    X,
    Upload,
    Star,
    Loader2,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const Profile = () => {
    const navigate = useNavigate();
    const { userId } = useParams();

    // =========================================================
    // STATE
    // =========================================================

    const [user, setUser] = useState(null);

    const [editing, setEditing] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        profileImage: null,
    });

    const [previewImage, setPreviewImage] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // =========================================================
    // VIEW MODE
    // =========================================================

    const isViewingOtherUser = Boolean(userId);

    // =========================================================
    // GET CURRENT LOGGED-IN USER
    // =========================================================

    const getStoredUser = () => {
        try {
            const storedUser = localStorage.getItem("user");

            if (!storedUser) {
                return null;
            }

            return JSON.parse(storedUser);
        } catch (error) {
            console.error(
                "Failed to parse stored user:",
                error
            );

            return null;
        }
    };

    // =========================================================
    // GET TOKEN
    // =========================================================

    const getToken = () => {
        return localStorage.getItem("token");
    };

    // =========================================================
    // LOGOUT
    // =========================================================

    const forceLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        toast.error(
            "Session expired. Please login again."
        );

        navigate("/login", {
            replace: true,
        });
    };

    // =========================================================
    // PROFILE IMAGE URL
    // =========================================================

    const getProfileImageUrl = (profileImage) => {
        if (!profileImage) {
            return "";
        }

        // Already complete URL
        if (
            profileImage.startsWith("http://") ||
            profileImage.startsWith("https://") ||
            profileImage.startsWith("blob:")
        ) {
            return profileImage;
        }

        // Backend returned:
        // /api/users/profile-images/example.jpg
        if (
            profileImage.startsWith(
                "/api/users/profile-images/"
            )
        ) {
            return `${API_URL}${profileImage}`;
        }

        // Backend returned:
        // /profile-images/example.jpg
        if (
            profileImage.startsWith(
                "/profile-images/"
            )
        ) {
            return `${API_URL}/api/users${profileImage}`;
        }

        // Backend returned filename only
        return `${API_URL}/api/users/profile-images/${encodeURIComponent(
            profileImage
        )}`;
    };

    // =========================================================
    // LOAD PROFILE
    // =========================================================

    useEffect(() => {
        loadProfile();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId]);

    const loadProfile = async () => {
        const token = getToken();

        if (!token) {
            forceLogout();
            return;
        }

        try {
            setLoading(true);

            let response;

            // =====================================================
            // OWN PROFILE
            // =====================================================

            if (!isViewingOtherUser) {

                response = await axios.get(
                    `${API_URL}/api/users/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
            }

            // =====================================================
            // OTHER USER / DRIVER PROFILE
            // =====================================================
            //
            // IMPORTANT:
            //
            // Instead of:
            //
            // /api/users/profile/{userId}
            //
            // we use the driver-profile endpoint which your
            // RideDetails page is already using successfully.
            //
            // =====================================================

            else {

                response = await axios.get(
                    `${API_URL}/api/rides/driver-profile/${userId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
            }

            const profile = response.data;

            setUser(profile);

            // =====================================================
            // OWN PROFILE FORM
            // =====================================================

            if (!isViewingOtherUser) {
                setFormData({
                    name: profile.name || "",
                    phone: profile.phone || "",
                    profileImage: null,
                });
            }

            // =====================================================
            // PROFILE IMAGE
            // =====================================================

            if (profile.profileImage) {
                const imageUrl =
                    getProfileImageUrl(
                        profile.profileImage
                    );

                setPreviewImage(imageUrl);
            } else {
                setPreviewImage("");
            }

            // =====================================================
            // SYNC LOCAL STORAGE
            //
            // ONLY for current logged-in user.
            //
            // Never replace localStorage user with driver data.
            // =====================================================

            if (!isViewingOtherUser) {
                const storedUser =
                    localStorage.getItem("user");

                if (storedUser) {
                    try {
                        const oldUser =
                            JSON.parse(storedUser);

                        localStorage.setItem(
                            "user",
                            JSON.stringify({
                                ...oldUser,
                                ...profile,
                            })
                        );
                    } catch (error) {
                        console.error(
                            "Failed to sync local user:",
                            error
                        );
                    }
                }
            }
        } catch (error) {
            console.error(
                "Failed to load profile:",
                error
            );

            const status =
                error.response?.status;

            // =====================================================
            // UNAUTHORIZED
            // =====================================================

            if (status === 401) {
                forceLogout();
                return;
            }

            // =====================================================
            // NOT FOUND
            // =====================================================

            if (status === 404) {
                toast.error(
                    isViewingOtherUser
                        ? "Driver profile not found."
                        : "Profile not found."
                );

                navigate(-1);
                return;
            }

            // =====================================================
            // FORBIDDEN
            // =====================================================

            if (status === 403) {
                toast.error(
                    "You are not authorized to view this profile."
                );

                navigate(-1);
                return;
            }

            // =====================================================
            // OTHER ERROR
            // =====================================================

            toast.error(
                error.response?.data?.message ||
                    "Failed to load profile."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // INPUT CHANGE
    // =========================================================

    const handleChange = (event) => {
        const {
            name,
            value,
        } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =========================================================
    // IMAGE CHANGE
    // =========================================================

    const handleImageChange = (event) => {
        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif",
        ];

        if (
            !allowedTypes.includes(
                file.type
            )
        ) {
            toast.error(
                "Only JPG, PNG, WEBP or GIF images are allowed."
            );

            event.target.value = "";

            return;
        }

        const maxSize =
            5 * 1024 * 1024;

        if (file.size > maxSize) {
            toast.error(
                "Image size must be less than 5 MB."
            );

            event.target.value = "";

            return;
        }

        setFormData((previous) => ({
            ...previous,
            profileImage: file,
        }));

        const imageUrl =
            URL.createObjectURL(file);

        setPreviewImage(imageUrl);
    };

    // =========================================================
    // EDIT PROFILE
    // =========================================================

    const handleEdit = () => {
        if (!user) {
            return;
        }

        if (isViewingOtherUser) {
            toast.error(
                "You cannot edit another user's profile."
            );

            return;
        }

        setFormData({
            name: user.name || "",
            phone: user.phone || "",
            profileImage: null,
        });

        if (user.profileImage) {
            setPreviewImage(
                getProfileImageUrl(
                    user.profileImage
                )
            );
        } else {
            setPreviewImage("");
        }

        setEditing(true);
    };

    // =========================================================
    // CANCEL EDIT
    // =========================================================

    const handleCancel = () => {
        if (!user) {
            return;
        }

        setFormData({
            name: user.name || "",
            phone: user.phone || "",
            profileImage: null,
        });

        if (user.profileImage) {
            setPreviewImage(
                getProfileImageUrl(
                    user.profileImage
                )
            );
        } else {
            setPreviewImage("");
        }

        setEditing(false);
    };

    // =========================================================
    // SAVE PROFILE
    // =========================================================

    const handleSave = async (event) => {
        event.preventDefault();

        if (isViewingOtherUser) {
            toast.error(
                "You cannot edit another user's profile."
            );

            return;
        }

        const token = getToken();

        if (!token) {
            forceLogout();
            return;
        }

        try {
            setSaving(true);

            const data = new FormData();

            data.append(
                "name",
                formData.name.trim()
            );

            data.append(
                "phone",
                formData.phone.trim()
            );

            if (formData.profileImage) {
                data.append(
                    "profileImage",
                    formData.profileImage
                );
            }

            const response =
                await axios.put(
                    `${API_URL}/api/users/profile`,
                    data,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

            const updatedProfile =
                response.data;


            setUser(updatedProfile);


            if (
                updatedProfile.profileImage
            ) {
                setPreviewImage(
                    getProfileImageUrl(
                        updatedProfile.profileImage
                    )
                );
            }

            // =================================================
            // UPDATE LOCAL STORAGE
            // =================================================

            const storedUser =
                localStorage.getItem("user");

            if (storedUser) {
                try {
                    const oldUser =
                        JSON.parse(
                            storedUser
                        );

                    const updatedLocalUser = {
                        ...oldUser,
                        ...updatedProfile,
                    };

                    localStorage.setItem(
                        "user",
                        JSON.stringify(
                            updatedLocalUser
                        )
                    );
                } catch (error) {
                    console.error(
                        "Failed to update local user:",
                        error
                    );
                }
            }

            // =================================================
            // RESET FORM
            // =================================================

            setFormData({
                name:
                    updatedProfile.name ||
                    "",
                phone:
                    updatedProfile.phone ||
                    "",
                profileImage: null,
            });

            setEditing(false);

            toast.success(
                "Profile updated successfully."
            );
        } catch (error) {
            console.error(
                "Failed to update profile:",
                error
            );

            if (
                error.response?.status ===
                401
            ) {
                forceLogout();
                return;
            }

            toast.error(
                error.response?.data?.message ||
                    "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] px-4 text-white">
                <div className="flex flex-col items-center gap-4">
                    <Loader2
                        size={28}
                        className="animate-spin text-[#E8FF3D]"
                    />

                    <p className="text-sm text-slate-400">
                        Loading profile...
                    </p>
                </div>
            </div>
        );
    }

    // =========================================================
    // NO PROFILE
    // =========================================================

    if (!user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] px-4 text-white">
                <div className="text-center">
                    <p className="text-lg font-bold">
                        Profile unavailable
                    </p>

                    <button
                        onClick={() =>
                            navigate(-1)
                        }
                        className="mt-4 rounded-xl bg-[#E8FF3D] px-5 py-3 text-sm font-bold text-black"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    // =========================================================
    // DISPLAY VALUES
    // =========================================================

    const displayName =
        user.name ||
        user.driverName ||
        "User";

    const email =
        user.email ||
        user.driverEmail ||
        "Not available";

    const phone =
        user.phone ||
        user.driverPhone ||
        "Not available";

    const initial =
        displayName
            .charAt(0)
            .toUpperCase();

    const role =
        user.role ||
        user.authRole ||
        (isViewingOtherUser
            ? "DRIVER"
            : "USER");

    const rating =
        user.rating !== undefined &&
        user.rating !== null
            ? Number(user.rating).toFixed(1)
            : null;

    const profileId =
        user.id ||
        user.userId ||
        user.authUserId ||
        user.driverId ||
        userId ||
        "Not available";

    // =========================================================
    // UI
    // =========================================================

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white">

            {/* =====================================================
                BACKGROUND
            ====================================================== */}

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#E8FF3D]/[0.04] blur-[130px]" />

                <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-[#b9ff66]/[0.025] blur-[130px]" />

                <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-500/[0.02] blur-[130px]" />
            </div>

            {/* =====================================================
                STICKY HEADER
            ====================================================== */}

            <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080B0E]/85 backdrop-blur-2xl">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">

                    {/* BACK */}

                    <button
                        type="button"
                        onClick={() =>
                            navigate(-1)
                        }
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
                    >
                        <ArrowLeft
                            size={18}
                        />

                        <span className="hidden sm:inline">
                            Back
                        </span>
                    </button>

                    {/* LOGO */}

                    <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8FF3D] text-slate-950 shadow-[0_0_20px_rgba(232,255,61,0.2)]">
                            <CarFront
                                size={18}
                            />
                        </div>

                        <span className="text-lg font-black tracking-tight">
                            RideShare
                            <span className="text-[#E8FF3D]">
                                .
                            </span>
                        </span>
                    </div>

                    <div className="w-16 sm:w-20" />
                </div>
            </header>

            {/* =====================================================
                MAIN
            ====================================================== */}

            <main className="relative z-10 mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">

                {/* =================================================
                    HEADING
                ================================================== */}

                <section className="mb-7 sm:mb-8">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/25 bg-[#E8FF3D]/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D] sm:text-xs">
                        <ShieldCheck
                            size={13}
                        />

                        {isViewingOtherUser
                            ? "Driver Verification"
                            : "My Account"}
                    </div>

                    <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                        {isViewingOtherUser
                            ? "Driver Profile"
                            : "My Profile"}
                    </h1>

                    <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-400 sm:text-sm">
                        {isViewingOtherUser
                            ? "Review the driver's available information before booking your ride."
                            : "Manage your RideShare account information and profile details."}
                    </p>
                </section>

                {/* =================================================
                    PROFILE CARD
                ================================================== */}

                <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 shadow-2xl shadow-black/30 backdrop-blur-2xl">

                    {/* =================================================
                        PROFILE HERO
                    ================================================== */}

                    <div className="relative border-b border-white/[0.07] p-5 sm:p-8">

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#E8FF3D]/[0.035] via-transparent to-emerald-500/[0.025]" />

                        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                            {/* USER */}

                            <div className="flex min-w-0 items-center gap-4 sm:gap-5">

                                {/* AVATAR */}

                                <div className="relative shrink-0">

                                    {previewImage ? (
                                        <img
                                            src={
                                                previewImage
                                            }
                                            alt={
                                                displayName
                                            }
                                            className="h-20 w-20 rounded-3xl object-cover ring-2 ring-[#E8FF3D]/20 sm:h-24 sm:w-24"
                                            onError={(
                                                event
                                            ) => {
                                                event.currentTarget.style.display =
                                                    "none";
                                            }}
                                        />
                                    ) : (
                                        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E8FF3D]/10 text-3xl font-black text-[#E8FF3D] ring-2 ring-[#E8FF3D]/20 sm:h-24 sm:w-24">
                                            {
                                                initial
                                            }
                                        </div>
                                    )}

                                    {/* UPLOAD */}

                                    {!isViewingOtherUser &&
                                        editing && (
                                            <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#E8FF3D] text-slate-950 shadow-lg transition hover:scale-105">
                                                <Upload
                                                    size={
                                                        16
                                                    }
                                                />

                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={
                                                        handleImageChange
                                                    }
                                                    className="hidden"
                                                />
                                            </label>
                                        )}
                                </div>

                                {/* NAME */}

                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">

                                        <h2 className="truncate text-xl font-black sm:text-2xl">
                                            {
                                                displayName
                                            }
                                        </h2>

                                        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                                            {role}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                                        {isViewingOtherUser
                                            ? "Registered RideShare driver"
                                            : "RideShare member"}
                                    </p>
                                </div>
                            </div>

                            {/* RIGHT SIDE */}

                            <div className="flex items-center gap-3">

                                {/* DRIVER RATING */}

                                {rating && (
                                    <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-black/30 px-4 py-3">
                                        <Star
                                            size={
                                                16
                                            }
                                            className="fill-yellow-400 text-yellow-400"
                                        />

                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                                                Rating
                                            </p>

                                            <p className="text-sm font-black text-white">
                                                {
                                                    rating
                                                }
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* EDIT */}

                                {!isViewingOtherUser &&
                                    !editing && (
                                        <button
                                            type="button"
                                            onClick={
                                                handleEdit
                                            }
                                            className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white sm:px-5 sm:text-sm"
                                        >
                                            <Pencil
                                                size={
                                                    16
                                                }
                                            />

                                            <span>
                                                Edit
                                            </span>
                                        </button>
                                    )}
                            </div>
                        </div>
                    </div>

                    {/* =================================================
                        PROFILE CONTENT
                    ================================================== */}

                    <div className="p-5 sm:p-8">

                        {/* =================================================
                            EDIT FORM
                        ================================================== */}

                        {editing &&
                        !isViewingOtherUser ? (
                            <form
                                onSubmit={
                                    handleSave
                                }
                                className="space-y-5"
                            >

                                {/* NAME */}

                                <div>
                                    <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        value={
                                            formData.name
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                        className="w-full rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-3.5 text-sm font-semibold text-white outline-none transition placeholder:text-slate-700 focus:border-[#E8FF3D]/50 focus:ring-2 focus:ring-[#E8FF3D]/10"
                                        placeholder="Enter your name"
                                    />
                                </div>

                                {/* PHONE */}

                                <div>
                                    <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Phone Number
                                    </label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        value={
                                            formData.phone
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        className="w-full rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-3.5 text-sm font-semibold text-white outline-none transition placeholder:text-slate-700 focus:border-[#E8FF3D]/50 focus:ring-2 focus:ring-[#E8FF3D]/10"
                                        placeholder="Enter your phone number"
                                    />
                                </div>

                                {/* BUTTONS */}

                                <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={
                                            handleCancel
                                        }
                                        disabled={
                                            saving
                                        }
                                        className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] px-5 py-3 text-sm font-bold text-slate-400 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
                                    >
                                        <X
                                            size={
                                                16
                                            }
                                        />

                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={
                                            saving
                                        }
                                        className="flex items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-sm font-black text-slate-950 shadow-[0_0_20px_rgba(232,255,61,0.15)] transition hover:bg-[#d8ef2e] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <Loader2
                                                size={
                                                    16
                                                }
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Save
                                                size={
                                                    16
                                                }
                                            />
                                        )}

                                        {saving
                                            ? "Saving..."
                                            : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2">

                                {/* EMAIL */}

                                <InfoRow
                                    icon={
                                        Mail
                                    }
                                    label="Email Address"
                                    value={
                                        email
                                    }
                                />

                                {/* PHONE */}

                                <InfoRow
                                    icon={
                                        Phone
                                    }
                                    label="Phone Number"
                                    value={
                                        phone
                                    }
                                />

                                {/* ROLE */}

                                <InfoRow
                                    icon={
                                        ShieldCheck
                                    }
                                    label="Account Role"
                                    value={
                                        role
                                    }
                                />

                                {/* USER ID */}

                                <InfoRow
                                    icon={
                                        UserRound
                                    }
                                    label={
                                        isViewingOtherUser
                                            ? "Driver ID"
                                            : "User ID"
                                    }
                                    value={
                                        profileId
                                    }
                                />

                                {/* RATING */}

                                {rating && (
                                    <InfoRow
                                        icon={
                                            Star
                                        }
                                        label="Driver Rating"
                                        value={`${rating} / 5.0`}
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    {/* =================================================
                        VERIFICATION SECTION
                    ================================================== */}

                    <div className="border-t border-white/[0.07] bg-[#E8FF3D]/[0.025] p-5 sm:p-8">

                        <div className="flex gap-4">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                                <ShieldCheck
                                    size={
                                        21
                                    }
                                />
                            </div>

                            <div>
                                <h3 className="font-black text-white">
                                    {isViewingOtherUser
                                        ? "Verified RideShare Driver"
                                        : "RideShare Verified Member"}
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                                    {isViewingOtherUser
                                        ? "Review the driver's name, contact information and rating before confirming your ride."
                                        : "Keep your profile information up to date so other RideShare members can identify you."}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* =================================================
                    BACK TO RIDE
                ================================================== */}

                {isViewingOtherUser && (
                    <button
                        type="button"
                        onClick={() =>
                            navigate(-1)
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1318] px-5 py-3.5 text-sm font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/[0.05] hover:text-white"
                    >
                        <ArrowLeft
                            size={16}
                        />

                        Return to Ride Details
                    </button>
                )}
            </main>
        </div>
    );
};

// =========================================================
// INFO ROW
// =========================================================

const InfoRow = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-white/[0.07] bg-black/30 p-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/10 bg-[#E8FF3D]/[0.06] text-[#E8FF3D]">
                <Icon size={18} />
            </div>

            <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                    {label}
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-slate-300">
                    {value || "Not available"}
                </p>
            </div>
        </div>
    );
};

export default Profile;