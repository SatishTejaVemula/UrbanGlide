import api from "./axios";

export const createPayment = async (bookingId, paymentMethod) => {
    const response = await api.post("/api/payments", {
        bookingId,
        paymentMethod,
    });

    return response.data;
};

// Simulate payment processing
export const simulatePayment = async (paymentId) => {
    const response = await api.post(
        `/api/payments/${paymentId}/simulate`
    );

    return response.data;
};

// Get payment by ID
export const getPaymentById = async (paymentId) => {
    const response = await api.get(
        `/api/payments/${paymentId}`
    );

    return response.data;
};

// Get logged-in passenger payments
export const getMyPayments = async () => {
    const response = await api.get("/api/payments/my");

    return response.data;
};

// Get payments associated with a ride
export const getPaymentsByRide = async (rideId) => {
    const response = await api.get(
        `/api/payments/ride/${rideId}`
    );

    return response.data;
};

// Admin: Get all payments
export const getAllPayments = async () => {
    const response = await api.get(
        "/api/payments/admin/all"
    );

    return response.data;
};

// Admin: Refund a payment
export const refundPayment = async (paymentId) => {
    const response = await api.put(
        `/api/payments/admin/${paymentId}/refund`
    );

    return response.data;
};
