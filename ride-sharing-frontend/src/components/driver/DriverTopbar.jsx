import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    LogOut,
    Menu,
    Plus,
    Sparkles,
    UserRound,
} from "lucide-react";

const API_URL = "http://localhost:8080";

const DriverTopbar = ({
    onMenuClick,
    onCreateRide,
}) => {
    const navigate = useNavigate();

    const [user, setUser] = useState({});

    // ==========================================
    // GET PROFILE IMAGE URL
    // ==========================================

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

    // ==========================================
    // LOAD USER
    // ==========================================

    useEffect(() => {
        const loadUser = async () => {

            const token =
                localStorage.getItem("token");

            const storedUser =
                localStorage.getItem("user");

            // ==========================================
            // 1. USER ALREADY EXISTS
            // ==========================================

            if (storedUser) {
                try {
                    const parsedUser =
                        JSON.parse(storedUser);

                    setUser(parsedUser);

                    // IMPORTANT:
                    // DO NOT CALL BACKEND
                    return;

                } catch (error) {
                    console.error(
                        "Invalid stored user:",
                        error
                    );

                    localStorage.removeItem(
                        "user"
                    );
                }
            }

            // ==========================================
            // 2. NO TOKEN
            // ==========================================

            if (!token) {
                navigate("/login");
                return;
            }

            // ==========================================
            // 3. USER DOES NOT EXIST
            // FETCH ONLY ONCE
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

                // ==========================================
                // STORE USER
                // ==========================================

                localStorage.setItem(
                    "user",
                    JSON.stringify(profile)
                );

                // ==========================================
                // SET USER
                // ==========================================

                setUser(profile);

            } catch (error) {

                console.error(
                    "Failed to load driver profile:",
                    error
                );

                // ==========================================
                // TOKEN EXPIRED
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

                    navigate("/login");
                }
            }
        };

        loadUser();

    }, [navigate]);


    // ==========================================
    // LOGOUT
    // ==========================================

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        setUser({});

        navigate("/login");
    };


    // ==========================================
    // USER NAME
    // ==========================================

    const name =
        user?.name ||
        user?.fullName ||
        user?.username ||
        "Driver";


    // ==========================================
    // INITIAL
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
            user?.profileImage
        );


    // ==========================================
    // IMAGE ERROR
    // ==========================================

    const handleImageError = (event) => {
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

                <button
                    type="button"
                    onClick={onMenuClick}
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
                    aria-label="Open navigation"
                >
                    <Menu size={20} />
                </button>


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
                    <Sparkles size={12} />

                    <span>
                        Driver Terminal
                    </span>
                </div>

            </div>


            {/* ==========================================
                RIGHT
            ========================================== */}

            <div className="flex items-center gap-3">

                {/* CREATE RIDE */}

                <button
                    type="button"
                    onClick={onCreateRide}
                    className="
                        hidden
                        items-center
                        gap-2
                        rounded-xl
                        border
                        border-[#E8FF3D]/30
                        bg-[#E8FF3D]/10
                        px-4
                        py-2.5
                        text-xs
                        font-bold
                        text-[#E8FF3D]
                        transition
                        hover:border-[#E8FF3D]/50
                        hover:bg-[#E8FF3D]/20
                        sm:flex
                    "
                >
                    <Plus size={16} />

                    Create Ride
                </button>


                {/* PROFILE */}

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/driver/profile"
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

                    {/* AVATAR */}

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
                                src={profileImage}
                                alt={name}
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


                    {/* USER INFORMATION */}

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
                            DRIVER
                        </p>

                    </div>


                    <UserRound
                        size={15}
                        className="
                            hidden
                            text-slate-500
                            sm:block
                        "
                    />

                </button>


                {/* LOGOUT */}

                <button
                    type="button"
                    onClick={handleLogout}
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
                    aria-label="Sign out"
                >
                    <LogOut size={17} />
                </button>

            </div>

        </header>
    );
};

export default DriverTopbar;