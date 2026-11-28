import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

// =====================================================
// LAYOUTS
// =====================================================

import DriverLayout from "./layout/DriverLayout";
import PassengerLayout from "./layout/PassengerLayout";

// =====================================================
// PUBLIC
// =====================================================

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Unauthorized from "./pages/public/Unauthorized";
import LandingPage from "./pages/public/LandingPage";

// =====================================================
// COMMON
// =====================================================

import Profile from "./pages/profile/Profile";

// =====================================================
// DRIVER
// =====================================================

import CreateRide from "./pages/driver/CreateRide";
import MyRides from "./pages/driver/MyRides";
import DriverBookings from "./pages/driver/DriverBookings";
import EditRide from "./pages/driver/EditRide";
import DriverDashboard from "./pages/driver/DriverDashboard";
import DriverProfile from "./pages/driver/DriverProfile";
import DriverEarnings from "./pages/driver/DriverEarnings";
import ViewPassengerProfile from "./pages/driver/ViewPassengerProfile";
import DriverRideDetails from "./pages/driver/DriverRideDetails";

// =====================================================
// PASSENGER
// =====================================================
import MyPayments from "./pages/passenger/MyPayments";
import FindRides from "./pages/passenger/FindRides";
import PassengerDashboard from "./pages/passenger/PassengerDashboard";
import BookRide from "./pages/passenger/BookRide";
import RideDetails from "./pages/passenger/RideDetails";
import MyBookings from "./pages/passenger/MyBookings";
import PassengerProfile from "./pages/passenger/PassengerProfile";
import RequestRide from "../src/pages/passenger/RequestRide";
import PaymentCheckout from "./pages/passenger/PaymentCheckout";
import PaymentResult from "./pages/passenger/PaymentResult";

const App = () => {
    return (
        <Routes>

            {/* =================================================
                PUBLIC ROUTES
            ================================================= */}

            <Route
                path="/"
                element={<LandingPage />}
            />

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />

            <Route
                path="/unauthorized"
                element={<Unauthorized />}
            />

            {/* =================================================
                COMMON PROFILE

                Used for viewing another user

                Passenger -> Driver
                Driver -> Passenger
            ================================================= */}

            <Route
                path="/profile/:userId"
                element={<Profile />}
            />

            {/* =================================================
                PROTECTED ROUTES
            ================================================= */}

            <Route element={<ProtectedRoute />}>

                {/* =================================================
                    DRIVER ROUTES
                ================================================= */}

                <Route
                    element={
                        <RoleRoute
                            allowedRoles={["DRIVER"]}
                        />
                    }
                >

                    {/* =============================================
                        DRIVER SHARED LAYOUT

                        DriverSidebar + DriverTopbar are mounted
                        once here.

                        Only the Outlet changes when navigating
                        between driver pages.
                    ============================================= */}

                    <Route element={<DriverLayout />}>

                        <Route
                            path="/driver/dashboard"
                            element={<DriverDashboard />}
                        />

                        <Route
                            path="/driver/passenger/:passengerId"
                            element={<ViewPassengerProfile />}
                        />

                        <Route
                            path="/driver/create-ride"
                            element={<CreateRide />}
                        />

                        <Route
                            path="/driver/rides"
                            element={<MyRides />}
                        />

                        {/* SINGLE RIDE DETAILS */}
                        <Route
                            path="/driver/rides/view"
                            element={<DriverRideDetails />}
                        />

                        <Route
                            path="/driver/rides/:id/edit"
                            element={<EditRide />}
                        />

                        <Route
                            path="/driver/bookings"
                            element={<DriverBookings />}
                        />

                        <Route
                            path="/driver/earnings"
                            element={<DriverEarnings />}
                        />

                        <Route
                            path="/driver/profile"
                            element={<DriverProfile />}
                        />

                    </Route>

                </Route>

                {/* =================================================
                    PASSENGER ROUTES
                ================================================= */}

                <Route
                    element={
                        <RoleRoute
                            allowedRoles={["PASSENGER"]}
                        />
                    }
                >

                    {/* =============================================
                        PASSENGER SHARED LAYOUT

                        PassengerSidebar + PassengerTopbar are
                        mounted once here.

                        Only the Outlet changes when navigating
                        between passenger pages.
                    ============================================= */}

                    <Route element={<PassengerLayout />}>

                        {/* Passenger Dashboard */}
                        <Route
                            path="/passenger/dashboard"
                            element={<PassengerDashboard />}
                        />

                        {/* Find Rides */}
                        <Route
                            path="/passenger/rides"
                            element={<FindRides />}
                        />

                        <Route
                            path="/passenger/payments"
                            element={<MyPayments />}
                        />

                        <Route
                            path="/passenger/payments/checkout/:bookingId"
                            element={<PaymentCheckout />}
                        />

                        <Route
                            path="/passenger/payments/result/:paymentId"
                            element={<PaymentResult />}
                        />

                        {/* Ride Details */}
                        <Route
                            path="/passenger/rides/:id"
                            element={<RideDetails />}
                        />

                        {/* Book Ride */}
                        <Route
                            path="/passenger/rides/:id/book"
                            element={<BookRide />}
                        />

                        {/* My Bookings */}
                        <Route
                            path="/passenger/bookings"
                            element={<MyBookings />}
                        />

                        {/* Passenger Profile */}
                        <Route
                            path="/passenger/profile"
                            element={<PassengerProfile />}
                        />

                        {/* Request Ride */}
                        <Route
                            path="/passenger/request-ride"
                            element={<RequestRide />}
                        />

                    </Route>

                </Route>

            </Route>

            {/* =================================================
                FALLBACK
            ================================================= */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/"
                        replace
                    />
                }
            />

        </Routes>
    );
};

export default App;