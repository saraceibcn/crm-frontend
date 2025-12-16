export function mergeDynamicAttributes(usuarios, columns) {
    return usuarios.map((u) => {
        const merged = { ...u };

        columns.forEach((c) => {
            if (!(c.key in merged)) {
                // Atributs dinàmics -> provenen del diccionari "atributos"
                if (u.atributos && u.atributos[c.key] !== undefined) {
                    merged[c.key] = u.atributos[c.key];
                } else {
                    merged[c.key] = ""; // cel·la buida
                }
            }
        });

        return merged;
    });
}
