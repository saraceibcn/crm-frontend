import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Mail, UserPlus, Filter, ChevronDown, ChevronUp, Download } from "lucide-react";
import Modal from "./Modal";
import FormularioEntidad from "./FormularioEntidad";
import FormUsuarioSistema from "./FormUsuarioSistema";
import Api from "./utils/ApiHelper";
import EditorEmail from "./EditorEmail";
import { getUserRole } from "./utils/auth";
import GestionFirmas from "./GestionFirmas";

export default function ListaUsuarios({ tipo, onVerPerfil }) {
    const rol = getUserRole();

    /* =========================================================
        ESTADO AGRUPADO → Menos renders y más fácil de manejar
    ========================================================== */
    const [data, setData] = useState({
        usuarios: [],
        masters: [],
        ediciones: [],
        atributos: [],
        filtrosDisponibles: [],
    });

    const { usuarios, masters, ediciones, atributos, filtrosDisponibles } = data;

    const [filtro, setFiltro] = useState({});
    const [filtrosAtributos, setFiltrosAtributos] = useState([]);

    const [mostrarFiltros, setMostrarFiltros] = useState(false);
    const [seleccionados, setSeleccionados] = useState([]);

    const [presets, setPresets] = useState([]);
    const [presetSeleccionado, setPresetSeleccionado] = useState(null);

    const [modalEmail, setModalEmail] = useState(false);
    const [modalMatricular, setModalMatricular] = useState(false);
    const [showCrearEntidad, setShowCrearEntidad] = useState(false);
    const [showFormSistema, setShowFormSistema] = useState(false);
    const [usuarioSistemaEditando, setUsuarioSistemaEditando] = useState(null);

    const [firmas, setFirmas] = useState([]);
    const [firmaSeleccionada, setFirmaSeleccionada] = useState(null);

    const [asunto, setAsunto] = useState("");
    const [contenido, setContenido] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [masterMatricula, setMasterMatricula] = useState("");
    const [filtroPublicidad, setFiltroPublicidad] = useState("");
    const [showNuevoAtributo, setShowNuevoAtributo] = useState(false);
    const [nuevoAtributo, setNuevoAtributo] = useState("");
    const [modalFirmas, setModalFirmas] = useState(false);

    const [pagina, setPagina] = useState(1);
    const itemsPerPagina = 10;

    const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

    /* =========================================================
        COLUMNAS VISIBLES
    ========================================================== */
    const [columnasVisibles, setColumnasVisibles] = useState({
        nombre: true,
        mail: true,
        telefono: true,
        estado: true,
        masters: true,
        intereses: true,
    });

    const columnasDisponibles = useMemo(() => {
        const base = [
            { key: "nombre", label: "Nombre" },
            { key: "mail", label: "Email" },
            { key: "telefono", label: "Teléfono" },
            { key: "estado", label: "Estado" },
            { key: "masters", label: "Másters cursando" },
            { key: "intereses", label: "Intereses" },
        ];
        return [...base, ...atributos.map(a => ({ key: a, label: a }))];
    }, [atributos]);

    const columnasFiltradas = useMemo(() => {
        let cols = [...columnasDisponibles];
        if (tipo === "potenciales") cols = cols.filter(c => c.key !== "masters");
        if (tipo === "alumnos") cols = cols.filter(c => c.key !== "intereses");
        if (tipo === "sistema") cols = cols.filter(c => !["masters", "intereses", "telefono"].includes(c.key));
        return cols;
    }, [columnasDisponibles, tipo]);

    const columnasVisiblesFiltradas = useMemo(
        () => columnasFiltradas.filter(c => columnasVisibles[c.key]),
        [columnasFiltradas, columnasVisibles]
    );

    /* =========================================================
        HELPERS → Centraliza lógica repetida
    ========================================================== */
    const prepararFiltros = useCallback(() => {
        const params = {};

        Object.entries(filtro).forEach(([k, v]) => {
            if (v?.activo && v?.valor) params[k] = v.valor;
        });

        filtrosAtributos.forEach(f => {
            if (f.atributo && f.valor) params[f.atributo] = f.valor;
        });

        if (filtroPublicidad !== "") {
            params.publicidad = Number(filtroPublicidad); // ← FIX
        }

        return params;
    }, [filtro, filtrosAtributos, filtroPublicidad]);

    const normalizar = (data, endpoint) => {
        if (!Array.isArray(data)) return [];

        if (endpoint === "/alumnos") {
            return data.map(u => ({
                ...u,
                masters: u.masters || u.master || "—",
                intereses: "—",
                estado: "alumno",
                atributos: u.atributos || {},
            }));
        }

        if (endpoint === "/postulados") {
            return data.map(u => ({
                ...u,
                masters: "—",
                intereses: u.intereses || u.master || "—",
                estado: "postulado",
                atributos: u.atributos || {},
            }));
        }

        if (endpoint === "/users") {
            return data.map(u => ({
                id: u.idUsuarioSistema,
                nombre: u.username,
                mail: "—",
                telefono: "—",
                estado: u.rol,
                masters: "—",
                intereses: "—",
                atributos: {},
                activo: u.activo,
            }));
        }

        return data;
    };

    /* =========================================================
        CARGAR FILTROS
    ========================================================== */
    const cargarFiltros = useCallback(async () => {
        try {
            if (tipo === "sistema") {
                setData(prev => ({
                    ...prev,
                    masters: [],
                    ediciones: [],
                    atributos: [],
                    filtrosDisponibles: [
                        { nombre: "nombre", label: "Nombre", tipo: "texto" }
                    ]
                }));
                return;
            }

            const [mastersData, edicionesData, atributosList] = await Promise.all([
                Api.get("/masters"),
                Api.get("/ediciones"),
                Api.get("/atributos-list")
            ]);

            const baseFiltros = [
                { nombre: "nombre", label: "Nombre", tipo: "texto" },
                { nombre: "mail", label: "Email", tipo: "texto" },
                { nombre: "telefono", label: "Teléfono", tipo: "texto" },
            ];

            if (tipo !== "potenciales") {
                baseFiltros.push(
                    { nombre: "master", label: "Máster cursando", tipo: "select" },
                    { nombre: "edicion", label: "Edición", tipo: "select" }
                );
            }

            if (tipo !== "alumnos") {
                baseFiltros.push({ nombre: "interes_master", label: "Interés en máster", tipo: "select" });
            }

            setData(prev => ({
                ...prev,
                masters: mastersData,
                ediciones: edicionesData,
                atributos: atributosList,
                filtrosDisponibles: baseFiltros,
            }));
        } catch (e) {
            console.error("Error cargando filtros:", e);
        }
    }, [tipo]);

    /* =========================================================
        CARGAR PRESETS
    ========================================================== */
    const cargarPresets = useCallback(async () => {
        try {
            const data = await Api.get(`/presets/?tipo=${tipo}`);
            setPresets(data);
            setPresetSeleccionado(null);
        } catch {
            setPresets([]);
        }
    }, [tipo]);

    /* =========================================================
        CARGAR USUARIOS
    ========================================================== */
    const cargarUsuarios = useCallback(async () => {
        try {
            const filtros = prepararFiltros();

            const endpoint =
                tipo === "potenciales" ? "/postulados" :
                    tipo === "alumnos" ? "/alumnos" :
                        tipo === "sistema" ? "/users" :
                            "/usuarios";

            const qs = new URLSearchParams(filtros).toString();
            const url = qs ? `${endpoint}?${qs}` : endpoint;

            const data = await Api.get(url);
            setData(prev => ({ ...prev, usuarios: normalizar(data, endpoint) }));
        } catch (e) {
            console.error("Error cargando usuarios:", e);
            setData(prev => ({ ...prev, usuarios: [] }));
        }
    }, [tipo, prepararFiltros]);

    /* =========================================================
    EFECTO PRINCIPAL
========================================================== */
    useEffect(() => {
        (async () => {
            setFiltro({});
            setFiltrosAtributos([]);
            setPagina(1);
            setSortConfig({ key: null, direction: null });

            await cargarFiltros();
            await cargarPresets();
        })();
    }, [tipo]);

    useEffect(() => {
        cargarUsuarios();
    }, [filtro, filtrosAtributos, tipo, filtroPublicidad]);

    useEffect(() => {
        if (modalEmail) {
            Api.get("/firmas").then((data) => {
                setFirmas(data);

                const defecto = data.find(f => f.es_defecto === 1);
                setFirmaSeleccionada(defecto ? defecto.idFirma : null);
            });
        }
    }, [modalEmail]);

    /* =========================================================
        FILTROS PRINCIPALES
    ========================================================== */
    const toggleFiltro = useCallback((nombre) => {
        setFiltro(prev => ({
            ...prev,
            [nombre]: {
                activo: !prev[nombre]?.activo,
                valor: prev[nombre]?.valor || "",
            }
        }));
    }, []);

    const cambiarValor = useCallback((nombre, valor) => {
        setFiltro(prev => ({
            ...prev,
            [nombre]: { ...prev[nombre], valor }
        }));
    }, []);

    /* =========================================================
        ORDENAR TABLA
    ========================================================== */
    const ordenar = (key) => {
        setSortConfig(prev => {
            if (prev.key === key) {
                if (prev.direction === "asc") return { key, direction: "desc" };
                if (prev.direction === "desc") return { key: null, direction: null };
            }
            return { key, direction: "asc" };
        });
    };

    const sortedUsuarios = useMemo(() => {
        if (!sortConfig.key || !sortConfig.direction) return usuarios;

        return [...usuarios].sort((a, b) => {
            const A = a[sortConfig.key] ?? a.atributos?.[sortConfig.key] ?? "";
            const B = b[sortConfig.key] ?? b.atributos?.[sortConfig.key] ?? "";
            return sortConfig.direction === "asc"
                ? String(A).localeCompare(String(B))
                : String(B).localeCompare(String(A));
        });
    }, [usuarios, sortConfig]);

    /* =========================================================
        PAGINACIÓN
    ========================================================== */
    const totalPaginas = Math.ceil(sortedUsuarios.length / itemsPerPagina) || 1;
    const inicio = (pagina - 1) * itemsPerPagina;
    const paginaActual = sortedUsuarios.slice(inicio, inicio + itemsPerPagina);

    /* =========================================================
        SELECCIÓN
    ========================================================== */
    const toggleSeleccion = useCallback((id) => {
        setSeleccionados(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    }, []);

    const seleccionarTodos = useCallback(() => {
        const idsTodos = usuarios.map(u => u.id);
        setSeleccionados(idsTodos);
    }, [usuarios]);

    const deseleccionarTodos = useCallback(() => {
        setSeleccionados([]);
    }, []);

    const todosSeleccionados =
        usuarios.length > 0 && seleccionados.length === usuarios.length;


    /* =========================================================
        PRESETS
    ========================================================== */
    const guardarPreset = useCallback(async () => {
        const nombre = prompt("Nombre del preset:");
        if (!nombre) return;

        const preset = {
            nombre,
            tipo,
            filtros: JSON.stringify(filtro),
            filtrosAtributos: JSON.stringify(filtrosAtributos),
        };

        try {
            await Api.post("/presets/", preset);
            await cargarPresets();
            alert("Preset guardado");
        } catch (e) {
            console.error(e);
            alert("Error guardando preset");
        }
    }, [tipo, filtro, filtrosAtributos, cargarPresets]);

    const aplicarPreset = useCallback((preset) => {
        if (!preset) return;
        setPresetSeleccionado(preset.idPreset);

        try {
            const filtrosParsed = JSON.parse(preset.filtros || "{}");
            const filtrosAttrsParsed = JSON.parse(preset.filtrosAtributos || "[]");
            setFiltro(filtrosParsed);
            setFiltrosAtributos(filtrosAttrsParsed);
        } catch {
            console.error("Error parseando preset");
        }
    }, []);

    const eliminarPreset = useCallback(async () => {
        if (!presetSeleccionado) return;
        if (!window.confirm("¿Eliminar este preset?")) return;

        try {
            await Api.delete(`/presets/${presetSeleccionado}/`);
            await cargarPresets();
            setPresetSeleccionado(null);
        } catch (e) {
            alert("Error eliminando preset");
        }
    }, [presetSeleccionado, cargarPresets]);

    /* =========================================================
        EXPORTAR EXCEL
    ========================================================== */
    const exportarExcel = async () => {
        try {
            const payload = {
                tipo,
                filtros: prepararFiltros(),
                filtrosAtributos,
                columnas: columnasVisiblesFiltradas.map(c => c.key).concat(
                    atributos.filter(a => columnasVisibles[a]) // añade dinámicos visibles
                ),
            };

            const blob = await Api.post("/exportar/excel", payload, { responseType: "blob" });

            const url = URL.createObjectURL(new Blob([blob]));
            const a = document.createElement("a");
            a.href = url;
            a.download = "export.xlsx";
            a.click();
        } catch (e) {
            console.error(e);
            alert("Error exportando");
        }
    };


    /*______________
    */

    const guardarAtributo = async () => {
        if (!nuevoAtributo.trim()) {
            alert("Introduce un nombre para el atributo");
            return;
        }

        try {
            await Api.post("/atributos", { nombre: nuevoAtributo.trim() });

            alert("Atributo creado correctamente");

            setNuevoAtributo("");
            setShowNuevoAtributo(false);

            // Recargar atributos dinámicos del filtro
            await cargarFiltros();
        } catch (err) {
            console.error(err);
            alert("Error creando atributo");
        }
    };

    /* =========================================================
        EMAIL
    ========================================================== */
    const enviarEmail = useCallback(async () => {
        if (!asunto.trim() || !contenido.trim()) {
            alert("Rellena asunto y contenido.");
            return;
        }

        const destinatarios = usuarios
            .filter((u) => seleccionados.includes(u.id))
            .map((u) => u.mail)
            .filter((email) => email && email.includes("@"));

        if (!destinatarios.length) {
            alert("No hay destinatarios seleccionados.");
            return;
        }

        setEnviando(true);

        const firmaHtml =
            firmas.find(f => f.idFirma === firmaSeleccionada)?.html || "";

        const contenidoFinal = contenido + firmaHtml;

        try {
            const resp = await Api.post("/enviar-email", {
                asunto,
                contenido: contenidoFinal,
                destinatarios,
            });

            if (resp.error) {
                alert(resp.error || "Error enviando correo");
                return;
            }

            setModalEmail(false);
            setAsunto("");
            setContenido("");
            alert(resp.mensaje || "Correo enviado correctamente.");
        } catch (e) {
            console.error(e);
            alert("Error de red enviando correo");
        } finally {
            setEnviando(false);
        }
    }, [asunto, contenido, usuarios, seleccionados, firmas, firmaSeleccionada]);

    /* =========================================================
        MATRICULAR
    ========================================================== */
    const confirmarMatricular = useCallback(async () => {
        if (!masterMatricula) {
            alert("Selecciona un máster para matricular.");
            return;
        }
        if (!seleccionados.length) {
            alert("No hay usuarios seleccionados.");
            return;
        }

        try {
            const resp = await Api.post("/matricular", {
                ids: seleccionados,
                idMaster: masterMatricula,
            });

            if (resp.error) {
                alert(resp.error || "Error matriculando.");
                return;
            }

            alert(resp.mensaje || "Matriculación completada.");
            setModalMatricular(false);
            setSeleccionados([]);
            cargarUsuarios();
        } catch (e) {
            console.error(e);
            alert("Error de red matriculando.");
        }
    }, [masterMatricula, seleccionados, cargarUsuarios]);

    return (
        <div className="flex gap-8">
            {/* ========== SIDEBAR FILTROS ========== */}
            <aside className="w-80 bg-white shadow border rounded-xl p-6 h-fit">
                <button
                    onClick={() => setMostrarFiltros(!mostrarFiltros)}
                    className="flex items-center justify-between w-full bg-gray-100 p-3 rounded-lg"
                >
                    <span className="font-semibold text-gray-800 flex gap-2">
                        <Filter size={18} /> Filtros
                    </span>
                    {mostrarFiltros ? <ChevronUp /> : <ChevronDown />}
                </button>

                {mostrarFiltros && (
                    <>
                        {/* Filtros principales */}
                        <div className="mt-4">
                            <h3 className="font-semibold text-sm mb-2">
                                Filtros principales
                            </h3>
                            <div className="space-y-3">
                                {filtrosDisponibles.map((f) => (
                                    <div key={f.nombre}>
                                        <label className="flex items-center gap-2 mb-1">
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 accent-blue-600"
                                                checked={filtro[f.nombre]?.activo || false}
                                                onChange={() => toggleFiltro(f.nombre)}
                                            />
                                            <span>{f.label}</span>
                                        </label>

                                        {filtro[f.nombre]?.activo && (
                                            <>
                                                {["master", "interes_master"].includes(f.nombre) && (
                                                    <select
                                                        className="w-full border rounded p-2 text-sm"
                                                        value={filtro[f.nombre]?.valor || ""}
                                                        onChange={(e) =>
                                                            cambiarValor(
                                                                f.nombre,
                                                                e.target.value
                                                            )
                                                        }
                                                        onBlur={cargarUsuarios}
                                                    >
                                                        <option value="">
                                                            Selecciona un máster
                                                        </option>
                                                        {masters.map((m) => (
                                                            <option
                                                                key={m.idMaster}
                                                                value={m.nombre}
                                                            >
                                                                {m.nombre} — Ed. {m.edicion}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}

                                                {f.nombre === "edicion" && (
                                                    <select
                                                        className="w-full border rounded p-2 text-sm"
                                                        value={filtro[f.nombre]?.valor || ""}
                                                        onChange={(e) =>
                                                            cambiarValor(
                                                                f.nombre,
                                                                e.target.value
                                                            )
                                                        }
                                                        onBlur={cargarUsuarios}
                                                    >
                                                        <option value="">
                                                            Selecciona una edición
                                                        </option>
                                                        {ediciones.map((e, idx) => (
                                                            <option key={idx} value={e}>
                                                                {e}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}

                                                {!["master", "interes_master", "edicion"].includes(f.nombre) && (
                                                    <input
                                                        className="w-full border rounded p-2 text-sm"
                                                        value={filtro[f.nombre].valor}
                                                        onChange={(e) =>
                                                            cambiarValor(
                                                                f.nombre,
                                                                e.target.value
                                                            )
                                                        }
                                                        onBlur={cargarUsuarios}
                                                    />
                                                )}
                                            </>
                                        )}

                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="flex items-center gap-2 mb-1">
                                Publicidad
                            </label>

                            <select
                                className="w-full border rounded p-2 text-sm"
                                value={filtroPublicidad}
                                onChange={(e) => {
                                    setFiltroPublicidad(e.target.value);
                                }}
                            >
                                <option value="">Todos</option>
                                <option value="1">Aceptan publicidad</option>
                                <option value="0">No aceptan publicidad</option>
                            </select>
                        </div>

                        {/* Atributos dinámicos */}
                        {tipo !== "sistema" && (
                            <>
                                <div className="mt-6 border-t pt-4">
                                    <h3 className="font-semibold text-sm mb-2 flex justify-between items-center">
                                        Atributos dinámicos

                                        <button
                                            className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700"
                                            onClick={() => setShowNuevoAtributo(true)}
                                        >
                                            + Añadir
                                        </button>
                                    </h3>

                                    <div className="space-y-3 max-h-64 overflow-auto pr-1">
                                        {atributos.map((nombreAttr) => (
                                            <div key={nombreAttr}>
                                                <label className="flex items-center gap-2 mb-1 text-sm">
                                                    <input
                                                        type="checkbox"
                                                        className="w-4 h-4 accent-blue-600"
                                                        checked={filtro[nombreAttr]?.activo || false}
                                                        onChange={() =>
                                                            toggleFiltro(nombreAttr)
                                                        }
                                                    />
                                                    <span>{nombreAttr}</span>
                                                </label>
                                                {filtro[nombreAttr]?.activo && (
                                                    <input
                                                        className="w-full border rounded p-2 text-sm"
                                                        value={filtro[nombreAttr].valor}
                                                        onChange={(e) =>
                                                            cambiarValor(
                                                                nombreAttr,
                                                                e.target.value
                                                            )
                                                        }
                                                        onBlur={cargarUsuarios}
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Filtros adicionales por atributo */}
                                <div className="mt-6 border-t pt-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-semibold text-sm">
                                            Filtros extra por atributo
                                        </h3>
                                        <button
                                            type="button"
                                            className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700"
                                            onClick={() =>
                                                setFiltrosAtributos((prev) => [
                                                    ...prev,
                                                    {
                                                        id: Date.now(),
                                                        atributo: "",
                                                        valor: "",
                                                    },
                                                ])
                                            }
                                        >
                                            + Añadir
                                        </button>
                                    </div>

                                    <div className="space-y-3 mt-2">
                                        {filtrosAtributos.map((f) => (
                                            <div
                                                key={f.id}
                                                className="flex gap-2 items-center"
                                            >
                                                <select
                                                    className="flex-1 border rounded p-2 text-sm"
                                                    value={f.atributo}
                                                    onChange={(e) => {
                                                        const atributo =
                                                            e.target.value;
                                                        setFiltrosAtributos((prev) =>
                                                            prev.map((item) =>
                                                                item.id === f.id
                                                                    ? { ...item, atributo }
                                                                    : item
                                                            )
                                                        );
                                                    }}
                                                >
                                                    <option value="">Atributo</option>
                                                    {atributos.map((nombreAttr) => (
                                                        <option
                                                            key={nombreAttr}
                                                            value={nombreAttr}
                                                        >
                                                            {nombreAttr}
                                                        </option>
                                                    ))}
                                                </select>

                                                <input
                                                    className="flex-1 border rounded p-2 text-sm"
                                                    placeholder="Valor"
                                                    value={f.valor}
                                                    onChange={(e) => {
                                                        const valor = e.target.value;
                                                        setFiltrosAtributos((prev) =>
                                                            prev.map((item) =>
                                                                item.id === f.id
                                                                    ? { ...item, valor }
                                                                    : item
                                                            )
                                                        );
                                                    }}
                                                    onBlur={cargarUsuarios}
                                                />

                                                <button
                                                    type="button"
                                                    className="text-xs text-red-500"
                                                    onClick={() =>
                                                        setFiltrosAtributos((prev) =>
                                                            prev.filter(
                                                                (item) => item.id !== f.id
                                                            )
                                                        )
                                                    }
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </>
                )}

                {/* ===================== PRESETS ===================== */}
                <div className="mt-6 border-t pt-4">
                    <h3 className="font-semibold text-sm mb-2">
                        ⭐ Presets de filtros
                    </h3>

                    <button
                        className="w-full bg-blue-200 text-blue-900 py-1 px-2 rounded mb-2 text-sm"
                        onClick={guardarPreset}
                    >
                        Guardar preset actual
                    </button>

                    <select
                        className="w-full border rounded p-2 text-sm mb-2"
                        value={presetSeleccionado || ""}
                        onChange={(e) => {
                            const seleccionado = presets.find(
                                (p) => p.idPreset === Number(e.target.value)
                            );
                            aplicarPreset(seleccionado);
                        }}
                    >
                        <option value="">Selecciona un preset</option>
                        {presets
                            .filter((p) => p.tipo === tipo)
                            .map((p) => (
                                <option key={p.idPreset} value={p.idPreset}>
                                    {p.nombre}
                                </option>
                            ))}
                    </select>

                    <button
                        className="w-full bg-red-200 text-red-900 py-1 px-2 rounded text-sm disabled:opacity-40"
                        disabled={!presetSeleccionado}
                        onClick={eliminarPreset}
                    >
                        Eliminar preset
                    </button>
                </div>

                {/* Columnas */}
                <div className="mt-6 border-t pt-4">
                    <h3 className="font-semibold mb-2 text-sm">Columnas</h3>
                    <div className="space-y-1 max-h-64 overflow-auto pr-1 text-sm">
                        {columnasFiltradas.map((col) => (
                            <label
                                key={col.key}
                                className="flex items-center gap-2"
                            >
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 accent-blue-600"
                                    checked={!!columnasVisibles[col.key]}
                                    disabled={col.key === "nombre"}
                                    onChange={() =>
                                        setColumnasVisibles((prev) => ({
                                            ...prev,
                                            [col.key]: !prev[col.key],
                                        }))
                                    }
                                />
                                <span>{col.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <button
                    onClick={exportarExcel}
                    disabled={tipo === "sistema"}
                    className="w-full mt-4 bg-yellow-500 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                    <Download size={18} /> Exportar Excel
                </button>

                {rol === "admin" && (
                    <button
                        onClick={() => {
                            if (tipo === "sistema") {
                                setUsuarioSistemaEditando(null);
                                setShowFormSistema(true);
                            } else {
                                setShowCrearEntidad(true);
                            }
                        }}
                        className="w-full mt-4 bg-blue-600 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 text-sm"
                    >
                        <UserPlus size={18} /> Crear
                    </button>
                )}
            </aside>

            {/* ========== TABLA PRINCIPAL ========== */}
            <section className="flex-1">
                {/* Acciones superior */}
                <div className="flex flex-wrap gap-3 mb-4 items-center">
                    <div className="text-sm text-gray-600">
                        {seleccionados.length > 0
                            ? `${seleccionados.length} seleccionados`
                            : "0 seleccionados"}
                    </div>

                    <button
                        disabled={!seleccionados.length || tipo === "sistema"}
                        onClick={() => setModalEmail(true)}
                        className="px-4 py-2 bg-white border rounded-lg shadow-sm flex items-center gap-2 disabled:opacity-40 text-sm"
                    >
                        <Mail size={18} /> Enviar Email
                    </button>
                    {rol === "admin" && (
                        <button
                            onClick={() => setModalFirmas(true)}
                            className="px-4 py-2 bg-gray-200 border rounded-lg shadow-sm text-sm"
                        >
                            Gestionar firmas
                        </button>
                    )}

                    {rol === "admin" && tipo === "potenciales" && (
                        <button
                            disabled={!seleccionados.length}
                            onClick={() => setModalMatricular(true)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg shadow-sm flex items-center gap-2 disabled:opacity-40 text-sm"
                        >
                            <UserPlus size={18} /> Matricular
                        </button>
                    )}
                </div>

                {/* Tabla */}
                <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                    <table className="min-w-full">
                        <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="w-10 px-4 py-2 text-center">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 accent-blue-600"
                                    checked={todosSeleccionados}
                                    onChange={(e) => {
                                        e.target.checked
                                            ? seleccionarTodos()
                                            : deseleccionarTodos();
                                    }}
                                />
                            </th>

                            {columnasVisiblesFiltradas.map((col) => (
                                <th
                                    key={col.key}
                                    onClick={() => ordenar(col.key)}
                                    className="px-4 py-2 text-sm font-semibold cursor-pointer"
                                >
                                    {col.label}
                                    {sortConfig.key === col.key && (
                                        sortConfig.direction === "asc" ? " ▲" : " ▼"
                                    )}
                                </th>
                            ))}
                        </tr>
                        </thead>

                        <tbody>
                        {paginaActual.map((u) => (
                            <tr
                                key={u.id}
                                className="border-t hover:bg-gray-50 cursor-pointer"
                                onClick={() => {
                                    if (tipo === "sistema") {
                                        setUsuarioSistemaEditando(u);
                                        setShowFormSistema(true);
                                    } else {
                                        onVerPerfil(u);
                                    }
                                }}
                            >
                                <td
                                    className="px-4 py-2 text-center"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 accent-blue-600"
                                        checked={seleccionados.includes(u.id)}
                                        onChange={() =>
                                            toggleSeleccion(u.id)
                                        }
                                    />
                                </td>

                                {columnasVisiblesFiltradas.map((col) => {
                                    let value = "—";

                                    if (col.key === "masters") {
                                        value = u.masters || "—";
                                    } else if (col.key === "intereses") {
                                        value = u.intereses || "—";
                                    } else if (col.key === "telefono") {
                                        value = u.telefono || "—";
                                    } else if (atributos.includes(col.key)) {
                                        value = (u.atributos && u.atributos[col.key]) || "—";
                                    } else {
                                        value = u[col.key] ?? "—";
                                    }

                                    return (
                                        <td
                                            key={col.key}
                                            className="px-4 py-2 text-sm text-center"
                                        >
                                            {value}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}

                        {paginaActual.length === 0 && (
                            <tr>
                                <td
                                    colSpan={1 + columnasVisiblesFiltradas.length}
                                    className="px-4 py-6 text-center text-gray-500 text-sm"
                                >
                                    No hay resultados con los filtros actuales.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                <div className="flex items-center justify-between mt-4 text-sm">
                    <span className="text-gray-600">
                        Mostrando{" "}
                        {sortedUsuarios.length ? inicio + 1 : 0} –{" "}
                        {Math.min(
                            inicio + itemsPerPagina,
                            sortedUsuarios.length
                        )}{" "}
                        de {sortedUsuarios.length}
                    </span>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setPagina((p) => p - 1)}
                            disabled={pagina === 1}
                            className="px-4 py-2 rounded bg-gray-200 disabled:opacity-40"
                        >
                            Anterior
                        </button>

                        <button
                            onClick={() => setPagina((p) => p + 1)}
                            disabled={pagina === totalPaginas}
                            className="px-4 py-2 rounded bg-gray-200 disabled:opacity-40"
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </section>

            {/* MODAL CREAR ENTIDAD */}
            {showCrearEntidad && rol === "admin" && tipo !== "sistema" && (
                <FormularioEntidad
                    tipo={tipo}
                    onClose={() => setShowCrearEntidad(false)}
                    onCreado={cargarUsuarios}
                />
            )}

            {/* MODAL CREAR / EDITAR USUARIO SISTEMA */}
            {showFormSistema && rol === "admin" && tipo === "sistema" && (
                <FormUsuarioSistema
                    usuario={usuarioSistemaEditando}
                    onSubmit={async (datos) => {
                        try {
                            if (usuarioSistemaEditando) {
                                await Api.put(
                                    `/users/${usuarioSistemaEditando.id}`,
                                    datos
                                );
                            } else {
                                await Api.post("/users", datos);
                            }
                            setShowFormSistema(false);
                            setUsuarioSistemaEditando(null);
                            cargarUsuarios();
                        } catch (e) {
                            console.error(
                                "Error guardando usuario del sistema:",
                                e
                            );
                            alert("Error guardando usuario del sistema");
                        }
                    }}
                    onClose={() => {
                        setShowFormSistema(false);
                        setUsuarioSistemaEditando(null);
                    }}
                />
            )}

            {/* MODAL EMAIL */}
            {modalEmail && (
                <Modal onClose={() => setModalEmail(false)}>
                    <h2 className="text-xl font-semibold mb-4">
                        Enviar Correo
                    </h2>

                    <p className="mb-2 text-sm text-gray-600">
                        Destinatarios: {seleccionados.length}
                    </p>

                    <input
                        placeholder="Asunto"
                        className="w-full border p-2 rounded mb-3 text-sm"
                        value={asunto}
                        onChange={(e) => setAsunto(e.target.value)}
                    />
                    <label className="block text-sm font-medium mb-1">
                        Firma
                    </label>

                    <select
                        className="w-full border rounded p-2 text-sm mb-3"
                        value={firmaSeleccionada || ""}
                        onChange={(e) => setFirmaSeleccionada(Number(e.target.value))}
                    >
                        <option value="">Sin firma</option>

                        {firmas.map(f => (
                            <option key={f.idFirma} value={f.idFirma}>
                                {f.nombre}
                            </option>
                        ))}
                    </select>
                    <EditorEmail
                        value={contenido}
                        onChange={setContenido}
                    />


                    <div className="flex justify-end gap-2">
                        <button
                            className="px-4 py-2 border rounded text-sm"
                            onClick={() => setModalEmail(false)}
                        >
                            Cancelar
                        </button>

                        <button
                            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50 text-sm"
                            onClick={enviarEmail}
                            disabled={enviando}
                        >
                            {enviando ? "Enviando..." : "Enviar"}
                        </button>
                    </div>
                </Modal>
            )}

            {/* MODAL MATRICULAR MASIVO */}
            {modalMatricular && rol === "admin" && tipo === "potenciales" && (
                <Modal onClose={() => setModalMatricular(false)}>
                    <h2 className="text-xl font-semibold mb-4">
                        Confirmar matriculación
                    </h2>

                    <p className="mb-4">
                        ¿Deseas matricular a{" "}
                        <strong>{seleccionados.length}</strong> potenciales?
                    </p>

                    <div className="mb-4">
                        <label className="font-semibold block mb-1 text-sm">
                            Máster
                        </label>
                        <select
                            className="w-full border rounded p-2 text-sm"
                            value={masterMatricula}
                            onChange={(e) => setMasterMatricula(e.target.value)}
                        >
                            <option value="">Selecciona un máster</option>
                            {masters.map((m) => (
                                <option
                                    key={m.idMaster}
                                    value={m.idMaster}
                                >
                                    {m.nombre} — Ed. {m.edicion}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            className="px-4 py-2 border rounded text-sm"
                            onClick={() => setModalMatricular(false)}
                        >
                            Cancelar
                        </button>

                        <button
                            className="px-4 py-2 bg-green-600 text-white rounded text-sm"
                            onClick={confirmarMatricular}
                        >
                            Confirmar
                        </button>
                    </div>
                </Modal>
            )}
            {/* MODAL NUEVO ATRIBUTO */}
            {showNuevoAtributo && (
                <Modal onClose={() => setShowNuevoAtributo(false)}>
                    <h2 className="text-lg font-semibold mb-4">Nuevo atributo</h2>

                    <input
                        type="text"
                        placeholder="Nombre del atributo"
                        className="w-full border p-2 rounded mb-4"
                        value={nuevoAtributo}
                        onChange={(e) => setNuevoAtributo(e.target.value)}
                    />

                    <div className="flex justify-end gap-2">
                        <button
                            className="px-4 py-2 border rounded"
                            onClick={() => setShowNuevoAtributo(false)}
                        >
                            Cancelar
                        </button>

                        <button
                            className="px-4 py-2 bg-blue-600 text-white rounded"
                            onClick={guardarAtributo}
                        >
                            Guardar
                        </button>
                    </div>
                </Modal>
            )}
            {/* MODAL GESTIÓN DE FIRMAS */}
            {modalFirmas && rol === "admin" && (
                <Modal onClose={() => setModalFirmas(false)}>
                    <GestionFirmas />
                </Modal>
            )}


        </div>
    );
}
