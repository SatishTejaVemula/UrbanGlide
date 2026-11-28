
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CheckCircle2,
    XCircle,
    Receipt,
    RefreshCw,
    Home,
    Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    getPaymentById,
    simulatePayment,
} from "../../api/paymentApi";

const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
};

const PaymentResult = () => {
    const { paymentId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [payment, setPayment] = useState(
        location.state?.payment || null
    );

    const [loading, setLoading] = useState(!payment);
    const [retrying, setRetrying] = useState(false);
    const [error, setError] = useState("");

    const loadPayment = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getPaymentById(paymentId);
            setPayment(data);
        } catch (err) {
            console.error("Payment result error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to retrieve payment details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!payment) {
            loadPayment();
        }
    }, [paymentId]);

    const handleRetry = async () => {
        try {
            setRetrying(true);

            const result = await simulatePayment(paymentId);

            setPayment(result);

            toast.success("Payment simulation completed!");
        } catch (err) {
            console.error("Payment retry error:", err);

            toast.error(
                err.response?.data?.message ||
                "Unable to retry payment."
            );

            // Refresh the payment record to show its actual status.
            await loadPayment();
        } finally {
            setRetrying(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500 mx-auto mb-3" />
                    <p className="text-gray-400">
                        Loading payment result...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !payment) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
                    <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />

                    <h2 className="text-xl font-bold text-white mb-2">
                        Payment Details Unavailable
                    </h2>

                    <p className="text-gray-400 mb-6">
                        {error || "Payment record not found."}
                    </p>

                    <button
                        onClick={() =>
                            navigate("/passenger/payments")
                        }
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
                    >
                        View My Payments
                    </button>
                </div>
            </div>
        );
    }

    const status = String(
        payment.paymentStatus || ""
    ).toUpperCase();

    const isSuccess = status === "SUCCESS";
    const isPending = status === "PENDING";
    const isRefunded = status === "REFUNDED";

    return (
        <div className="max-w-3xl mx-auto px-4 py-10 text-white">

            {/* Back button */}
            <button
                onClick={() =>
                    navigate("/passenger/payments")
                }
                className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition"
            >
                <ArrowLeft size={18} />
                Back to My Payments
            </button>

            {/* Result card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">

                <div className="p-8 md:p-10 text-center border-b border-slate-800">

                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${isSuccess
                            ? "bg-green-500/10"
                            : isRefunded
                                ? "bg-purple-500/10"
                                : isPending
                                    ? "bg-yellow-500/10"
                                    : "bg-red-500/10"
                        }`}>
                        {isSuccess ? (
                            <CheckCircle2
                                size={44}
                                className="text-green-400"
                            />
                        ) : (
                            <XCircle
                                size={44}
                                className={
                                    isRefunded
                                        ? "text-purple-400"
                                        : isPending
                                            ? "text-yellow-400"
                                            : "text-red-400"
                                }
                            />
                        )}
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold mb-3">
                        {isSuccess
                            ? "Payment Successful!"
                            : isRefunded
                                ? "Payment Refunded"
                                : isPending
                                    ? "Payment Pending"
                                    : "Payment Failed"}
                    </h1>

                    <p className="text-gray-400 max-w-md mx-auto">
                        {isSuccess
                            ? "Your simulated payment was completed successfully."
                            : isRefunded
                                ? "This payment has been refunded by the administrator."
                                : isPending
                                    ? "Your payment is still awaiting processing."
                                    : "The simulated payment was unsuccessful. You can retry if this payment is still pending."}
                    </p>

                    <p className="text-3xl font-bold mt-7">
                        ₹{formatAmount(payment.amount)}
                    </p>

                    <span className={`inline-block mt-4 px-4 py-1.5 rounded-full text-xs font-bold ${isSuccess
                            ? "bg-green-500/10 text-green-400"
                            : isRefunded
                                ? "bg-purple-500/10 text-purple-400"
                                : isPending
                                    ? "bg-yellow-500/10 text-yellow-400"
                                    : "bg-red-500/10 text-red-400"
                        }`}>
                        {status}
                    </span>
                </div>

                {/* Transaction details */}
                <div className="p-6 md:p-8">

                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                            <Receipt className="text-blue-400" />
                        </div>

                        <h2 className="text-lg font-bold">
                            Transaction Details
                        </h2>
                    </div>

                    <div className="space-y-5">

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400 text-sm">
                                Payment ID
                            </span>
                            <span className="font-semibold text-sm">
                                #{payment.id}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400 text-sm">
                                Booking ID
                            </span>
                            <span className="font-semibold text-sm">
                                #{payment.bookingId}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400 text-sm">
                                Ride ID
                            </span>
                            <span className="font-semibold text-sm">
                                #{payment.rideId}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400 text-sm">
                                Payment Method
                            </span>
                            <span className="font-semibold text-sm">
                                {String(
                                    payment.paymentMethod || ""
                                ).replaceAll("_", " ")}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400 text-sm">
                                Transaction ID
                            </span>
                            <span className="font-semibold text-sm text-right break-all max-w-[60%]">
                                {payment.transactionId || "Not generated"}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400 text-sm">
                                Payment Date
                            </span>
                            <span className="font-semibold text-sm text-right">
                                {formatDate(payment.paymentDate)}
                            </span>
                        </div>

                        {payment.failureReason && (
                            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
                                <p className="text-xs text-red-400 font-semibold mb-1">
                                    FAILURE REASON
                                </p>
                                <p className="text-sm text-gray-300">
                                    {payment.failureReason}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">

                        {isPending && (
                            <button
                                onClick={handleRetry}
                                disabled={retrying}
                                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
                            >
                                {retrying ? (
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <RefreshCw size={18} />
                                )}
                                Retry Payment
                            </button>
                        )}

                        <button
                            onClick={() =>
                                navigate("/passenger/payments")
                            }
                            className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold"
                        >
                            <Receipt size={18} />
                            Payment History
                        </button>

                        <button
                            onClick={() =>
                                navigate("/passenger/dashboard")
                            }
                            className="flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold"
                        >
                            <Home size={18} />
                            Dashboard
                        </button>

                    </div>
                </div>
            </div>

            <p className="text-center text-xs text-gray-500 mt-6">
                Demo application — no real money was transferred.
            </p>
        </div>
    );
};

export default PaymentResult;
