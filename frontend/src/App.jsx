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
import MyRequestsPage from "./pages/MyRequestsPage";
import SettingsPage from "./pages/SettingsPage";

import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import AdminLayout from "./components/AdminLayout";
import {
    AdminOverview,
    AdminUsers,
    AdminServices,
    AdminProjects,
    AdminReports,
    AdminReviews,
    AdminSettings,
    AdminAccount
} from "./pages/admin/AdminPages";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* PUBLIC PAGES */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/login" element={<LoginPage />} />

                    {/* ADMIN PAGES */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedAdminRoute>
                                <AdminLayout />
                            </ProtectedAdminRoute>
                        }
                    >
                        <Route index element={<AdminOverview />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="services" element={<AdminServices />} />
                        <Route path="projects" element={<AdminProjects />} />
                        <Route path="reports" element={<AdminReports />} />
                        <Route path="reviews" element={<AdminReviews />} />
                        <Route path="settings" element={<AdminSettings />} />
                        <Route path="account" element={<AdminAccount />} />
                    </Route>

                    {/* REGULAR USER PAGES */}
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
