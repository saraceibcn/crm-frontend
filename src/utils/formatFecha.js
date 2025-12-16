export const formatFecha = (fechaStr) => {
    if (!fechaStr) return "Fecha no disponible";
    const d = new Date(fechaStr);
    if (isNaN(d.getTime())) return "Fecha no válida";
    return d.toLocaleString("es-ES");
};
