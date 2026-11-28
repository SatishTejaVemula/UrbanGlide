
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    CarFront,
    CheckCircle2,
    CreditCard,
    Loader2,
    MapPin,
    ShieldCheck,
    Wallet,
} from "lucide-react";
import toast from "react-hot-toast";

import { getBookingById } from "../../api/bookingApi";
import { getRideById } from "../../api/rideApi";
import {
    createPayment,
    simulatePayment,
} from "../../api/paymentApi";

const paymentMethods = [
    {
        value: "UPI",
        label: "UPI",
        description: "Simulated UPI payment",
        icon: Wallet,
    },
    {
        value: "CREDIT_CARD",
        label: "Credit Card",
        description: "Simulated credit card payment",
        icon: CreditCard,
    },
    {
        value: "DEBIT_CARD",
        label: "Debit Card",
        description: "Simulated debit card payment",
        icon: CreditCard,
    },
    {
        value: "WALLET",
        label: "Wallet",
        description: "Simulated wallet payment",
        icon: Wallet,
    },
    {
        value: "CASH",
        label: "Cash",
        description: "Record a simulated cash payment",
        icon: Wallet,
    },
];

const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const PaymentCheckout = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [ride, setRide] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("UPI");

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCheckoutDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const bookingData = await getBookingById(bookingId);

                if (!bookingData) {
                    throw new Error("Booking details not found.");
                }

                setBooking(bookingData);

                if (
                    String(bookingData.status).toUpperCase() !==
                    "CONFIRMED"
                ) {
                    throw new Error(
                        "Only confirmed bookings can be paid."
                    );
                }

                const rideData = await getRideById(
                    bookingData.rideId
                );

                setRide(rideData);
            } catch (err) {
                console.error("Checkout loading error:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load checkout details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadCheckoutDetails();
    }, [bookingId]);

    const handlePayment = async () => {
        if (!booking || !ride || processing) return;

        try {
            setProcessing(true);

            // Step 1: Create a pending payment.
            const payment = await createPayment(
                booking.id,
                paymentMethod
            );

            if (!payment?.id) {
                throw new Error(
                    "Payment was created, but its ID was not returned."
                );
            }

            // Step 2: Simulate payment processing.
            const result = await simulatePayment(payment.id);

            toast.success("Payment processing completed!");

            // Step 3: Navigate to the payment result page.
            navigate(
                `/passenger/payments/result/${payment.id}`,
                {
                    state: {
                        payment: result,
                    },
                }
            );
        } catch (err) {
            console.error("Payment error:", err);

            const message =
                err.response?.data?.message ||
                err.message ||
                "Payment processing failed.";

            toast.error(message);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500 mx-auto mb-3" />
                    <p className="text-gray-400">
                        Loading checkout details...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
                    <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                        <CreditCard className="w-7 h-7 text-red-400" />
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2">
                        Checkout Unavailable
                    </h2>

                    <p className="text-gray-400 mb-6">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            navigate("/passenger/bookings")
                        }
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
                    >
                        Back to My Bookings
                    </button>
                </div>
            </div>
        );
    }

    const pickup =
        ride?.pickupLocation ||
        ride?.source ||
        ride?.fromLocation ||
        "Pickup location";

    const destination =
        ride?.dropLocation ||
        ride?.destination ||
        ride?.toLocation ||
        "Destination";

    const rideDate =
        ride?.rideDate ||
        ride?.departureDate ||
        ride?.date;

    const rideTime =
        ride?.departureTime ||
        ride?.rideTime ||
        ride?.time;

    const amount = Number(booking?.totalPrice || 0);

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 text-white">

            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() =>
                        navigate("/passenger/bookings")
                    }
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition"
                >
                    <ArrowLeft size={20} />
                </button>

                <div>
                    <h1 className="text-2xl md:text-3xl font-bold">
                        Payment Checkout
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Review your booking and select a payment method.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                {/* Left Section */}
                <div className="lg:col-span-3 space-y-6">

                    {/* Booking Details */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold">
                                Booking Details
                            </h2>

                            <span className="text-xs px-3 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                                {booking?.status}
                            </span>
                        </div>

                        <div className="space-y-5">

                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                                    <MapPin className="text-blue-400" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500">
                                        PICKUP LOCATION
                                    </p>
                                    <p className="font-semibold mt-1 break-words">
                                        {pickup}
                                    </p>
                                </div>
                            </div>

                            <div className="border-l border-dashed border-slate-700 ml-5 h-5" />

                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
                                    <MapPin className="text-purple-400" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500">
                                        DROP LOCATION
                                    </p>
                                    <p className="font-semibold mt-1 break-words">
                                        {destination}
                                    </p>
                                </div>
                            </div>

                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-7 pt-6 border-t border-slate-800">

                            <div>
                                <p className="text-xs text-gray-500">
                                    BOOKING ID
                                </p>
                                <p className="font-semibold mt-1">
                                    #{booking?.id}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    RIDE ID
                                </p>
                                <p className="font-semibold mt-1">
                                    #{booking?.rideId}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    SEATS BOOKED
                                </p>
                                <p className="font-semibold mt-1">
                                    {booking?.seatsBooked}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    RIDE DATE
                                </p>
                                <p className="font-semibold mt-1 flex items-center gap-2">
                                    <CalendarDays
                                        size={15}
                                        className="text-blue-400"
                                    />
                                    {formatDate(rideDate)}
                                </p>
                            </div>

                            {rideTime && (
                                <div>
                                    <p className="text-xs text-gray-500">
                                        DEPARTURE TIME
                                    </p>
                                    <p className="font-semibold mt-1">
                                        {rideTime}
                                    </p>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Payment Methods */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <h2 className="text-lg font-bold mb-2">
                            Select Payment Method
                        </h2>

                        <p className="text-sm text-gray-400 mb-5">
                            Choose how you want to simulate this payment.
                        </p>

                        <div className="space-y-3">
                            {paymentMethods.map((method) => {
                                const Icon = method.icon;
                                const selected =
                                    paymentMethod === method.value;

                                return (
                                    <button
                                        key={method.value}
                                        type="button"
                                        onClick={() =>
                                            setPaymentMethod(method.value)
                                        }
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition ${selected
                                                ? "border-blue-500 bg-blue-500/10"
                                                : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                                            }`}
                                    >
                                        <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center">
                                            <Icon
                                                size={21}
                                                className={
                                                    selected
                                                        ? "text-blue-400"
                                                        : "text-gray-400"
                                                }
                                            />
                                        </div>

                                        <div className="flex-1">
                                            <p className="font-semibold">
                                                {method.label}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {method.description}
                                            </p>
                                        </div>

                                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selected
                                                ? "border-blue-500"
                                                : "border-gray-500"
                                            }`}>
                                            {selected && (
                                                <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Section */}
                <div className="lg:col-span-2">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-6">

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-11 h-11 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <CarFront className="text-blue-400" />
                            </div>

                            <div>
                                <h2 className="font-bold">
                                    Payment Summary
                                </h2>
                                <p className="text-xs text-gray-400">
                                    Booking #{booking?.id}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4 border-b border-slate-800 pb-5">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">
                                    Seats
                                </span>
                                <span>
                                    {booking?.seatsBooked}
                                </span>
                            </div>

                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">
                                    Payment Method
                                </span>
                                <span className="font-medium">
                                    {paymentMethod.replaceAll("_", " ")}
                                </span>
                            </div>

                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">
                                    Booking Status
                                </span>
                                <span className="text-green-400">
                                    Confirmed
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center justify-between py-5">
                            <span className="text-gray-300 font-medium">
                                Total Amount
                            </span>

                            <span className="text-2xl font-bold text-white">
                                ₹{formatAmount(amount)}
                            </span>
                        </div>

                        <button
                            onClick={handlePayment}
                            disabled={processing || amount <= 0}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition"
                        >
                            {processing ? (
                                <>
                                    <Loader2
                                        size={19}
                                        className="animate-spin"
                                    />
                                    Processing Payment...
                                </>
                            ) : (
                                <>
                                    <CreditCard size={19} />
                                    Pay ₹{formatAmount(amount)}
                                </>
                            )}
                        </button>

                        <div className="mt-5 flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3">
                            <ShieldCheck
                                size={19}
                                className="text-yellow-400 shrink-0 mt-0.5"
                            />

                            <p className="text-xs text-gray-400 leading-relaxed">
                                <span className="text-yellow-400 font-semibold">
                                    Demo payment:
                                </span>{" "}
                                This project uses simulated payment processing.
                                No real money is charged and no actual bank,
                                card, or UPI transaction takes place.
                            </p>
                        </div>

                        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-5">
                            <CheckCircle2 size={14} />
                            Secure authenticated payment request
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentCheckout;
