import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Menu, UserRound, LogOut, Sparkles } from "lucide-react";

const API_URL = "http://localhost:8080";

const PassengerTopbar = ({
    onMenuClick,
}) => {
    const navigate = useNavigate();

    const [user, setUser] = useState({});
    const getImageUrl = (profileImage) => {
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

    // ==========================================
    // LOAD USER
    // ==========================================
    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        const token = localStorage.getItem("token");

        const storedUser =
            localStorage.getItem("user");

        // ==========================================
        // LOAD USER FROM LOCAL STORAGE FIRST
        // ==========================================
        if (storedUser) {
            try {
                setUser(
                    JSON.parse(storedUser)
                );
            } catch (error) {
                console.error(
                    "Invalid user data:",
                    error
                );
            }
        }

        // No token
        if (!token) {
            return;
        }

        // ==========================================
        // GET FRESH PROFILE FROM USER SERVICE
        // ==========================================
        try {
            const response =
                await axios.get(
                    `${API_URL}/api/users/profile`,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`,
                        },
                    }
                );

            const profile =
                response.data;


            setUser(profile);

            // ==========================================
            // UPDATE LOCAL STORAGE
            // ==========================================
            const currentStoredUser =
                localStorage.getItem("user");

            if (currentStoredUser) {
                try {
                    const oldUser =
                        JSON.parse(
                            currentStoredUser
                        );

                    localStorage.setItem(
                        "user",
                        JSON.stringify({
                            ...oldUser,
                            ...profile,
                        })
                    );
                } catch (error) {
                    console.error(
                        "Failed to sync user:",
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
                "Failed to load passenger profile:",
                error
            );

            // ==========================================
            // TOKEN EXPIRED / UNAUTHORIZED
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

                navigate("/login");
            }
        }
    };

    const handleLogout = () => {
        localStorage.clear();

        // Remove authentication data
        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "user"
        );

        // Optional: remove other RideShare
        // session-related values if you use them
        localStorage.removeItem(
            "role"
        );

        // Clear current component state
        setUser({});

        // Navigate to login
        navigate("/login");
    };

    // ==========================================
    // USER DISPLAY NAME
    // ==========================================
    const name =
        user.name ||
        user.fullName ||
        user.username ||
        "Passenger";

    // ==========================================
    // USER INITIAL
    // ==========================================
    const initial =
        name
            .charAt(0)
            .toUpperCase();

    // ==========================================
    // PROFILE IMAGE
    // ==========================================
    const profileImage =
        getImageUrl(
            user.profileImage
        );

    // ==========================================
    // IMAGE ERROR
    // ==========================================
    const handleImageError = (
        event
    ) => {
        event.currentTarget.style.display =
            "none";
    };

    // ==========================================
    // UI
    // ==========================================
    return (
        <header
            className="
                sticky
                top-0
                z-30
                flex
                h-20
                items-center
                justify-between
                border-b
                border-white/[0.08]
                bg-[#080B0E]/85
                px-4
                backdrop-blur-xl
                sm:px-6
                lg:px-8
            "
        >

            {/* ==========================================
                LEFT
            ========================================== */}
            <div className="flex items-center gap-3">

                {/* Mobile Menu */}
                <button
                    type="button"
                    onClick={
                        onMenuClick
                    }
                    className="
                        rounded-xl
                        border
                        border-white/10
                        bg-white/[0.04]
                        p-2.5
                        text-slate-300
                        transition
                        hover:bg-white/10
                        hover:text-white
                        lg:hidden
                    "
                >
                    <Menu
                        size={20}
                    />
                </button>

                {/* Passenger Terminal */}
                <div
                    className="
                        hidden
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
                        sm:flex
                    "
                >
                    <Sparkles
                        size={12}
                        className="text-[#E8FF3D]"
                    />

                    <span>
                        Passenger Terminal
                    </span>
                </div>

            </div>


            {/* ==========================================
                RIGHT
            ========================================== */}
            <div className="flex items-center gap-3">

                {/* ==========================================
                    PROFILE BUTTON
                ========================================== */}
                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/passenger/profile"
                        )
                    }
                    className="
                        flex
                        items-center
                        gap-3
                        rounded-2xl
                        border
                        border-white/[0.08]
                        bg-white/[0.03]
                        px-3
                        py-1.5
                        transition
                        hover:border-[#E8FF3D]/30
                        hover:bg-[#E8FF3D]/[0.05]
                    "
                >

                    {/* Avatar */}
                    <div
                        className="
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            overflow-hidden
                            rounded-xl
                            border
                            border-[#E8FF3D]/30
                            bg-[#E8FF3D]/15
                            text-xs
                            font-black
                            text-[#E8FF3D]
                            shadow-md
                            shadow-[#E8FF3D]/10
                        "
                    >

                        {profileImage ? (

                            <img
                                src={
                                    profileImage
                                }
                                alt={
                                    name
                                }
                                className="
                                    h-full
                                    w-full
                                    object-cover
                                "
                                onError={
                                    handleImageError
                                }
                            />

                        ) : (

                            initial

                        )}

                    </div>


                    {/* User Information */}
                    <div
                        className="
                            hidden
                            text-left
                            sm:block
                        "
                    >

                        <p
                            className="
                                max-w-32
                                truncate
                                text-xs
                                font-bold
                                text-white
                            "
                        >
                            {name}
                        </p>

                        <p
                            className="
                                text-[9px]
                                font-bold
                                uppercase
                                tracking-wider
                                text-[#E8FF3D]
                            "
                        >
                            PASSENGER
                        </p>

                    </div>


                    {/* Profile Icon */}
                    <UserRound
                        size={15}
                        className="
                            hidden
                            text-slate-500
                            sm:block
                        "
                    />

                </button>


                {/* ==========================================
                    LOGOUT BUTTON
                ========================================== */}
                <button
                    type="button"
                    onClick={
                        handleLogout
                    }
                    className="
                        rounded-xl
                        border
                        border-white/10
                        bg-white/[0.04]
                        p-2.5
                        text-slate-400
                        transition
                        hover:border-rose-500/30
                        hover:bg-rose-500/10
                        hover:text-rose-400
                    "
                    title="Sign out"
                >
                    <LogOut
                        size={17}
                    />
                </button>

            </div>

        </header>
    );
};

export default PassengerTopbar;