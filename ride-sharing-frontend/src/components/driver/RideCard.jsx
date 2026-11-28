import {
    ArrowRight,
    CalendarDays,
    Clock3,
    MapPin,
    Users,
} from "lucide-react";

const RideCard = ({ ride }) => {
    const date = ride.rideDate
        ? new Date(ride.rideDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "—";

    return (
        <div className="group rounded-3xl border border-white/[0.08] bg-[#0A0E13]/80 p-5 transition duration-300 hover:border-[#E8FF3D]/40 hover:bg-[#0E1318]">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#E8FF3D] shadow-lg shadow-[#E8FF3D]/40" />

                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8FF3D]">
                            {ride.status || "AVAILABLE"}
                        </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                        <div className="max-w-[140px] truncate text-sm font-bold text-white">
                            {ride.pickupLocation}
                        </div>

                        <ArrowRight
                            size={14}
                            className="shrink-0 text-slate-500"
                        />

                        <div className="max-w-[140px] truncate text-sm font-bold text-white">
                            {ride.dropLocation}
                        </div>
                    </div>
                </div>

                <div className="shrink-0 text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Fare
                    </p>

                    <p className="mt-0.5 text-lg font-black text-[#E8FF3D]">
                        ₹{Number(ride.price || 0).toLocaleString("en-IN")}
                    </p>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-black/40 border border-white/[0.04] p-2.5">
                    <div className="flex items-center gap-1.5 text-slate-400">
                        <CalendarDays size={13} className="text-[#E8FF3D]" />
                        <span className="text-[10px] uppercase font-bold">
                            Date
                        </span>
                    </div>

                    <p className="mt-1 text-xs font-bold text-slate-200">
                        {date}
                    </p>
                </div>

                <div className="rounded-2xl bg-black/40 border border-white/[0.04] p-2.5">
                    <div className="flex items-center gap-1.5 text-slate-400">
                        <Clock3 size={13} className="text-[#E8FF3D]" />
                        <span className="text-[10px] uppercase font-bold">
                            Time
                        </span>
                    </div>

                    <p className="mt-1 text-xs font-bold text-slate-200">
                        {ride.rideTime || "—"}
                    </p>
                </div>

                <div className="rounded-2xl bg-black/40 border border-white/[0.04] p-2.5">
                    <div className="flex items-center gap-1.5 text-slate-400">
                        <Users size={13} className="text-[#E8FF3D]" />
                        <span className="text-[10px] uppercase font-bold">
                            Seats
                        </span>
                    </div>

                    <p className="mt-1 text-xs font-bold text-slate-200">
                        {ride.availableSeats ?? 0} Left
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RideCard;
