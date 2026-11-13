import { BrowserRouter, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import FloatingAIAssistant from "./components/ai/FloatingAIAssistant";

function AppContent() {
    const { pathname } = useLocation();
    const isDashboard = pathname.startsWith("/dashboard")
        || pathname.startsWith("/tenant")
        || pathname.startsWith("/rentals")
        || pathname.startsWith("/services/provider/dashboard")
        || pathname.startsWith("/services/provider/requests")
        || pathname.startsWith("/services/provider/listings");

    return (
        <>
            {!isDashboard && <Navbar />}
            <AppRoutes />
            {!isDashboard && <Footer />}
            {!isDashboard && <FloatingAIAssistant />}
            <ToastContainer
                position="top-right"
                autoClose={3000}
            />
            <Toaster position="top-right" />
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;