import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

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
} from "lucide-react";

import DriverSidebar from "../../components/driver/DriverSidebar";
import DriverTopbar from "../../components/driver/DriverTopbar";

const API_URL = "http://localhost:8080";

const DriverProfile = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);

    const [editing, setEditing] = useState(false);

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        profileImage: null,
    });

    const [previewImage, setPreviewImage] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // =====================================================
    // GET IMAGE URL
    // =====================================================

    const getImageUrl = (profileImage) => {
        if (!profileImage) {
            return "";
        }

        if (
            profileImage.startsWith("http://") ||
            profileImage.startsWith("https://") ||
            profileImage.startsWith("blob:")
        ) {
            return profileImage;
        }

        if (
            profileImage.startsWith(
                "/api/users/profile-images/"
            )
        ) {
            return `${API_URL}${profileImage}`;
        }

        if (
            profileImage.startsWith(
                "/profile-images/"
            )
        ) {
            return `${API_URL}/api/users${profileImage}`;
        }

        return `${API_URL}/api/users/profile-images/${encodeURIComponent(
            profileImage
        )}`;
    };

    // =====================================================
    // LOAD USER
    // =====================================================

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const token = localStorage.getItem("token");

        const storedUser = localStorage.getItem("user");

        // -------------------------------------------------
        // LOCAL STORAGE FIRST
        // -------------------------------------------------

        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);

                setUser(parsedUser);

                setFormData({
                    name: parsedUser.name || "",
                    phone: parsedUser.phone || "",
                    profileImage: null,
                });

                if (parsedUser.profileImage) {
                    setPreviewImage(
                        getImageUrl(
                            parsedUser.profileImage
                        )
                    );
                }
            } catch (error) {
                console.error(
                    "Invalid local user:",
                    error
                );

                localStorage.removeItem("user");
            }
        }

        // -------------------------------------------------
        // TOKEN CHECK
        // -------------------------------------------------

        if (!token) {
            toast.error("Please login again.");
            navigate("/login");
            return;
        }

        // -------------------------------------------------
        // LOAD FRESH PROFILE
        // -------------------------------------------------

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

            if (profile.profileImage) {
                setPreviewImage(
                    getImageUrl(
                        profile.profileImage
                    )
                );
            } else {
                setPreviewImage("");
            }

            // -------------------------------------------------
            // SYNC LOCAL STORAGE
            // -------------------------------------------------

            const currentUser =
                localStorage.getItem("user");

            if (currentUser) {
                try {
                    const oldUser =
                        JSON.parse(currentUser);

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
            } else {
                localStorage.setItem(
                    "user",
                    JSON.stringify(profile)
                );
            }
        } catch (error) {
            console.error(
                "Failed to load driver profile:",
                error
            );

            if (
                error.response?.status === 401
            ) {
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
    // IMAGE CHANGE
    // =====================================================

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        // -------------------------------------------------
        // FILE TYPE
        // -------------------------------------------------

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

        // -------------------------------------------------
        // FILE SIZE
        // -------------------------------------------------

        const maxSize = 5 * 1024 * 1024;

        if (file.size > maxSize) {
            toast.error(
                "Image size must be less than 5 MB."
            );

            event.target.value = "";
            return;
        }

        // -------------------------------------------------
        // SAVE FILE
        // -------------------------------------------------

        setFormData((previous) => ({
            ...previous,
            profileImage: file,
        }));

        // -------------------------------------------------
        // PREVIEW
        // -------------------------------------------------

        const imageUrl =
            URL.createObjectURL(file);

        setPreviewImage(imageUrl);
    };

    // =====================================================
    // EDIT PROFILE
    // =====================================================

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
                getImageUrl(
                    user.profileImage
                )
            );
        } else {
            setPreviewImage("");
        }

        setEditing(true);
    };

    // =====================================================
    // CANCEL EDIT
    // =====================================================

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
                getImageUrl(
                    user.profileImage
                )
            );
        } else {
            setPreviewImage("");
        }

        setEditing(false);
    };

    // =====================================================
    // SAVE PROFILE
    // =====================================================

    const handleSave = async (event) => {
        event.preventDefault();

        if (!formData.name.trim()) {
            toast.error("Name is required.");
            return;
        }

        const token =
            localStorage.getItem("token");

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

            const response =
                await axios.put(
                    `${API_URL}/api/users/profile`,
                    data,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`,
                        },
                    }
                );

            const updatedProfile =
                response.data;

            // -------------------------------------------------
            // UPDATE STATE
            // -------------------------------------------------

            setUser(updatedProfile);

            setFormData({
                name:
                    updatedProfile.name || "",
                phone:
                    updatedProfile.phone || "",
                profileImage: null,
            });

            // -------------------------------------------------
            // UPDATE IMAGE
            // -------------------------------------------------

            if (
                updatedProfile.profileImage
            ) {
                setPreviewImage(
                    getImageUrl(
                        updatedProfile.profileImage
                    )
                );
            } else {
                setPreviewImage("");
            }

            // -------------------------------------------------
            // UPDATE LOCAL STORAGE
            // -------------------------------------------------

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
            } else {
                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        updatedProfile
                    )
                );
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

            if (
                error.response?.status === 401
            ) {
                localStorage.removeItem(
                    "token"
                );

                localStorage.removeItem(
                    "user"
                );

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

    // =====================================================
    // IMAGE ERROR
    // =====================================================

    const handleImageError = (event) => {
        console.error(
            "DRIVER IMAGE LOAD ERROR:",
            event.currentTarget.src
        );

        event.currentTarget.style.display =
            "none";

        setPreviewImage("");
    };

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        sessionStorage.clear();

        toast.success(
            "Logged out successfully."
        );

        navigate("/login");
    };

    // =====================================================
    // SIDEBAR CLOSE
    // =====================================================

    const handleCloseSidebar = () => {
        setSidebarOpen(false);
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading && !user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080B0E] text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#E8FF3D]" />

                    <p className="text-sm font-medium text-slate-500">
                        Loading profile...
                    </p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    // =====================================================
    // USER DATA
    // =====================================================

    const name =
        user.name ||
        user.fullName ||
        user.username ||
        "Driver";

    const email =
        user.email ||
        "Not available";

    const phone =
        user.phone ||
        "Not available";

    const role =
        user.role ||
        "DRIVER";

    const userId =
        user.authUserId ||
        user.id ||
        "Not available";

    const rating =
        user.rating !== null &&
        user.rating !== undefined
            ? Number(user.rating).toFixed(1)
            : "5.0";

    const initial =
        name.charAt(0).toUpperCase();

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="min-h-screen bg-[#080B0E] text-white">


            {/* =================================================
                MAIN AREA

                IMPORTANT:
                Sidebar width = 280px
                Main content starts after 280px.
            ================================================= */}

            <div>


                {/* =================================================
                    BACKGROUND
                ================================================= */}

                <div className="pointer-events-none fixed inset-0 overflow-hidden">

                    <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-[#E8FF3D]/[0.035] blur-[120px]" />

                    <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#E8FF3D]/[0.025] blur-[120px]" />

                    <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-[#E8FF3D]/[0.02] blur-[120px]" />

                </div>

                {/* =================================================
                    MAIN
                ================================================= */}

                <main className="relative z-10 mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

                    {/* =================================================
                        PAGE HEADER
                    ================================================= */}

                    <section className="mb-8">

                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                            <div>

                                <p className="text-sm font-semibold text-[#E8FF3D]">
                                    Driver workspace
                                </p>

                                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                                    Profile
                                </h1>

                                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                                    Manage your driver
                                    account information,
                                    contact details and
                                    profile image.
                                </p>

                            </div>

                            {!editing && (
                                <button
                                    type="button"
                                    onClick={handleEdit}
                                    className="flex items-center justify-center gap-2 rounded-2xl border border-[#E8FF3D]/30 bg-[#E8FF3D] px-5 py-3 text-sm font-black text-[#080B0E] shadow-lg shadow-[#E8FF3D]/10 transition hover:bg-[#f0ff72]"
                                >
                                    <Pencil
                                        size={17}
                                    />

                                    Edit Profile
                                </button>
                            )}

                        </div>

                    </section>

                    {/* =================================================
                        PROFILE HEADER CARD
                    ================================================= */}

                    <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 shadow-xl shadow-black/30 backdrop-blur-2xl">

                        <div className="relative border-b border-white/[0.08] px-6 py-8 sm:px-8">

                            {/* Accent glow */}

                            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E8FF3D]/[0.04] blur-3xl" />

                            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                                <div className="flex min-w-0 items-center gap-5">

                                    {/* =================================================
                                        AVATAR
                                    ================================================= */}

                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-3xl font-black text-[#E8FF3D] shadow-lg shadow-[#E8FF3D]/10">

                                        {previewImage ? (
                                            <img
                                                src={
                                                    previewImage
                                                }
                                                alt={
                                                    name
                                                }
                                                className="h-full w-full object-cover"
                                                onError={
                                                    handleImageError
                                                }
                                            />
                                        ) : (
                                            initial
                                        )}

                                    </div>

                                    {/* =================================================
                                        NAME
                                    ================================================= */}

                                    <div className="min-w-0">

                                        <div className="flex flex-wrap items-center gap-3">

                                            <h2 className="truncate text-2xl font-black">
                                                {
                                                    name
                                                }
                                            </h2>

                                            <span className="flex items-center gap-1.5 rounded-full border border-[#E8FF3D]/20 bg-[#E8FF3D]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D]">

                                                <ShieldCheck
                                                    size={
                                                        13
                                                    }
                                                />

                                                Verified
                                            </span>

                                        </div>

                                        <p className="mt-2 text-sm text-slate-500">
                                            UrbanGlide driver
                                            account
                                        </p>

                                    </div>

                                </div>

                                {/* =================================================
                                    RATING
                                ================================================= */}

                                <div className="shrink-0 rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-3">

                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Driver rating
                                    </p>

                                    <p className="mt-1 text-xl font-black text-[#E8FF3D]">
                                        ★ {rating}
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* =================================================
                            EDIT MODE
                        ================================================= */}

                        {editing ? (

                            <form
                                onSubmit={
                                    handleSave
                                }
                                className="p-6 sm:p-8"
                            >

                                <div className="grid gap-6 sm:grid-cols-2">

                                    {/* =================================================
                                        NAME
                                    ================================================= */}

                                    <div className="sm:col-span-2">

                                        <label
                                            htmlFor="name"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500"
                                        >
                                            Full Name
                                        </label>

                                        <div className="relative">

                                            <UserRound
                                                size={
                                                    18
                                                }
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
                                                className="w-full rounded-2xl border border-white/[0.08] bg-black/30 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-[#E8FF3D]/50 focus:ring-1 focus:ring-[#E8FF3D]/20"
                                            />

                                        </div>

                                    </div>

                                    {/* =================================================
                                        EMAIL
                                    ================================================= */}

                                    <div>

                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500"
                                        >
                                            Email Address
                                        </label>

                                        <div className="relative">

                                            <Mail
                                                size={
                                                    18
                                                }
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700"
                                            />

                                            <input
                                                id="email"
                                                type="email"
                                                value={
                                                    email
                                                }
                                                disabled
                                                className="w-full cursor-not-allowed rounded-2xl border border-white/[0.06] bg-white/[0.02] py-3.5 pl-12 pr-4 text-sm text-slate-600 outline-none"
                                            />

                                        </div>

                                        <p className="mt-2 text-xs text-slate-600">
                                            Email cannot be
                                            changed here.
                                        </p>

                                    </div>

                                    {/* =================================================
                                        PHONE
                                    ================================================= */}

                                    <div>

                                        <label
                                            htmlFor="phone"
                                            className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500"
                                        >
                                            Phone Number
                                        </label>

                                        <div className="relative">

                                            <Phone
                                                size={
                                                    18
                                                }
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
                                                className="w-full rounded-2xl border border-white/[0.08] bg-black/30 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-[#E8FF3D]/50 focus:ring-1 focus:ring-[#E8FF3D]/20"
                                            />

                                        </div>

                                    </div>

                                    {/* =================================================
                                        PROFILE IMAGE
                                    ================================================= */}

                                    <div className="sm:col-span-2">

                                        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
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
                                                        alt="Driver profile preview"
                                                        className="h-full w-full object-cover"
                                                        onError={
                                                            handleImageError
                                                        }
                                                    />
                                                ) : (
                                                    <UserRound
                                                        size={
                                                            32
                                                        }
                                                        className="text-slate-700"
                                                    />
                                                )}

                                            </div>

                                            {/* Upload */}

                                            <div className="flex-1">

                                                <label
                                                    htmlFor="profileImage"
                                                    className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-3.5 text-sm font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:bg-[#E8FF3D]/[0.04] hover:text-white"
                                                >
                                                    <Upload
                                                        size={
                                                            18
                                                        }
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
                                                    JPG, PNG,
                                                    WEBP or GIF.
                                                    Maximum 5
                                                    MB.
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

                                {/* =================================================
                                    BUTTONS
                                ================================================= */}

                                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={
                                            handleCancel
                                        }
                                        disabled={
                                            saving
                                        }
                                        className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-3 text-sm font-bold text-slate-400 transition hover:bg-white/[0.04] hover:text-white disabled:opacity-50"
                                    >
                                        <X
                                            size={
                                                17
                                            }
                                        />

                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={
                                            saving
                                        }
                                        className="flex items-center justify-center gap-2 rounded-2xl border border-[#E8FF3D]/30 bg-[#E8FF3D] px-5 py-3 text-sm font-black text-[#080B0E] shadow-lg shadow-[#E8FF3D]/10 transition hover:bg-[#f0ff72] disabled:cursor-not-allowed disabled:opacity-60"
                                    >

                                        {saving ? (
                                            <>
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />

                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save
                                                    size={
                                                        17
                                                    }
                                                />

                                                Save Changes
                                            </>
                                        )}

                                    </button>

                                </div>

                            </form>

                        ) : (

                            /* =================================================
                               VIEW MODE
                            ================================================= */

                            <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">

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

                    </section>

                    {/* =================================================
                        ACCOUNT INFORMATION
                    ================================================= */}

                    {!editing && (
                        <>

                            <section className="mt-6 rounded-3xl border border-white/[0.08] bg-[#0E1318]/80 p-6 backdrop-blur-xl sm:p-8">

                                <div className="flex items-start gap-4">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06] text-[#E8FF3D]">

                                        <ShieldCheck
                                            size={
                                                20
                                            }
                                        />

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h3 className="font-bold">
                                            Account information
                                        </h3>

                                        <p className="mt-1 text-sm leading-6 text-slate-500">
                                            Your account
                                            identifier is
                                            used internally
                                            by RideShare.
                                        </p>

                                        <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/30 px-4 py-3">

                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                                                Account ID
                                            </p>

                                            <p className="mt-1 break-all font-mono text-sm text-slate-300">
                                                {userId}
                                            </p>

                                        </div>

                                    </div>

                                </div>

                            </section>

                            {/* =================================================
                                DRIVER STATUS
                            ================================================= */}

                            <section className="mt-6 rounded-3xl border border-white/[0.08] bg-[#0E1318]/80 p-6 backdrop-blur-xl sm:p-8">

                                <div className="flex items-center gap-4">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06] text-[#E8FF3D]">

                                        <Check
                                            size={
                                                20
                                            }
                                        />

                                    </div>

                                    <div>

                                        <h3 className="font-bold">
                                            Driver account
                                        </h3>

                                        <div className="mt-1 flex items-center gap-2">

                                            <span className="h-2 w-2 rounded-full bg-[#E8FF3D] shadow-[0_0_10px_rgba(232,255,61,0.6)]" />

                                            <span className="text-sm text-[#E8FF3D]">
                                                Active
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </section>

                        </>
                    )}

                </main>

            </div>

        </div>
    );
};

// =====================================================
// PROFILE ITEM
// =====================================================

const ProfileItem = ({
    icon: Icon,
    label,
    value,
}) => {
    return (
        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-white/[0.06] bg-black/30 p-4 transition hover:border-[#E8FF3D]/20 hover:bg-[#E8FF3D]/[0.025]">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/[0.06] text-[#E8FF3D]">

                <Icon size={19} />

            </div>

            <div className="min-w-0">

                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {label}
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-slate-300">
                    {value}
                </p>

            </div>

        </div>
    );
};

export default DriverProfile;