import express from 'express';
import { formularioLogin, formularioOlvidePassword, formularioRegistro, registrarUsuario, confirmacion, resetPassword,
        comprobarToken, nuevoPassword, autenticar } from '../controllers/userControllers.js'
const router = express.Router();

router.get('/registro', formularioRegistro);
router.post('/registrar', registrarUsuario);

router.get('/confirmacion/:token', confirmacion);

router.get('/olvidePassword', formularioOlvidePassword);
router.post('/olvidePassword', resetPassword);
router.get('/olvidePassword/:token', comprobarToken);
router.post('/olvidePassword/:token', nuevoPassword);

router.get('/login', formularioLogin);
router.post('/login', autenticar);

export default router;