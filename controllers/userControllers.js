import { check, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import Usuario from '../models/Usuario.js';
import { generarId, generarJWT } from '../helpers/tokens.js';
import { emailRegistro, emailRecuperarPassword } from '../helpers/emails.js';

// =========== Login de cuenta ============ //
function formularioLogin(req, res) {
    res.render('auth/login', {
        pagina: 'login'
    });
}

async function autenticar(req, res) {
    // Validación de los dato
    await check('email').isEmail().withMessage('Está no es una dirección de correo valida').run(req);
    await check('password').notEmpty().withMessage('Tu contraseña debe ser escrita').run(req);

    let resultado = validationResult(req);

    //Verificar que no exista errores, si existen mostrarlos
    if (!resultado.isEmpty()) {
        return res.render('auth/login', {
            pagina: 'Iniciar sesión',
            errores: resultado.array(),
            usuario: {
                email: req.body.email
            }
        });
    }

    //Verificar si el usuario existe
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({where: {email}});

    if (!usuario) {
        return res.render('auth/login', {
            pagina: 'Iniciar sesión',
            errores: [{msg: 'El usuario no existe'}],
            usuario: {
                email: req.body.email
            }
        });
    }

    //Verificar si el usuario está confirmado
    if (!usuario.confirmado) {
        return res.render('auth/login', {
            pagina: 'Iniciar sesión',
            errores: [{msg: 'Tu cuenta no ha sido confirmada'}],
            usuario: {
                email: req.body.email
            }
        });
    }

    //Verificar el password
    if(!usuario.verificarPassword(password)) {
        return res.render('auth/login', {
            pagina: 'Iniciar sesión',
            errores: [{msg: 'El password es incorrecto'}],
            usuario: {
                email: req.body.email
            }
        });
    }

    //Autenticar el usuario
    const token = generarJWT(usuario.id);
    return res.cookie('_token', token, {
        httpOnly: true,
        // secure: true,
        //sameSite: true
    }).redirect('/misPropiedades');
}

// =========== Restablecer la contraseña del usuario ========= //
function formularioOlvidePassword(req, res) {
    res.render('auth/olvidePassword', {
        pagina: 'Recuperar contraseña'
    });
}

async function resetPassword(req, res) {
    //Validación
    await check('email').isEmail().withMessage('Está no es una dirección de correo valida').run(req);

    let resultado = validationResult(req);

    //Verificar que no exista errores, si existen mostrarlos
    if (!resultado.isEmpty()) {
        return res.render('auth/olvidePassword', {
            pagina: 'Recuperar contraseña',
            errores: resultado.array(),
        });
    }

    //Buscar al usuario
    const usuario = await Usuario.findOne({where: {email: req.body.email}})
    if (!usuario) {
        return res.render('auth/olvidePassword', {
            pagina: 'Recuperar contraseña',
            errores: [{msg: 'El correo proporcionado no existe o es incorrecto, intenta nuevamente'}]
        })
    }

    //Generar nuevo token y enviar email
    usuario.token = generarId();
    await usuario.save();

    emailRecuperarPassword({
        nombre: usuario.nombre,
        email: usuario.email,
        token: usuario.token
    });

    //Mostrar mensaje de confirmación
    res.render('templates/mensaje', {
        pagina: 'Constraseña recuperada',
        mensaje: 'Hemos enviado un correo para la recuperación de tu contraseña'
    });
}

async function comprobarToken(req, res) {
    const { token } = req.params;

    const usuario = await Usuario.findOne({where: {token}});
    if (!usuario) {
        return res.render('auth/confirmarCuenta', {
            pagina: 'Restablece tu contraseña',
            error: true,
            mensaje: 'Hubo un error al validar tu información, intenta nuevamente'
        });
    }

    res.render('auth/resetPassword', {
        pagina: 'Restablece tu contraseña',
    });
}

async function nuevoPassword(req, res) {
    //Validar password
    await check('password').isLength({ min: 6 }).withMessage('Tu contraseña debe de contener al menos 6 caracteres').run(req);
    let resultado = validationResult(req);

    if (!resultado.isEmpty()) {
        return res.render('auth/resetPassword', {
            pagina: 'Restablece tu contraseña',
            errores: resultado.array()
        });
    }

    //Identificar quien hace el cambio
    const usuario = await Usuario.findOne({where: {token: req.params.token}});

    //Hasear el password
    const salt = await bcrypt.genSalt(10);
    usuario.password = await bcrypt.hash(req.body.password, salt);
    usuario.token = null;
    await usuario.save();

    //Dirigira login al usuario
    res.render('auth/confirmarCuenta', {
        pagina: 'Contraseña restablecida',
        mensaje: 'Tu contraseña ha sido cambiada correctamente'
    });
}

// =========== REGISTRO DE UN NUEVO USUARIO ======== //
function formularioRegistro(req, res) {
    res.render('auth/registro', {
        pagina: 'Crear cuenta'
    });
}

async function registrarUsuario(req, res) {
    //Validación
    await check('nombre').notEmpty().withMessage('El nombre no puede ir vacío').run(req);
    await check('email').isEmail().withMessage('Está no es una dirección de correo valida').run(req);
    await check('password').isLength({ min: 6 }).withMessage('Tu contraseña debe de contener al menos 6 caracteres').run(req);
    await check('repite_password').equals(req.body.password).withMessage('Tus contraseñas no son iguales').run(req);

    let resultado = validationResult(req);

    //Verificar que no exista errores, si existen mostrarlos
    if (!resultado.isEmpty()) {
        return res.render('auth/registro', {
            pagina: 'Crear cuenta',
            errores: resultado.array(),
            usuario: {
                nombre: req.body.nombre,
                email: req.body.email,
            }
        });
    }

    //Verificar que el usuario no este en la bd
    const existeUsuario = await Usuario.findOne({ where: { email: req.body.email } });
    if (existeUsuario) {
        return res.render('auth/registro', {
            pagina: 'Crear cuenta',
            errores: [{ msg: 'El email ya está registrado' }],
            usuario: {
                nombre: req.body.nombre,
                email: req.body.email
            }
        });
    }

    //Creación del nuevo usuario
    const nuevoUsuario = await Usuario.create({
        nombre: req.body.nombre,
        email: req.body.email,
        password: req.body.password,
        token: generarId()
    });

    //Enviar email de confirmación
    emailRegistro({
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        token: nuevoUsuario.token
    });

    //Mostrar mensaje de confirmación
    res.render('templates/mensaje', {
        pagina: 'Cuenta creada correctamente',
        mensaje: 'Hemos enviado un correo de confirmación de cuenta a tu correo, presiona el enlace y verifica la cuenta'
    });
}

//Función para la confirmación de cuenta
async function confirmacion(req, res) {
    const { token } = req.params

    const usuario = await Usuario.findOne({ where: { token } });

    if (!usuario) {
        return res.render('auth/confirmarCuenta', {
            pagina: 'Error al confirmar tu cuneta',
            error: true,
            mensaje: 'Hubo un error al confirmar la cuenta, intenta nuevamente la confirmación'
        });
    }

    usuario.token = null;
    usuario.confirmado = true;
    await usuario.save();

    res.render('auth/confirmarCuenta', {
        pagina: 'Confirmación de cuenta',
        mensaje: 'Cuenta confirmada exitosamente'
    });
}

export {
    formularioLogin,
    formularioOlvidePassword,
    formularioRegistro,
    registrarUsuario,
    confirmacion,
    resetPassword,
    comprobarToken,
    nuevoPassword,
    autenticar
}