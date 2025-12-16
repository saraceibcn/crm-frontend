import React, { useEffect, useState } from "react";
import FormEditarUsuario from "./FormEditarUsuario";
import Modal from "./Modal";
import Api from "./utils/ApiHelper";
import { formatFecha } from "./utils/formatFecha";

export default function PerfilUsuario({ usuario, onDeleted }) {
    const [perfil, setPerfil] = useState(null);
    const [loading, setLoading] = useState(false);
    const [eliminando, setEliminando] = useState(false);

    const [editando, setEditando] = useState(false);

    const [masters, setMasters] = useState([]);
    const [showInteresModal, setShowInteresModal] = useState(false);
    const [masterInteres, setMasterInteres] = useState("");

    const [showMatricular, setShowMatricular] = useState(false);
    const [masterMatricula, setMasterMatricula] = useState("");

    const [historial, setHistorial] = useState([]);
    const [comentarios, setComentarios] = useState([]);
    const [nuevoComentario, setNuevoComentario] = useState("");

    // Para edición
    const [editandoComentario, setEditandoComentario] = useState(null);
    const [textoEditado, setTextoEditado] = useState("");
    // ---------------------- CARGAS ----------------------
    useEffect(() => {
        if (!usuario) return;
        cargarPerfil();
        cargarMasters();
        cargarHistorial();
        cargarComentarios();
    }, [usuario]);

    const cargarPerfil = async () => {
        setLoading(true);
        try {
            const data = await Api.get(`/usuario/${usuario.id}`);
            setPerfil(data && !data.error ? data : null);
        } catch {
            setPerfil(null);
        } finally {
            setLoading(false);
        }
    };

    const cargarMasters = async () => {
        try {
            const data = await Api.get("/masters");
            setMasters(Array.isArray(data) ? data : []);
        } catch {
            setMasters([]);
        }
    };

    const cargarHistorial = async () => {
        try {
            const data = await Api.get(`/usuario/${usuario.id}/historial`);
            setHistorial(Array.isArray(data) ? data : []);
        } catch {
            setHistorial([]);
        }
    };
    const cargarComentarios = async () => {
        try {
            const data = await Api.get(`/comentarios/usuario/${usuario.id}`);
            setComentarios(Array.isArray(data) ? data : []);
        } catch {
            setComentarios([]);
        }
    };
    // ---------------------- ACCIONES ----------------------
    const guardarInteres = async () => {
        if (!masterInteres) return alert("Selecciona un máster");

        const resp = await Api.post(`/usuarios/${perfil.id}/interes`, {
            idMaster: masterInteres,
        });

        if (resp && resp.error) {
            alert(resp.error || "Error registrando interés");
            return;
        }

        setShowInteresModal(false);
        setMasterInteres("");
        cargarPerfil();
        cargarHistorial();
    };

    const eliminarUsuario = async () => {
        if (!window.confirm("¿Seguro que quieres eliminar este usuario?")) return;

        setEliminando(true);
        try {
            const resp = await Api.delete(`/usuario/${perfil.id}`);

            if (resp && resp.error) {
                alert(resp.error || "Error eliminando usuario");
                return;
            }

            alert(resp.mensaje || "Usuario eliminado correctamente");

            if (onDeleted) onDeleted();
        } catch (e) {
            console.error(e);
            alert("Error de red eliminando usuario");
        } finally {
            setEliminando(false);
        }
    };

    const matricularUsuario = async () => {
        if (!masterMatricula) {
            alert("Selecciona un máster para matricular.");
            return;
        }

        try {
            const resp = await Api.post("/matricular", {
                ids: [perfil.id],
                idMaster: masterMatricula,
            });

            if (resp && resp.error) {
                alert(resp.error || "Error matriculando.");
                return;
            }

            alert(resp.mensaje || "Matriculación completada.");
            setShowMatricular(false);
            setMasterMatricula("");
            await cargarPerfil();
            await cargarHistorial();
        } catch (e) {
            console.error(e);
            alert("Error de red matriculando.");
        }
    };
    const enviarComentario = async () => {
        if (!nuevoComentario.trim()) return alert("Escribe un comentario");

        try {
            const resp = await Api.post("/comentarios/crear", {
                idUsuario: perfil.id,
                comentario: nuevoComentario,
            });

            if (resp?.error) {
                alert(resp.error || "Error guardando comentario");
                return;
            }

            setNuevoComentario("");
            cargarComentarios();

        } catch (e) {
            console.error(e);
            alert("Error enviando comentario");
        }
    };

    /* =======================
       INICIAR EDICIÓN
    ========================== */
    const iniciarEdicion = (comentario) => {
        setEditandoComentario(comentario.idComentario);
        setTextoEditado(comentario.comentario);
    };

    /* =======================
       GUARDAR EDICIÓN
    ========================== */
    const guardarEdicion = async (idComentario) => {
        if (!textoEditado.trim()) return alert("El comentario no puede estar vacío");

        try {
            const resp = await Api.put(`/comentarios/${idComentario}`, {
                comentario: textoEditado
            });

            if (resp?.error) {
                alert(resp.error);
                return;
            }

            setEditandoComentario(null);
            setTextoEditado("");
            cargarComentarios();

        } catch (e) {
            console.error(e);
            alert("Error editando comentario");
        }
    };

    /* =======================
       CANCELAR EDICIÓN
    ========================== */
    const cancelarEdicion = () => {
        setEditandoComentario(null);
        setTextoEditado("");
    };

    /* =======================
       ELIMINAR COMENTARIO
    ========================== */
    const eliminarComentario = async (idComentario) => {
        if (!window.confirm("¿Seguro que quieres eliminar este comentario?")) return;

        try {
            const resp = await Api.delete(`/comentarios/${idComentario}`);

            if (resp?.error) {
                alert(resp.error);
                return;
            }

            cargarComentarios();
        } catch {
            alert("Error eliminando comentario");
        }
    };


    // ---------------------- RENDER ----------------------
    if (loading) return <div className="p-12 text-center">Cargando perfil...</div>;
    if (!perfil) return <div className="p-12 text-center">Perfil no encontrado</div>;

    const atributosCombinados = [
        { label: "Email", key: "__email", valor: perfil.mail },
        { label: "Teléfono", key: "__telefono", valor: perfil.telefono },
        { label: "Estado", key: "__estado", valor: perfil.estado },
        { label: "Publicidad", key: "__publicidad", valor: perfil.publicidad ? "Sí" : "No" },
        ...Object.entries(perfil.atributos || {}).map(([k, v]) => ({
            label: k,
            key: k,
            valor: v,
        })),
    ];

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 mt-6 rounded-xl shadow">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">{perfil.nombre}</h2>

                <div className="flex gap-3">
                    <button
                        className="px-4 py-2 bg-blue-600 text-white rounded"
                        onClick={() => setEditando(true)}
                    >
                        Editar
                    </button>

                    {(perfil.estado === "postulado" || perfil.estado === "alumno") && (
                        <button
                            className="px-4 py-2 bg-green-600 text-white rounded"
                            onClick={() => setShowMatricular(true)}
                        >
                            Matricular
                        </button>
                    )}

                    <button
                        disabled={eliminando}
                        className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-40"
                        onClick={eliminarUsuario}
                    >
                        {eliminando ? "Eliminando..." : "Eliminar"}
                    </button>
                </div>
            </div>

            {/* ATRIBUTOS */}
            <div className="space-y-2 text-lg">
                {atributosCombinados.map((item) => (
                    <p key={item.key}>
                        <strong>{item.label}:</strong> {item.valor || "—"}
                    </p>
                ))}
            </div>

            {/* MASTERS CURSANDO */}
            {perfil.masters_cursando?.length > 0 && (
                <>
                    <h3 className="text-xl font-semibold mt-8 mb-2">Máster(es) cursando</h3>
                    <div className="space-y-2">
                        {perfil.masters_cursando.map((m, i) => (
                            <div key={i} className="border p-3 rounded bg-gray-50">
                                <strong>{m.nombre}</strong> — Ed. {m.edicion}
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* INTERESES */}
            <div className="mt-8">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-semibold">Interés en másters</h3>
                    <button
                        className="px-3 py-1 text-sm bg-purple-600 text-white rounded"
                        onClick={() => setShowInteresModal(true)}
                    >
                        + Añadir interés
                    </button>
                </div>

                {perfil.masters_interes?.length > 0 ? (
                    <div className="space-y-2">
                        {perfil.masters_interes.map((m, i) => (
                            <div key={i} className="border p-3 rounded bg-gray-50">
                                <strong>{m.nombre}</strong>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-600 text-sm">No hay másters de interés.</p>
                )}
            </div>

            {/* HISTORIAL */}
            <div className="mt-10">
                <h3 className="text-2xl font-semibold mb-4">Historial de acciones</h3>

                {historial.length === 0 ? (
                    <p className="text-gray-600">No hay historial.</p>
                ) : (
                    <div className="space-y-3">
                        {historial.map((h, i) => (
                            <div key={i} className="border p-4 bg-gray-50 rounded shadow-sm">
                                <p className="text-sm text-gray-600">
                                    {formatFecha(h.fecha)}
                                </p>
                                <p className="font-semibold">{h.accion}</p>
                                {h.detalle && <p className="text-gray-700">{h.detalle}</p>}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* MODAL EDITAR */}
            {editando && (
                <FormEditarUsuario
                    usuario={perfil}
                    onClose={() => setEditando(false)}
                    onSaved={() => {
                        setEditando(false);
                        cargarPerfil();
                        cargarHistorial();
                    }}
                />
            )}

            {/* MODAL INTERÉS */}
            {showInteresModal && (
                <Modal onClose={() => setShowInteresModal(false)}>
                    <h2 className="text-xl font-semibold mb-4">Registrar interés</h2>

                    <select
                        className="w-full border p-2 rounded mb-4"
                        value={masterInteres}
                        onChange={(e) => setMasterInteres(e.target.value)}
                    >
                        <option value="">Selecciona un máster</option>
                        {masters.map((m) => (
                            <option key={m.idMaster} value={m.idMaster}>
                                {m.nombre}
                            </option>
                        ))}
                    </select>

                    <div className="flex justify-end gap-2">
                        <button
                            className="px-4 py-2 border rounded"
                            onClick={() => setShowInteresModal(false)}
                        >
                            Cancelar
                        </button>
                        <button
                            className="px-4 py-2 bg-purple-600 text-white rounded"
                            onClick={guardarInteres}
                        >
                            Guardar
                        </button>
                    </div>
                </Modal>
            )}

            {/* MODAL MATRICULAR DESDE PERFIL */}
            {showMatricular && (
                <Modal onClose={() => setShowMatricular(false)}>
                    <h2 className="text-xl font-semibold mb-4">Matricular usuario</h2>

                    <p className="mb-3 text-sm text-gray-700">
                        Usuario: <strong>{perfil.nombre}</strong>
                    </p>

                    <select
                        className="w-full border p-2 rounded mb-4"
                        value={masterMatricula}
                        onChange={(e) => setMasterMatricula(e.target.value)}
                    >
                        <option value="">Selecciona un máster</option>
                        {masters.map((m) => (
                            <option key={m.idMaster} value={m.idMaster}>
                                {m.nombre} — Ed. {m.edicion}
                            </option>
                        ))}
                    </select>

                    <div className="flex justify-end gap-2">
                        <button
                            className="px-4 py-2 border rounded"
                            onClick={() => setShowMatricular(false)}
                        >
                            Cancelar
                        </button>
                        <button
                            className="px-4 py-2 bg-green-600 text-white rounded"
                            onClick={matricularUsuario}
                        >
                            Confirmar
                        </button>
                    </div>
                </Modal>
            )}

            {/* NUEVO COMENTARIO */}
            <div className= "mt-6 mb-6">
        <textarea
            className="w-full border p-3 rounded mb-2"
            rows={3}
            placeholder="Escribe un comentario…"
            value={nuevoComentario}
            onChange={(e) => setNuevoComentario(e.target.value)}
        />

                <button
                    onClick={enviarComentario}
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                    Guardar comentario
                </button>
            </div>

            {/* LISTADO */}
            {comentarios.length === 0 ? (
                <p className="text-gray-600">No hay comentarios.</p>
            ) : (
                <div className="space-y-3">
                    {comentarios.map((c) => (
                        <div
                            key={c.idComentario}
                            className="border p-4 bg-gray-50 rounded shadow-sm"
                        >
                            <p className="text-sm text-gray-600">
                                {formatFecha(c.fecha)} — <strong>{c.autorNombre}</strong>
                            </p>

                            {/* MODO EDICIÓN */}
                            {editandoComentario === c.idComentario ? (
                                <div className="mt-2">
                            <textarea
                                className="w-full border p-2 rounded mb-2"
                                rows={2}
                                value={textoEditado}
                                onChange={(e) => setTextoEditado(e.target.value)}
                            />

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => guardarEdicion(c.idComentario)}
                                            className="px-3 py-1 bg-green-600 text-white rounded"
                                        >
                                            Guardar
                                        </button>

                                        <button
                                            onClick={cancelarEdicion}
                                            className="px-3 py-1 bg-gray-400 text-white rounded"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <p className="mt-2">{c.comentario}</p>

                                    {/* BOTONES EDITAR/BORRAR */}
                                    <div className="flex gap-3 mt-3">
                                        <button
                                            className="text-blue-600 text-sm"
                                            onClick={() => iniciarEdicion(c)}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            className="text-red-600 text-sm"
                                            onClick={() => eliminarComentario(c.idComentario)}
                                        >
                                            Borrar
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
