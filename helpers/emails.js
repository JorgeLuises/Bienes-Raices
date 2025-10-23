import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const emailRegistro = async (datos) => {
    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    const { email, nombre, token } = datos

    //Enviar el email
    await transport.sendMail({
        from: 'BienesRaices.com',
        to: email,
        subject: 'Confirma tu cuenta en BienesRaices.com',
        text: 'Confrima tu cuenta en BienesRaices.com',
        html: `<p> Hola ${nombre}, confirma tu cuenta en BienesRaices.com </p>
               <p> Solo da click en el siguiente enlace y tu cuenta quedará confirmada:
               <a href="${process.env.BACKEND_URL}:${process.env.PORT}/auth/confirmacion/${token}"> Confirmar cuenta </a> </p>
               <p>Si tu no creaste esta cuenta, puedes ignorar el mensaje </p>`
    });
}

const emailRecuperarPassword = async (datos) => {
    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    const { email, nombre, token } = datos

    //Enviar el email
    await transport.sendMail({
        from: 'BienesRaices.com',
        to: email,
        subject: 'Recuperar contraseña en BienesRaices.com',
        text: 'Recuperar contraseña en BienesRaices.com',
        html: `<p> Hola ${nombre}, restablece tu contraseña en BienesRaices.com </p>
               <p> Solo da click en el siguiente enlace para recuperar tu contraseña:
               <a href="${process.env.BACKEND_URL}:${process.env.PORT}/auth/olvidePassword/${token}"> Restablecer contraseña </a> </p>
               <p>Si tu no solicitaste recuperar tu contraseña, puedes ignorar el mensaje </p>`
    });
}

export {
    emailRegistro,
    emailRecuperarPassword
}