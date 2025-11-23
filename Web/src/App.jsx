import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import React, { Suspense, lazy, useEffect, useState, useRef } from "react";
import PublicLayout from "./components/layout/PublicLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import RockConcertIntro from "./components/common/RockConcertIntro";
import "./App.css";
import { getCurrentUser } from "./services/authService";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";

// Lazy load pages
const Home = lazy(() => import("./pages/Home/home"));
const Search = lazy(() => import("./pages/Search/Search"));
const EventDetail = lazy(() => import("./pages/EventDetail/EventDetail"));
const Payment = lazy(() => import("./pages/Payment/payment"));
const QRCodePayment = lazy(() => import("./pages/Payment/QRCodePayment"));
const MyTickets = lazy(() => import("./pages/MyTickets/MyTickets"));
const Profile = lazy(() => import("./pages/Profile/Profile"));
const CreateEvent = lazy(() => import("./pages/CreateEvent/CreateEvent"));
const EditEvent = lazy(() => import("./pages/EditEvent/EditEvent"));
const OrganizerTicketScanner = lazy(() => import("./pages/OrganizerTicketScanner/OrganizerTicketScanner"));

// Admin pages
const AdminDashboard = lazy(() => import("./pages/Admin/AdminDashboard"));
const EventManagement = lazy(() => import("./pages/Admin/EventManagement"));
const UserManagement = lazy(() => import("./pages/Admin/UserManagement"));
const UserDetail = lazy(() => import("./pages/Admin/UserDetail"));
const CategoryManagement = lazy(() => import("./pages/Admin/CategoryManagement"));
const AdminEventDetail = lazy(() => import("./pages/Admin/EventDetail"));
const PayoutManagement = lazy(() => import("./pages/Admin/PayoutManagement"));
const GoogleCallback = lazy(() => {
  console.log("🔥 GoogleCallback component is being loaded!");
  return import("./pages/Auth/GoogleCallback");
});

// Loading component
function PageLoader() {
  return (
    <div className="flex items-center justify-center w-full min-h-screen bg-black">
      <div className="text-center">
        <div className="inline-block w-12 h-12 mb-3 border-blue-500 rounded-full border-3 border-t-transparent animate-spin"></div>
        <p className="text-base text-white/60">Đang tải...</p>
      </div>
    </div>
  );
}

// Routes that should show Header & Footer
const publicRoutes = ["/", "/search", "/event/:id", "/my-tickets", "/profile"];

function AppContent() {
  const location = useLocation();
  const [showIntro, setShowIntro] = useState(false);
  const [introCompleted, setIntroCompleted] = useState(false);
  const hasCheckedIntro = useRef(false);

  useEffect(() => {
    if (hasCheckedIntro.current) {
      return;
    }
    const introShownThisSession = sessionStorage.getItem("ticketbox_introShownThisSession") === "true";
    if (!introShownThisSession) {
      setShowIntro(true);
      setIntroCompleted(false);
      sessionStorage.setItem("ticketbox_introShownThisSession", "true");
    } else {
      setShowIntro(false);
      setIntroCompleted(true);
    }
    hasCheckedIntro.current = true;
  }, []); 

  const handleIntroComplete = () => {
    setShowIntro(false);
    setIntroCompleted(true);
    // Intro is already marked in sessionStorage, no need for localStorage
    // This ensures intro only shows once per page load/reload
  };

  return (
    <>
      {showIntro && !introCompleted && (
        <RockConcertIntro onComplete={handleIntroComplete} />
      )}
      {introCompleted && (
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes with Header & Footer */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <Home />
                </PublicLayout>
              }
            />
            <Route
              path="/search"
              element={
                <PublicLayout>
                  <Search />
                </PublicLayout>
              }
            />
            <Route
              path="/event/:id"
              element={
                <PublicLayout>
                  <EventDetail />
                </PublicLayout>
              }
            />
            <Route
              path="/payment"
              element={
                <ProtectedRoute>
                  <Payment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payment/qr"
              element={
                <ProtectedRoute>
                  <QRCodePayment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-tickets"
              element={
                <ProtectedRoute>
                  <PublicLayout>
                    <MyTickets />
                  </PublicLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <PublicLayout>
                    <Profile />
                  </PublicLayout>
                </ProtectedRoute>
              }
            />
             <Route path="/auth/google/callback" element={<GoogleCallback />} />
            <Route
              path="/create-event"
              element={
                <ProtectedRoute>
                    <CreateEvent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-event/edit/:eventId"
              element={
                <ProtectedRoute>
                  <EditEvent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/scanner"
              element={
                <ProtectedRoute>
                  <OrganizerTicketScanner />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ticket-scanner"
              element={
                <ProtectedRoute>
                  <OrganizerTicketScanner />
                </ProtectedRoute>
              }
            />

            {/* Admin routes without Header & Footer - Require admin role */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <EventManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events"
              element={
                <ProtectedRoute requiredRole="admin">
                  <EventManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events/:eventId"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminEventDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredRole="admin">
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/:userId"
              element={
                <ProtectedRoute requiredRole="admin">
                  <UserDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute requiredRole="admin">
                  <CategoryManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/payouts"
              element={
                <ProtectedRoute requiredRole="admin">
                  <PayoutManagement />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      )}
    </>
  );
}

function App() {
  return (
    <div className="App">
      <Router>
        <AppContent />
      </Router>
    </div>
  );
}


export default App;
