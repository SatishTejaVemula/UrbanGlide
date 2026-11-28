import { ArrowDownRight, ArrowUpRight } from "lucide-react";

const StatCard = ({
    title,
    value,
    subtitle,
    icon: Icon,
    trend,
    trendUp = true,
}) => {
    return (
        <div className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1318]/90 p-6 shadow-xl shadow-black/30 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-[#E8FF3D]/30 hover:shadow-2xl">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#E8FF3D]/[0.05] blur-3xl transition group-hover:bg-[#E8FF3D]/[0.10]" />

            <div className="relative">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            {title}
                        </p>

                        <h3 className="mt-3 text-3xl font-black tracking-tight text-white">
                            {value}
                        </h3>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8FF3D]/25 bg-[#E8FF3D]/10 text-[#E8FF3D]">
                        <Icon size={20} />
                    </div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                    {trend && (
                        <span
                            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                trendUp
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                    : "bg-red-500/10 text-red-400 border border-red-500/20"
                            }`}
                        >
                            {trendUp ? (
                                <ArrowUpRight size={12} />
                            ) : (
                                <ArrowDownRight size={12} />
                            )}
                            {trend}
                        </span>
                    )}

                    <span className="text-[11px] text-slate-400">
                        {subtitle}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default StatCard;
