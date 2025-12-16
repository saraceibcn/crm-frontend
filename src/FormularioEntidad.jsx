import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import Api from "./utils/ApiHelper";

export default function FormularioEntidad({ tipo, onClose, onCreado }) {
    const [form, setForm] = useState({
        nombreUsuario: "",
        mail: "",
        telefon: "",
        idMaster: "",
    });

    const [masters, setMasters] = useState([]);

    useEffect(() => {
        Api.get("/masters")
            .then(data => setMasters(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error cargando masters:", err));
    }, []);

    const handleChange = (key, value) =>
        setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        if (!form.nombreUsuario.trim() || !form.mail.trim() || !form.telefon.trim()) {
            alert("Rellena nombre, email y teléfono.");
            return;
        }

        if (!form.idMaster) {
            alert("Selecciona un máster.");
            return;
        }

        const endpoint = tipo === "Alumno" ? "alumnos" : "postulados";

        const payload =
            tipo === "Alumno"
                ? {
                    nombre: form.nombreUsuario,
                    mail: form.mail,
                    telefono: form.telefon,
                    idMaster: form.idMaster,
                }
                : {
                    nombreUsuario: form.nombreUsuario,
                    mail: form.mail,
                    telefon: form.telefon,
                    idMaster: form.idMaster,
                };

        try {
            const data = await Api.post(`/${endpoint}`, payload);

            if (data && data.error) {
                alert("❌ Error: " + data.error);
                return;
            }

            onCreado && onCreado();
            onClose();
        } catch (err) {
            console.error(err);
            alert("Error de red");
        }
    };

    return (
        <Modal onClose={onClose}>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
                Crear {tipo}
            </h2>

            {/* Nombre */}
            <div className="mb-4">
                <label className="font-semibold text-gray-700">Nombre</label>
                <input
                    className="w-full mt-1 p-2 border rounded"
                    placeholder="Nombre"
                    value={form.nombreUsuario}
                    onChange={e => handleChange("nombreUsuario", e.target.value)}
                />
            </div>

            {/* Email */}
            <div className="mb-4">
                <label className="font-semibold text-gray-700">Email</label>
                <input
                    className="w-full mt-1 p-2 border rounded"
                    placeholder="Email"
                    type="email"
                    value={form.mail}
                    onChange={e => handleChange("mail", e.target.value)}
                />
            </div>

            {/* Teléfono */}
            <div className="mb-4">
                <label className="font-semibold text-gray-700">Teléfono</label>
                <input
                    className="w-full mt-1 p-2 border rounded"
                    placeholder="Teléfono"
                    value={form.telefon}
                    onChange={e => handleChange("telefon", e.target.value)}
                />
            </div>

            {/* SELECT MÁSTER */}
            <div className="mb-4">
                <label className="font-semibold text-gray-700 block mb-2">
                    Máster
                </label>

                <select
                    className="w-full mt-1 p-2 border rounded"
                    value={form.idMaster}
                    onChange={e => handleChange("idMaster", e.target.value)}
                >
                    <option value="">Selecciona un máster</option>
                    {masters.map((m) => (
                        <option key={m.idMaster} value={m.idMaster}>
                            {(m.nomMaster || m.nombre)} — Ed. {(m.edicio || m.edicion)}
                        </option>
                    ))}
                </select>
            </div>

            {/* BOTONES */}
            <div className="flex justify-end gap-3 mt-6">
                <button
                    className="px-4 py-2 border border-gray-400 text-gray-700 rounded hover:bg-gray-100"
                    onClick={onClose}
                >
                    Cancelar
                </button>

                <button
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    onClick={handleSubmit}
                >
                    Crear {tipo}
                </button>
            </div>
        </Modal>
    );
}
