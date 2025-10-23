import Categoria from '../models/Categoria.js';
import Precio from '../models/Precio.js';

function admin(req, res) {
    res.render('propiedades/admin', {
        pagina: 'Mis propiedades',
        header: true
    });
}

// ==== Formulario para crear una nueva propiedad ==== //
async function crear(req, res) {
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ]);
    
    res.render('propiedades/crear', {
        pagina: 'Registrar una nueva propiedad',
        header: true,
        categorias,
        precios
    });
}

export {
    admin,
    crear
}