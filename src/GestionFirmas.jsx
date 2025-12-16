import { useEffect, useState } from "react";
import Api from "./utils/ApiHelper";
import EditorEmail from "./EditorEmail";

export default function GestionFirmas() {
    const [firmas, setFirmas] = useState([]);
    const [nombre, setNombre] = useState("");
    const [html, setHtml] = useState("");
    const [esDefecto, setEsDefecto] = useState(false);

    // Cargar firmas existentes
    useEffect(() => {
        Api.get("/firmas").then(setFirmas);
    }, []);

    // Guardar firma
    const guardarFirma = async () => {
        if (!nombre.trim() || !html.trim()) {
            alert("Nombre y contenido obligatorios");
            return;
        }

        await Api.post("/firmas", {
            nombre,
            html,
            es_defecto: esDefecto ? 1 : 0,
        });

        setNombre("");
        setHtml("");
        setEsDefecto(false);

        const data = await Api.get("/firmas");
        setFirmas(data);
    };

    // Eliminar firma
    const eliminarFirma = async (idFirma) => {
        if (!window.confirm("¿Eliminar esta firma?")) return;

        await Api.delete(`/firmas/${idFirma}`);
        const data = await Api.get("/firmas");
        setFirmas(data);
    };

    return (
        <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-semibold mb-6">
                Gestión de firmas de email
            </h1>

            {/* Crear firma */}
            <h2 className="text-lg font-semibold mb-2">Nueva firma</h2>

            <input
                className="w-full border rounded p-2 mb-2"
                placeholder="Nombre de la firma"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
            />

            <label className="flex items-center gap-2 mb-3 text-sm">
                <input
                    type="checkbox"
                    checked={esDefecto}
                    onChange={(e) => setEsDefecto(e.target.checked)}
                />
                Firma por defecto
            </label>

            <EditorEmail value={html} onChange={setHtml} />

            <button
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
                onClick={guardarFirma}
            >
                Guardar firma
            </button>

            {/* Listado */}
            <h2 className="text-lg font-semibold mt-8 mb-3">
                Firmas existentes
            </h2>

            <ul className="space-y-3">
                {firmas.map((f) => (
                    <li
                        key={f.idFirma}
                        className="border rounded p-3 flex justify-between items-center"
                    >
                        <div>
                            <strong>{f.nombre}</strong>
                            {f.es_defecto === 1 && (
                                <span className="ml-2 text-xs bg-green-100 px-2 rounded">
                                    Por defecto
                                </span>
                            )}
                        </div>

                        <button
                            className="text-red-600 text-sm"
                            onClick={() => eliminarFirma(f.idFirma)}
                        >
                            Eliminar
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
