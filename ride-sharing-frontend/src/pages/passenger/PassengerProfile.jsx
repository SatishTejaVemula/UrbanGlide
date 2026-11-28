import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import {
    Check,
    Mail,
    Pencil,
    Phone,
    Save,
    ShieldCheck,
    UserRound,
    X,
    Upload,
    Sparkles,
    ArrowLeft,
    Loader2,
} from "lucide-react";


const API_URL = "http://localhost:8080";

const PassengerProfile = () => {
    const navigate = useNavigate();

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
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // =========================================================
    // PROFILE IMAGE URL
    // =========================================================

    const getProfileImageUrl = (profileImage) => {
        if (!profileImage) {
            return "";
        }

        // Already a complete URL
        if (
            profileImage.startsWith("http://") ||
            profileImage.startsWith("https://") ||
            profileImage.startsWith("blob:")
        ) {
            return profileImage;
        }

        // Backend returned:
        // /api/users/profile-images/abc.jpg
        if (
            profileImage.startsWith(
                "/api/users/profile-images/"
            )
        ) {
            return `${API_URL}${profileImage}`;
        }

        // Backend returned:
        // /profile-images/abc.jpg
        if (profileImage.startsWith("/profile-images/")) {
            return `${API_URL}/api/users${profileImage}`;
        }

        // Backend returned only filename
        return `${API_URL}/api/users/profile-images/${encodeURIComponent(
            profileImage
        )}`;
    };

    // =========================================================
    // LOAD PROFILE
    // =========================================================

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.get(
                `${API_URL}/api/users/profile`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const profile = response.data;

            setUser(profile);

            setFormData({
                name: profile.name || "",
                phone: profile.phone || "",
                profileImage: null,
            });

            // =================================================
            // PROFILE IMAGE
            // =================================================

            if (profile.profileImage) {
                const imageUrl = getProfileImageUrl(
                    profile.profileImage
                );

                setPreviewImage(imageUrl);
            } else {
                setPreviewImage("");
            }

            // =================================================
            // SYNC LOCAL STORAGE
            // =================================================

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
        } catch (error) {
            console.error(
                "Failed to load profile:",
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
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =========================================================
    // IMAGE CHANGE
    // =========================================================

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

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

        if (!allowedTypes.includes(file.type)) {
            toast.error(
                "Only JPG, PNG, WEBP or GIF images are allowed."
            );

            event.target.value = "";
            return;
        }

        const maxSize = 5 * 1024 * 1024;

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

        const imageUrl = URL.createObjectURL(file);

        setPreviewImage(imageUrl);
    };

    // =========================================================
    // EDIT PROFILE
    // =========================================================

    const handleEdit = () => {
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

        if (!formData.name.trim()) {
            toast.error("Name is required.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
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


            const response = await axios.put(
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

            setFormData({
                name:
                    updatedProfile.name || "",
                phone:
                    updatedProfile.phone || "",
                profileImage: null,
            });

            // =================================================
            // UPDATE PREVIEW
            // =================================================

            if (updatedProfile.profileImage) {
                setPreviewImage(
                    getProfileImageUrl(
                        updatedProfile.profileImage
                    )
                );
            } else {
                setPreviewImage("");
            }

            // =================================================
            // UPDATE LOCAL STORAGE
            // =================================================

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
                            ...updatedProfile,
                        })
                    );
                } catch (error) {
                    console.error(
                        "Failed to update local user:",
                        error
                    );
                }
            }

            setEditing(false);

            toast.success(
                "Profile updated successfully."
            );
        } catch (error) {
            console.error(
                "Failed to update profile:",
                error
            );

            console.error(
                "Server response:",
                error.response?.data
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
                    "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // LOGOUT
    // =========================================================

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", {
            replace: true,
        });
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] text-white">
                <div className="flex items-center gap-3 text-sm text-slate-400">
                    <Loader2
                        size={20}
                        className="animate-spin text-[#E8FF3D]"
                    />

                    Loading profile...
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    // =========================================================
    // USER DATA
    // =========================================================

    const name = user.name || "Passenger";
    const email = user.email || "Not available";
    const phone = user.phone || "Not available";
    const role = user.role || "PASSENGER";

    const userId =
        user.authUserId ||
        user.id ||
        "Not available";

    const initial =
        name.charAt(0).toUpperCase();

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#080B0E] text-white selection:bg-[#E8FF3D] selection:text-black">

            {/* =====================================================
                AMBIENT BACKGROUND
            ====================================================== */}

            <div className="pointer-events-none fixed inset-0">
                <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.045] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute -bottom-48 -right-48 h-[500px] w-[500px] rounded-full bg-[#E8FF3D]/[0.035] blur-[140px] sm:h-[600px] sm:w-[600px]" />

                <div className="absolute right-1/4 top-1/2 h-[400px] w-[400px] rounded-full bg-[#b9ff66]/[0.02] blur-[160px]" />
            </div>

            {/* =====================================================
                CONTENT
            ====================================================== */}

            <div>

                {/* =================================================
                    MAIN
                ================================================== */}

                <main className="mx-auto max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* =================================================
                        PAGE HEADER
                    ================================================== */}

                    <motion.section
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
                        className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
                    >
                        <div>

                            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8FF3D]/30 bg-[#E8FF3D]/10 px-3.5 py-1 text-xs font-bold text-[#E8FF3D]">
                                <Sparkles size={13} />

                                <span>
                                    Passenger Profile
                                </span>
                            </div>

                            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                                Your Profile
                            </h1>

                            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                Manage your personal information
                                and UrbanGlide account details.
                            </p>
                        </div>

                        {!editing && (
                            <button
                                type="button"
                                onClick={handleEdit}
                                className="flex items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.15)] transition hover:bg-[#d8ef2e] hover:shadow-[0_0_30px_rgba(232,255,61,0.25)]"
                            >
                                <Pencil size={16} />

                                Edit Profile
                            </button>
                        )}
                    </motion.section>

                    {/* =================================================
                        PROFILE CARD
                    ================================================== */}

                    <motion.section
                        initial={{
                            opacity: 0,
                            y: 15,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        transition={{
                            duration: 0.4,
                        }}
                        className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 shadow-2xl shadow-black/30 backdrop-blur-2xl"
                    >

                        {/* =================================================
                            PROFILE HEADER
                        ================================================== */}

                        <div className="relative overflow-hidden border-b border-white/[0.06] px-5 py-7 sm:px-8 sm:py-8">

                            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.05] blur-3xl" />

                            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                                <div className="flex min-w-0 items-center gap-5">

                                    {/* Avatar */}

                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 text-3xl font-black text-[#E8FF3D] shadow-[0_0_25px_rgba(232,255,61,0.08)]">

                                        {previewImage ? (
                                            <img
                                                src={previewImage}
                                                alt={name}
                                                className="h-full w-full object-cover"
                                                onError={(event) => {
                                                    console.error(
                                                        "IMAGE LOAD ERROR:",
                                                        previewImage
                                                    );

                                                    event.currentTarget.style.display =
                                                        "none";

                                                    setPreviewImage("");
                                                }}
                                            />
                                        ) : (
                                            initial
                                        )}

                                    </div>

                                    {/* User name */}

                                    <div className="min-w-0">

                                        <div className="flex flex-wrap items-center gap-3">

                                            <h2 className="truncate text-2xl font-black text-white">
                                                {name}
                                            </h2>

                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D]">
                                                <ShieldCheck
                                                    size={13}
                                                />

                                                Passenger
                                            </span>

                                        </div>

                                        <p className="mt-2 text-sm text-slate-500">
                                            UrbanGlide passenger account
                                        </p>

                                    </div>

                                </div>

                            </div>
                        </div>

                        {/* =================================================
                            EDIT MODE
                        ================================================== */}

                        {editing ? (

                            <form
                                onSubmit={handleSave}
                                className="p-5 sm:p-8"
                            >

                                <div className="grid gap-6 sm:grid-cols-2">

                                    {/* NAME */}

                                    <div className="sm:col-span-2">

                                        <label
                                            htmlFor="name"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500"
                                        >
                                            Full Name
                                        </label>

                                        <div className="relative">

                                            <UserRound
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
                                            />

                                            <input
                                                id="name"
                                                name="name"
                                                type="text"
                                                value={
                                                    formData.name
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                placeholder="Enter your name"
                                                className="w-full rounded-2xl border border-white/[0.08] bg-black/30 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-[#E8FF3D]/40 focus:bg-black/50 focus:ring-1 focus:ring-[#E8FF3D]/20"
                                            />

                                        </div>
                                    </div>

                                    {/* EMAIL */}

                                    <div>

                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500"
                                        >
                                            Email Address
                                        </label>

                                        <div className="relative">

                                            <Mail
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700"
                                            />

                                            <input
                                                id="email"
                                                type="email"
                                                value={email}
                                                disabled
                                                className="w-full cursor-not-allowed rounded-2xl border border-white/[0.05] bg-black/30 py-3.5 pl-12 pr-4 text-sm text-slate-600 outline-none"
                                            />

                                        </div>

                                        <p className="mt-2 text-xs text-slate-600">
                                            Email cannot be changed here.
                                        </p>

                                    </div>

                                    {/* PHONE */}

                                    <div>

                                        <label
                                            htmlFor="phone"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500"
                                        >
                                            Phone Number
                                        </label>

                                        <div className="relative">

                                            <Phone
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"
                                            />

                                            <input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                value={
                                                    formData.phone
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                placeholder="Enter phone number"
                                                className="w-full rounded-2xl border border-white/[0.08] bg-black/30 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-[#E8FF3D]/40 focus:bg-black/50 focus:ring-1 focus:ring-[#E8FF3D]/20"
                                            />

                                        </div>

                                    </div>

                                    {/* PROFILE IMAGE */}

                                    <div className="sm:col-span-2">

                                        <label
                                            htmlFor="profileImage"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500"
                                        >
                                            Profile Image
                                        </label>

                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                                            {/* Preview */}

                                            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-black/40">

                                                {previewImage ? (
                                                    <img
                                                        src={
                                                            previewImage
                                                        }
                                                        alt="Profile preview"
                                                        className="h-full w-full object-cover"
                                                        onError={() => {
                                                            console.error(
                                                                "PREVIEW IMAGE ERROR:",
                                                                previewImage
                                                            );

                                                            setPreviewImage(
                                                                ""
                                                            );
                                                        }}
                                                    />
                                                ) : (
                                                    <UserRound
                                                        size={32}
                                                        className="text-slate-700"
                                                    />
                                                )}

                                            </div>

                                            {/* Upload */}

                                            <div className="flex-1">

                                                <label
                                                    htmlFor="profileImage"
                                                    className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-3.5 text-sm font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/[0.05] hover:text-white"
                                                >
                                                    <Upload
                                                        size={18}
                                                    />

                                                    Choose Image
                                                </label>

                                                <input
                                                    id="profileImage"
                                                    name="profileImage"
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                                                    onChange={
                                                        handleImageChange
                                                    }
                                                    className="hidden"
                                                />

                                                <p className="mt-2 text-xs text-slate-600">
                                                    JPG, PNG, WEBP or
                                                    GIF. Maximum 5 MB.
                                                </p>

                                                {formData.profileImage && (
                                                    <p className="mt-1 truncate text-xs text-[#E8FF3D]">
                                                        Selected:{" "}
                                                        {
                                                            formData
                                                                .profileImage
                                                                .name
                                                        }
                                                    </p>
                                                )}

                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* BUTTONS */}

                                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={saving}
                                        className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-3 text-sm font-bold text-slate-400 transition hover:bg-white/[0.04] hover:text-white disabled:opacity-50"
                                    >
                                        <X size={17} />

                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex items-center justify-center gap-2 rounded-2xl bg-[#E8FF3D] px-5 py-3 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(232,255,61,0.15)] transition hover:bg-[#d8ef2e] hover:shadow-[0_0_30px_rgba(232,255,61,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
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
                            </form>

                        ) : (

                            /* =================================================
                               VIEW MODE
                            ================================================== */

                            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-8">

                                <ProfileItem
                                    icon={UserRound}
                                    label="Full Name"
                                    value={name}
                                />

                                <ProfileItem
                                    icon={Mail}
                                    label="Email Address"
                                    value={email}
                                />

                                <ProfileItem
                                    icon={Phone}
                                    label="Phone Number"
                                    value={phone}
                                />

                                <ProfileItem
                                    icon={ShieldCheck}
                                    label="Account Role"
                                    value={role}
                                />

                            </div>
                        )}

                    </motion.section>

                    {/* =================================================
                        ACCOUNT INFORMATION
                    ================================================== */}

                    {!editing && (
                        <>
                            <motion.section
                                initial={{
                                    opacity: 0,
                                    y: 15,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    duration: 0.45,
                                }}
                                className="rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-5 shadow-xl shadow-black/20 backdrop-blur-2xl sm:p-7"
                            >

                                <div className="flex items-start gap-4">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-slate-400">
                                        <ShieldCheck size={20} />
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h3 className="font-black text-white">
                                            Account Information
                                        </h3>

                                        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                                            Your account identifier is
                                            used internally by RideShare.
                                        </p>

                                        <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/40 px-4 py-3">

                                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
                                                Account ID
                                            </p>

                                            <p className="mt-1 break-all font-mono text-sm text-slate-300">
                                                {userId}
                                            </p>

                                        </div>
                                    </div>
                                </div>

                            </motion.section>

                            {/* =================================================
                                PASSENGER STATUS
                            ================================================== */}

                            <motion.section
                                initial={{
                                    opacity: 0,
                                    y: 15,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    duration: 0.5,
                                }}
                                className="rounded-3xl border border-emerald-400/10 bg-emerald-400/[0.035] p-5 backdrop-blur-xl sm:p-7"
                            >

                                <div className="flex items-center gap-4">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/15 bg-emerald-400/10 text-emerald-400">
                                        <Check size={20} />
                                    </div>

                                    <div>

                                        <h3 className="font-black text-white">
                                            Passenger Account
                                        </h3>

                                        <div className="mt-1 flex items-center gap-2">

                                            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

                                            <span className="text-sm font-semibold text-emerald-400">
                                                Active
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </motion.section>
                        </>
                    )}

                    {/* =================================================
                        BACK BUTTON
                    ================================================== */}

                    <div className="flex justify-start pb-4">

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    "/passenger/dashboard"
                                )
                            }
                            className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1318]/80 px-4 py-2.5 text-xs font-bold text-slate-400 backdrop-blur-xl transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/10 hover:text-white"
                        >
                            <ArrowLeft size={15} />

                            Back to Dashboard
                        </button>

                    </div>

                </main>
            </div>
        </div>
    );
};

// =========================================================
// PROFILE ITEM
// =========================================================

const ProfileItem = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-white/[0.06] bg-black/30 p-4 transition hover:border-white/[0.1] hover:bg-black/40">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/[0.06] text-[#E8FF3D]">
                <Icon size={19} />
            </div>

            <div className="min-w-0">

                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                    {label}
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-slate-300">
                    {value}
                </p>

            </div>

        </div>
    );
};

export default PassengerProfile;