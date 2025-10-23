import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/userRoutes.js';
import propiedadesRoutes from './routes/propiedadesRoutes.js';
import db from './config/db.js';

const app = express();

dotenv.config({ path: '.env' });

//Conexión a la base de datos
try {
    await db.authenticate();
    db.sync(); //Línea que crea una tabla nueva en caso de no existir en la BD
    console.log('Conectado a la base de datos');
} catch (error) {
    console.error(error);
}

// Habiliatación de un template engine
app.set('view engine', 'pug'); // Que template se ocupa
app.set('views', './views'); //Donde se está ocupando el template
//Habilitar la carpeta public para archivos estaticos
app.use(express.static('public'));

//Habilitar la lectura de los request que manda el usuario
app.use(express.urlencoded({extended: true}));

//Habilitar el csrf
app.use(cookieParser());

//Routing
app.use('/auth', userRoutes);
app.use('/', propiedadesRoutes);

//Conexión del puerto
const port = process.env.PORT;
app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});