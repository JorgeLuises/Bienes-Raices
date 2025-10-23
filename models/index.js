import Propiedad from "./Propiedad.js";
import Categoria from "./Categoria.js";
import Precio from "./Precio.js";
import Usuario from "./Usuario.js";

// ======== Relaciones 1:1 ======== //
//Precio.hasOne(Propiedad);
Propiedad.belongsTo(Precio, { foreignKey: 'idPrecio' });

export {
    Propiedad,
    Categoria,
    Precio,
    Usuario
}