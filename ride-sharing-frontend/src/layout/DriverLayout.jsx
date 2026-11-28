import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import DriverSidebar from "../components/driver/DriverSidebar";
import DriverTopbar from "../components/driver/DriverTopbar";

const API_URL = "http://localhost:8080";

const DriverLayout = () => {
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [user, setUser] = useState(null);

    // =====================================================
    // LOAD USER ONCE
    // =====================================================

    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem("token");
            const storedUser = localStorage.getItem("user");

            if (!token) {
                navigate("/login");
                return;
            }

            // Load cached user immediately
            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch (error) {
                    console.error(
                        "Invalid stored user:",
                        error
                    );

                    localStorage.removeItem("user");
                }
            }

            // Fetch fresh user profile once
            try {
                const response = await axios.get(
                    `${API_URL}/api/users/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setUser(response.data);

                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data)
                );
            } catch (error) {
                console.error(
                    "Failed to load driver profile:",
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
                }
            }
        };

        loadUser();
    }, [navigate]);

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        sessionStorage.clear();

        toast.success(
            "Logged out successfully."
        );

        navigate("/login");
    };

    // =====================================================
    // CREATE RIDE
    // =====================================================

    const handleCreateRide = () => {
        navigate("/driver/create-ride");
    };

    return (
        <div className="min-h-screen bg-[#080B0E] text-white">

            {/* =================================================
                SIDEBAR
            ================================================= */}

            <DriverSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onLogout={handleLogout}
            />

            {/* =================================================
                RIGHT SIDE
            ================================================= */}

            <div className="min-h-screen lg:pl-[280px]">

                {/* =================================================
                    TOPBAR
                ================================================= */}

                <DriverTopbar
                    user={user}
                    onMenuClick={() =>
                        setSidebarOpen(true)
                    }
                    onCreateRide={handleCreateRide}
                    onLogout={handleLogout}
                />

                {/* =================================================
                    PAGE CONTENT
                ================================================= */}

                <main className="min-h-[calc(100vh-5rem)]">
                    <Outlet
                        context={{
                            user,
                            setUser,
                        }}
                    />
                </main>
            </div>
        </div>
    );
};

export default DriverLayout;