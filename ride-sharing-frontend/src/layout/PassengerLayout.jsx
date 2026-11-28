import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";

import PassengerSidebar from "../components/passenger/PassengerSidebar";
import PassengerTopbar from "../components/passenger/PassengerTopbar";

const API_URL = "http://localhost:8080";

const PassengerLayout = () => {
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
                    console.error("Invalid stored user:", error);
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
                    "Failed to load passenger profile:",
                    error
                );

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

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

        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-[#080B0E] text-white">

            {/* =================================================
                SIDEBAR
            ================================================= */}

            <PassengerSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onLogout={handleLogout}
            />

            {/* =================================================
                RIGHT SIDE
            ================================================= */}

            <div className="min-h-screen lg:pl-64">

                {/* TOPBAR */}

                <PassengerTopbar
                    onMenuClick={() => setSidebarOpen(true)}
                    user={user}
                    onLogout={handleLogout}
                />

                {/* PAGE CONTENT */}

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

export default PassengerLayout;