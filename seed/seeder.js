import { exit } from 'node:process';
import db from '../config/db.js';
import categorias from './categorias.js';
import precios from './precios.js';
import { Precio, Categoria, Propiedad, Usuario} from '../models/index.js';

async function importarDatos() {
    try {
        //Autenticar la conexión a la base de datos
        await db.authenticate();

        //Generar las tablas en la base de datos
        await db.sync({ force: true });

        //Insertamos los datos
        await Promise.all([
            Categoria.bulkCreate(categorias),
            Precio.bulkCreate(precios)
        ]);

        console.log('Datos importados correctamente');
        exit() //Terminamos el proceso en la base de datos demanera correcta
    } catch (error) {
        console.error(error);
        exit(1); //Terminamos el proceso en la base de datos marcando un error en el proceso con un 1
    }
}

async function eliminarDatos() {
    try {
        await db.authenticate();
        
        // Desactivar verificaciones de foreign keys
        await db.query('SET FOREIGN_KEY_CHECKS = 0');
        
        // Ahora sí podemos truncar en cualquier orden
        await Propiedad.destroy({ where: {}, truncate: true });
        await Categoria.destroy({ where: {}, truncate: true });
        await Precio.destroy({ where: {}, truncate: true });
        // await Usuario.destroy({ where: {}, truncate: true }); // Si también quieres eliminar usuarios
        
        // Reactivar verificaciones de foreign keys
        await db.query('SET FOREIGN_KEY_CHECKS = 1');
        
        console.log('✅ Datos eliminados correctamente');
        exit();
    } catch (error) {
        console.error('❌ Error al eliminar datos:', error);
        // Asegurarse de reactivar foreign keys incluso si hay error
        await db.query('SET FOREIGN_KEY_CHECKS = 1');
        exit(1);
    }
}

if (process.argv[2] === "-i") {
    importarDatos();
} else if (process.argv[2] === "-e") {
    eliminarDatos();
}