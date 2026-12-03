
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ExplorePage from "./pages/ExplorePage";
import ProjectsPage from "./pages/ProjectsPage";
import MyServicesPage from "./pages/MyServicesPage";
import ProfilePage from "./pages/ProfilePage";

// Temporary pages until their full features are connected.
import MyRequestsPage from "./pages/MyRequestsPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/login" element={<LoginPage />} />

                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/services" element={<MyServicesPage />} />

                    <Route path="/profile" element={<ProfilePage />} />

                    <Route path="/requests" element={<MyRequestsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
