
import { useLocation, useNavigate } from "react-router-dom";
import {
    CalendarCheck,
    LayoutDashboard,
    LogOut,
    UserRound,
    Search,
    X,
    Bike,
    Shield,
    TimerIcon,
    CreditCard,
} from "lucide-react";

const PassengerSidebar = ({
    open,
    onClose,
    onLogout,
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    const navigation = [
        {
            label: "Overview",
            icon: LayoutDashboard,
            path: "/passenger/dashboard",
        },
        {
            label: "Find Rides",
            icon: Search,
            path: "/passenger/rides",
        },
        {
            label: "Instant Booking",
            icon: TimerIcon,
            path: "/passenger/request-ride",
        },
        {
            label: "My Bookings",
            icon: CalendarCheck,
            path: "/passenger/bookings",
        },
        {
            label: "My Payments",
            icon: CreditCard,
            path: "/passenger/payments",
        },
        {
            label: "Profile",
            icon: UserRound,
            path: "/passenger/profile",
        },
    ];

    // ==========================================
    // ACTIVE NAVIGATION
    // ==========================================

    const isActive = (path) => {
        if (path === "/passenger/rides") {
            return location.pathname.startsWith(
                "/passenger/rides"
            );
        }

        if (path === "/passenger/payments") {
            return location.pathname.startsWith(
                "/passenger/payments"
            );
        }

        return location.pathname === path;
    };

    // ==========================================
    // NAVIGATION
    // ==========================================

    const handleNavigation = (path) => {
        navigate(path);

        if (onClose) {
            onClose();
        }
    };

    return (
        <>
            {/* MOBILE OVERLAY */}

            {open && (
                <div
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* SIDEBAR */}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex w-[280px] flex-col
                    border-r border-white/[0.08]
                    bg-[#080B0E]
                    shadow-2xl shadow-black/40
                    transition-transform duration-300 ease-out
                    lg:translate-x-0
                    ${
                        open
                            ? "translate-x-0"
                            : "-translate-x-full"
                    }
                `}
            >
                {/* BRAND */}

                <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/[0.08] px-5 sm:px-6">
                    <button
                        type="button"
                        onClick={() =>
                            handleNavigation(
                                "/passenger/dashboard"
                            )
                        }
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06]">
                            <Bike
                                size={20}
                                strokeWidth={2.2}
                                className="text-[#E8FF3D]"
                            />
                        </div>

                        <div className="text-left">
                            <h1 className="text-lg font-black tracking-tight text-white">
                                Urban
                                <span className="text-[#E8FF3D]">
                                    Glide
                                </span>
                            </h1>

                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                                Passenger Console
                            </p>
                        </div>
                    </button>

                    {/* MOBILE CLOSE */}

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-white/[0.05] hover:text-white lg:hidden"
                        aria-label="Close navigation"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* NAVIGATION */}

                <div className="flex-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Workspace
                    </p>

                    <nav className="space-y-1.5">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.path);

                            return (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() =>
                                        handleNavigation(item.path)
                                    }
                                    className={`
                                        group relative flex w-full
                                        items-center gap-3
                                        rounded-2xl px-4 py-3.5
                                        text-left text-xs font-bold
                                        transition-all duration-200
                                        ${
                                            active
                                                ? "border border-[#E8FF3D]/30 bg-[#E8FF3D]/[0.12] text-[#E8FF3D] shadow-[0_0_20px_rgba(232,255,61,0.10)]"
                                                : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                                        }
                                    `}
                                >
                                    {active && (
                                        <span className="absolute left-0 h-6 w-1 rounded-r-full bg-[#E8FF3D] shadow-[0_0_12px_rgba(232,255,61,0.8)]" />
                                    )}

                                    <Icon
                                        size={18}
                                        strokeWidth={active ? 2.4 : 2}
                                        className={
                                            active
                                                ? "text-[#E8FF3D]"
                                                : "text-slate-500 transition group-hover:text-slate-300"
                                        }
                                    />

                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* FOOTER */}

                <div className="shrink-0 space-y-3 border-t border-white/[0.08] p-4">
                    <div className="flex items-center gap-2 rounded-xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/[0.06] px-3 py-2.5 text-[11px] font-bold text-[#E8FF3D]">
                        <Shield size={14} />

                        <span>Verified Account</span>
                    </div>

                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                    >
                        <LogOut size={17} />

                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default PassengerSidebar;
