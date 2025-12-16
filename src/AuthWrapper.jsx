import { useState, useEffect } from "react";
import Login from "./Login.jsx";

export default function AuthWrapper({ children }) {
    const [auth, setAuth] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        setAuth(!!token);
    }, []);

    const onLogin = () => {
        setAuth(true);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setAuth(false);
    };

    if (!auth) return <Login onLogin={onLogin} />;

    return (
        <>
            <div className="flex justify-end p-4">
                <button
                    className="bg-red-500 text-white px-4 py-2 rounded"
                    onClick={logout}
                >
                    Cerrar sesión
                </button>
            </div>
            {children}
        </>
    );
}
