
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem("user");
            return saved ? JSON.parse(saved) : null;
        } catch {
            localStorage.removeItem("user");
            return null;
        }
    });

    const [loading, setLoading] = useState(false);

    const saveSession = (token, userData) => {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    };

    // UPDATE USER INFORMATION THROUGHOUT THE APP
    const updateUser = (updatedData) => {
        setUser((previous) => {
            const updatedUser = {
                ...(previous || {}),
                ...updatedData
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });
    };

    const register = async (formData) => {
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/register",
                formData
            );

            const { token, user } = response.data;

            if (!token || !user) {
                return {
                    success: false,
                    message: "No login session was returned."
                };
            }

            saveSession(token, user);

            return { success: true, user };

        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Registration failed."
            };
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/login",
                { email, password }
            );

            const { token, user } = response.data;

            if (!token || !user) {
                return {
                    success: false,
                    message: "Invalid login response."
                };
            }

            saveSession(token, user);

            return { success: true, user };

        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Login failed."
            };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                login,
                logout,
                updateUser,
                isAuthenticated: Boolean(
                    user && localStorage.getItem("token")
                )
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider."
        );
    }

    return context;
}
