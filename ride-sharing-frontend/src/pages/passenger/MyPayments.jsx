
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CreditCard,
    RefreshCw,
    Receipt,
    CalendarDays,
    Hash,
    ArrowLeft,
    CheckCircle2,
    Clock3,
    XCircle,
    RotateCcw,
} from "lucide-react";

import { getMyPayments } from "../../api/paymentApi";

const MyPayments = () => {
    const navigate = useNavigate();

    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");

    const loadPayments = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyPayments();

            const paymentList = Array.isArray(data)
                ? data
                : data?.content ||
                data?.payments ||
                data?.data ||
                [];

            setPayments(
                Array.isArray(paymentList) ? paymentList : []
            );
        } catch (err) {
            console.error("Failed to load payments:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your payments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPayments();
    }, []);

    const formatAmount = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "SUCCESS":
                return {
                    icon: CheckCircle2,
                    className:
                        "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
                    label: "Successful",
                };

            case "PENDING":
                return {
                    icon: Clock3,
                    className:
                        "border-amber-500/20 bg-amber-500/10 text-amber-400",
                    label: "Pending",
                };

            case "FAILED":
                return {
                    icon: XCircle,
                    className:
                        "border-rose-500/20 bg-rose-500/10 text-rose-400",
                    label: "Failed",
                };

            case "REFUNDED":
                return {
                    icon: RotateCcw,
                    className:
                        "border-blue-500/20 bg-blue-500/10 text-blue-400",
                    label: "Refunded",
                };

            default:
                return {
                    icon: Clock3,
                    className:
                        "border-slate-500/20 bg-slate-500/10 text-slate-400",
                    label: status || "Unknown",
                };
        }
    };

    const filteredPayments =
        filter === "ALL"
            ? payments
            : payments.filter(
                (payment) => payment.paymentStatus === filter
            );

    const totalSuccessful = payments
        .filter((payment) => payment.paymentStatus === "SUCCESS")
        .reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );

    const totalRefunded = payments
        .filter((payment) => payment.paymentStatus === "REFUNDED")
        .reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );

    const statusFilters = [
        "ALL",
        "SUCCESS",
        "PENDING",
        "FAILED",
        "REFUNDED",
    ];

    return (
        <div className="min-h-screen bg-[#080B0E] px-4 py-8 text-white sm:px-6 lg:px-10">

            {/* HEADER */}

            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                    <div>
                        <button
                            onClick={() =>
                                navigate("/passenger/dashboard")
                            }
                            className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-[#E8FF3D]"
                        >
                            <ArrowLeft size={15} />
                            Back to Dashboard
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8FF3D]/20 bg-[#E8FF3D]/10">
                                <CreditCard
                                    size={23}
                                    className="text-[#E8FF3D]"
                                />
                            </div>

                            <div>
                                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                                    My Payments
                                </h1>

                                <p className="mt-1 text-xs text-slate-400">
                                    View your payment history and transactions.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={loadPayments}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-[#E8FF3D]/30 hover:text-[#E8FF3D] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh Payments
                    </button>

                </div>

                {/* SUMMARY CARDS */}

                <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <SummaryCard
                        title="Total Transactions"
                        value={payments.length}
                        icon={Receipt}
                        description="All recorded payments"
                    />

                    <SummaryCard
                        title="Successful Payments"
                        value={formatAmount(totalSuccessful)}
                        icon={CheckCircle2}
                        description="Total successfully paid"
                    />

                    <SummaryCard
                        title="Total Refunded"
                        value={formatAmount(totalRefunded)}
                        icon={RotateCcw}
                        description="Total refunded amount"
                    />

                </div>

                {/* PAYMENT HISTORY */}

                <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0D1218]">

                    <div className="border-b border-white/[0.08] p-5 sm:p-6">

                        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold">
                                    Transaction History
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    {filteredPayments.length} transaction(s) found
                                </p>
                            </div>
                        </div>

                        {/* FILTERS */}

                        <div className="flex flex-wrap gap-2">
                            {statusFilters.map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status)}
                                    className={`rounded-xl px-3 py-2 text-[10px] font-bold transition ${filter === status
                                            ? "bg-[#E8FF3D] text-black"
                                            : "border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
                                        }`}
                                >
                                    {status === "ALL"
                                        ? "All Payments"
                                        : status}
                                </button>
                            ))}
                        </div>

                    </div>

                    {/* LOADING */}

                    {loading && (
                        <div className="flex flex-col items-center justify-center py-20">
                            <RefreshCw
                                size={30}
                                className="animate-spin text-[#E8FF3D]"
                            />

                            <p className="mt-4 text-sm text-slate-400">
                                Loading your payments...
                            </p>
                        </div>
                    )}

                    {/* ERROR */}

                    {!loading && error && (
                        <div className="p-8 text-center">
                            <XCircle
                                size={35}
                                className="mx-auto text-rose-400"
                            />

                            <p className="mt-4 text-sm text-rose-400">
                                {error}
                            </p>

                            <button
                                onClick={loadPayments}
                                className="mt-5 rounded-xl bg-[#E8FF3D] px-5 py-3 text-xs font-black text-black"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY STATE */}

                    {!loading &&
                        !error &&
                        filteredPayments.length === 0 && (
                            <div className="px-6 py-20 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
                                    <Receipt
                                        size={28}
                                        className="text-slate-500"
                                    />
                                </div>

                                <h3 className="mt-5 text-lg font-bold">
                                    No Payments Found
                                </h3>

                                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">
                                    {filter === "ALL"
                                        ? "Your payment transactions will appear here after you make a payment."
                                        : `You don't have any ${filter.toLowerCase()} payments.`}
                                </p>

                                {filter !== "ALL" && (
                                    <button
                                        onClick={() => setFilter("ALL")}
                                        className="mt-5 text-xs font-bold text-[#E8FF3D]"
                                    >
                                        View All Payments
                                    </button>
                                )}
                            </div>
                        )}

                    {/* PAYMENT LIST */}

                    {!loading &&
                        !error &&
                        filteredPayments.length > 0 && (
                            <div className="divide-y divide-white/[0.06]">

                                {filteredPayments.map((payment) => {
                                    const status = getStatusStyle(
                                        payment.paymentStatus
                                    );

                                    const StatusIcon = status.icon;

                                    return (
                                        <div
                                            key={payment.id}
                                            className="p-5 transition hover:bg-white/[0.02] sm:p-6"
                                        >
                                            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                                                {/* PAYMENT INFORMATION */}

                                                <div className="flex items-start gap-4">

                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                                                        <CreditCard
                                                            size={21}
                                                            className="text-[#E8FF3D]"
                                                        />
                                                    </div>

                                                    <div>
                                                        <div className="flex flex-wrap items-center gap-3">
                                                            <h3 className="text-sm font-bold">
                                                                Payment #{payment.id}
                                                            </h3>

                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold ${status.className}`}
                                                            >
                                                                <StatusIcon size={12} />
                                                                {status.label}
                                                            </span>
                                                        </div>

                                                        <p className="mt-2 text-xs text-slate-400">
                                                            Booking ID:{" "}
                                                            <span className="font-semibold text-slate-200">
                                                                {payment.bookingId ?? "—"}
                                                            </span>
                                                        </p>

                                                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-slate-500">

                                                            <span className="flex items-center gap-1.5">
                                                                <CreditCard size={12} />
                                                                {payment.paymentMethod || "Unknown method"}
                                                            </span>

                                                            <span className="flex items-center gap-1.5">
                                                                <CalendarDays size={12} />
                                                                {formatDate(payment.paymentDate)}
                                                            </span>

                                                            <span className="flex items-center gap-1.5">
                                                                <Hash size={12} />
                                                                Ride: {payment.rideId ?? "—"}
                                                            </span>

                                                        </div>

                                                        {payment.transactionId && (
                                                            <p className="mt-3 break-all text-[10px] text-slate-500">
                                                                Transaction ID:{" "}
                                                                <span className="font-mono text-slate-300">
                                                                    {payment.transactionId}
                                                                </span>
                                                            </p>
                                                        )}

                                                        {payment.failureReason && (
                                                            <p className="mt-2 text-[10px] text-rose-400">
                                                                Reason: {payment.failureReason}
                                                            </p>
                                                        )}

                                                    </div>
                                                </div>

                                                {/* AMOUNT */}

                                                <div className="border-t border-white/[0.06] pt-4 lg:border-0 lg:pt-0 lg:text-right">

                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                        Payment Amount
                                                    </p>

                                                    <p className="mt-1 text-2xl font-black text-white">
                                                        {formatAmount(payment.amount)}
                                                    </p>

                                                </div>

                                            </div>
                                        </div>
                                    );
                                })}

                            </div>
                        )}

                </div>

                <p className="mt-5 text-center text-[10px] text-slate-600">
                    Payment records are retrieved securely from your account.
                </p>

            </div>
        </div>
    );
};

// ==========================================
// SUMMARY CARD
// ==========================================

const SummaryCard = ({
    title,
    value,
    icon: Icon,
    description,
}) => {
    return (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0D1218] p-5">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-400">
                    {title}
                </p>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8FF3D]/15 bg-[#E8FF3D]/[0.06]">
                    <Icon
                        size={17}
                        className="text-[#E8FF3D]"
                    />
                </div>
            </div>

            <h3 className="mt-4 break-words text-2xl font-black text-white">
                {value}
            </h3>

            <p className="mt-1 text-[10px] text-slate-500">
                {description}
            </p>
        </div>
    );
};

export default MyPayments;
