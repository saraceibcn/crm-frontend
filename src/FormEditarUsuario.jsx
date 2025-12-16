import React, { useState } from "react";
import Modal from "./Modal";
import Api from "./utils/ApiHelper";

export default function FormEditarUsuario({ usuario, onClose, onSaved }) {

    const atributosIniciales = usuario.atributos || {};

    const [form, setForm] = useState({
        nombre: usuario.nombre || "",
        mail: usuario.mail || "",
        telefono: usuario.telefono || "",
        publicidad: usuario.publicidad ?? 1,
        atributos: { ...atributosIniciales }
    });

    const handleChange = (k, v) =>
        setForm(prev => ({ ...prev, [k]: v }));

    const handleChangeAtributo = (key, value) =>
        setForm(prev => ({
            ...prev,
            atributos: {
                ...prev.atributos,
                [key]: value
            }
        }));

    const guardar = async () => {
        try {
            const resp = await Api.put(`/usuarios/${usuario.id}`, form);

            if (resp && resp.error) {
                alert(resp.error || "Error al guardar el usuario");
                return;
            }

            onSaved && onSaved();
        } catch (err) {
            console.error(err);
            alert("Error de red");
        }
    };

    return (
        <Modal onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Editar Usuario</h2>

            <div className="space-y-3">

                {/* Nombre */}
                <div>
                    <label className="block text-sm font-semibold mb-1">Nombre</label>
                    <input
                        className="w-full p-2 border rounded"
                        value={form.nombre}
                        onChange={e => handleChange("nombre", e.target.value)}
                    />
                </div>

                {/* Email */}
                <div>
                    <label className="block text-sm font-semibold mb-1">Email</label>
                    <input
                        className="w-full p-2 border rounded"
                        value={form.mail}
                        onChange={e => handleChange("mail", e.target.value)}
                    />
                </div>

                {/* Teléfono */}
                <div>
                    <label className="block text-sm font-semibold mb-1">Teléfono</label>
                    <input
                        className="w-full p-2 border rounded"
                        value={form.telefono}
                        onChange={e => handleChange("telefono", e.target.value)}
                    />
                </div>
                {/* Teléfono */}
                <div>
                    <label className="block text-sm font-semibold mb-1">Teléfono</label>
                    <input
                        className="w-full p-2 border rounded"
                        value={form.telefono}
                        onChange={e => handleChange("telefono", e.target.value)}
                    />
                </div>

                {/* Publicidad */}
                <div>
                    <label className="block text-sm font-semibold mb-1">Publicidad</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={form.publicidad}
                        onChange={e => handleChange("publicidad", Number(e.target.value))}
                    >
                        <option value={1}>Sí (acepta publicidad)</option>
                        <option value={0}>No (no acepta)</option>
                    </select>
                </div>

                {/* Atributos dinámicos */}
                {Object.keys(form.atributos).length > 0 && (
                    <div className="mt-4">

                        {Object.entries(form.atributos).map(([key, val]) => (
                            <div key={key} className="mb-3">
                                <label className="block text-sm font-semibold mb-1">{key}</label>
                                <input
                                    className="w-full p-2 border rounded"
                                    value={val}
                                    onChange={e => handleChangeAtributo(key, e.target.value)}
                                />
                            </div>
                        ))}
                    </div>
                )}

            </div>

            <div className="flex justify-end gap-2 mt-4">
                <button className="px-4 py-2 border rounded" onClick={onClose}>
                    Cancelar
                </button>
                <button
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                    onClick={guardar}
                >
                    Guardar
                </button>
            </div>
        </Modal>
    );
}
