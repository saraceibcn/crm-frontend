// App.jsx
import React, { useState, useEffect } from "react";
import ListaUsuarios from "./ListaUsuarios";
import PerfilUsuario from "./PerfilUsuario";
import AuthWrapper from "./AuthWrapper";
import { ArrowLeft } from "lucide-react";
import { getUserRole } from "./utils/auth";

export default function App() {
    const [vista, setVista] = useState("potenciales");
    const [usuario, setUsuario] = useState(null);

    const rol = getUserRole(); // "admin" o "usuario"

    // Evitar que un usuario sin permisos entre a "sistema"
    useEffect(() => {
        if (rol !== "admin" && vista === "sistema") {
            setVista("potenciales");
        }
    }, [rol, vista]);

    return (
        <AuthWrapper>
            <div className="min-h-screen bg-[#f4f6f9]">

                {/* HEADER */}
                <header className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-8 py-5 flex items-center gap-4">
                        {usuario && (
                            <button
                                onClick={() => setUsuario(null)}
                                className="p-2 rounded-lg hover:bg-gray-100"
                            >
                                <ArrowLeft size={22} />
                            </button>
                        )}

                        <h1 className="text-3xl font-bold">Sistema de Gestión</h1>
                    </div>
                </header>

                {/* TABS */}
                {!usuario && (
                    <div className="bg-white border-b mb-6">
                        <div className="max-w-7xl mx-auto px-8 py-4 flex gap-4 flex-wrap">

                            <button
                                onClick={() => setVista("potenciales")}
                                className={`px-6 py-2 rounded-lg font-semibold border transition ${
                                    vista === "potenciales"
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300"
                                }`}
                            >
                                📋 Potenciales
                            </button>

                            <button
                                onClick={() => setVista("alumnos")}
                                className={`px-6 py-2 rounded-lg font-semibold border transition ${
                                    vista === "alumnos"
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300"
                                }`}
                            >
                                🎓 Alumnos
                            </button>

                            <button
                                onClick={() => setVista("todos")}
                                className={`px-6 py-2 rounded-lg font-semibold border transition ${
                                    vista === "todos"
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300"
                                }`}
                            >
                                👥 Todos
                            </button>

                            {/* SOLO ADMIN VE ESTA PESTAÑA */}
                            {rol === "admin" && (
                                <button
                                    onClick={() => setVista("sistema")}
                                    className={`px-6 py-2 rounded-lg font-semibold border transition ${
                                        vista === "sistema"
                                            ? "bg-purple-600 text-white border-purple-600"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300"
                                    }`}
                                >
                                    🛡️ Usuarios del sistema
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* CONTENIDO PRINCIPAL */}
                <main className="max-w-7xl mx-auto px-8 pb-10">
                    {!usuario ? (
                        <ListaUsuarios tipo={vista} onVerPerfil={setUsuario} />
                    ) : (
                        <PerfilUsuario usuario={usuario} />
                    )}
                </main>
            </div>
        </AuthWrapper>
    );
}
