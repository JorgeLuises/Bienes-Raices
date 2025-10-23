import { Sequelize } from "sequelize";
import dotenv from 'dotenv';

dotenv.config({path: '.env'});

const db = new Sequelize(process.env.BD_NOMBRE, process.env.BD_USER, process.env.BD_PASS, {
    host: process.env.BD_HOST,
    port: 3306,
    dialect: "mysql",
    define: {
        timestamps: true
    },
    pool: {
        max: 5, //maximo de conexiones a la bd
        min: 0, //minímo de conexiones a la bd
        acquire: 30000, //Tiempo para conectar a la bd
        idle: 10000 //Tiempo para finalizar la conexión a la bd
    }
});

export default db;