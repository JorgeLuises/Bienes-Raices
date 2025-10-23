import express from 'express';
import { admin, crear } from '../controllers/propiedadesControllers.js';

const router = express.Router();

router.get('/misPropiedades', admin);
router.get('/propiedades/crear', crear);

export default router;