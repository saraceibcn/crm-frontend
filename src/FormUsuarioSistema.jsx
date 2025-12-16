import React, { useState } from "react";
import Modal from "./Modal";

export default function FormUsuarioSistema({ usuario, onSubmit, onClose }) {
    const [username, setUsername] = useState(usuario?.nombre || "");
    const [password, setPassword] = useState("");
    const [rol, setRol] = useState(usuario?.estado || "usuario");
    const [activo, setActivo] = useState(usuario?.activo ?? true);

    const enviar = () => {
        if (!username.trim()) {
            alert("El username es obligatorio.");
            return;
        }

        const datos = {
            username,
            rol,
            activo,
        };

        if (!usuario && !password.trim()) {
            alert("La contraseña es obligatoria al crear un usuario.");
            return;
        }

        if (password.trim()) datos.password = password;

        onSubmit(datos);
    };

    return (
        <Modal onClose={onClose}>
            <h2 className="text-xl font-semibold mb-4">
                {usuario ? "Editar usuario del sistema" : "Crear usuario del sistema"}
            </h2>

            <label className="font-semibold text-sm">Username</label>
            <input
                className="w-full border p-2 rounded mb-3 text-sm"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nombre de usuario"
            />

            <label className="font-semibold text-sm">
                {usuario ? "Nueva contraseña (opcional)" : "Contraseña"}
            </label>
            <input
                className="w-full border p-2 rounded mb-3 text-sm"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
            />

            <label className="font-semibold text-sm">Rol</label>
            <select
                className="w-full border p-2 rounded mb-3 text-sm"
                value={rol}
                onChange={(e) => setRol(e.target.value)}
            >
                <option value="admin">Admin</option>
                <option value="usuario">Usuario normal</option>
            </select>

            <label className="flex items-center gap-2 mb-3 text-sm">
                <input
                    type="checkbox"
                    checked={activo}
                    onChange={() => setActivo(!activo)}
                />
                Activo
            </label>

            <div className="flex justify-end gap-2">
                <button
                    className="px-4 py-2 border rounded text-sm"
                    onClick={onClose}
                >
                    Cancelar
                </button>

                <button
                    className="px-4 py-2 bg-blue-600 text-white rounded text-sm"
                    onClick={enviar}
                >
                    Guardar
                </button>
            </div>
        </Modal>
    );
}
