import { useState } from "react";
import Api from "./utils/ApiHelper.js";

export default function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const iniciarSesion = async () => {
        setLoading(true);

        try {
            const data = await Api.post("/login", { username, password });

            if (!data.token) {
                alert(data.error || "Error al iniciar sesión");
                setLoading(false);
                return;
            }

            // guardar token en ApiHelper + localStorage
            Api.setToken(data.token);

            onLogin();
        } catch (e) {
            alert("Error de conexión con el servidor");
        }

        setLoading(false);
    };

    return (
        <div className="flex flex-col gap-3 p-8 max-w-sm mx-auto">
            <h1 className="text-xl font-semibold text-center">Iniciar sesión</h1>

            <input
                className="border p-2 rounded"
                placeholder="Usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />

            <input
                className="border p-2 rounded"
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <button
                className="bg-blue-600 text-white rounded py-2"
                onClick={iniciarSesion}
                disabled={loading}
            >
                {loading ? "Validando..." : "Entrar"}
            </button>
        </div>
    );
}
