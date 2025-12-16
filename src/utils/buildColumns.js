export function buildColumns(usuarios) {
    if (!Array.isArray(usuarios) || usuarios.length === 0) return [];

    const colsBase = [
        { key: "nombre", label: "Nombre" },
        { key: "mail", label: "Email" },
        { key: "telefono", label: "Teléfono" },
        { key: "estado", label: "Estado" },
        { key: "master", label: "Máster" },
    ];

    // 🔥 Generem llista d'atributs dinàmics trobats als usuaris
    const atributosDinamicos = new Set();

    usuarios.forEach((u) => {
        if (u.atributos) {
            Object.keys(u.atributos).forEach((attr) => atributosDinamicos.add(attr));
        }
    });

    const colsAtributos = [...atributosDinamicos].map((attr) => ({
        key: attr,
        label: attr,
    }));

    return [...colsBase, ...colsAtributos];
}
