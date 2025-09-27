// import { Injectable } from '@nestjs/common';
// import * as nodemailer from 'nodemailer';

// @Injectable()
// export class MailerService {
//   private transporter;

//   constructor() {
//     this.transporter = nodemailer.createTransport({
//       host: 'smtp.gmail.com',
//       port: 465,
//       secure: true,
//       auth: {
//         user: process.env.EMAIL,
//         pass: process.env.SENHA,
//       },
//     });
//   }

//   async sendRegistrationLink(emailDestinatario: string, empresaName:string) {

//     const mailOptions = {
//       from: `${empresaName} <${process.env.EMAIL}>`,
//       to: emailDestinatario,
//       subject: 'Convite para se registrar',
//       html: `
//         <center>
//           <h2>Olá!</h2>
//           <p>Você foi convidado(a) a se registrar na nossa plataforma.</p>
//           <a href="http://localhost:3001/api#/auth/AuthController_register"
//              style="display:inline-block;padding:10px 20px;
//                     background:#007bff;color:#fff;
//                     text-decoration:none;border-radius:5px">
//              Registrar-se
//           </a>
//           <p>Ou copie e cole este link no navegador: http://localhost:3001/api#/auth/AuthController_register</p>
//         </center>
//       `,
//     };

//     return this.transporter.sendMail(mailOptions);
//   }
// }
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL,
        pass: process.env.SENHA,
      },
    });
  }

  async sendRegistrationLink(emailDestinatario: string, empresaName: string, token: string) {
    // Monta link completo usando APP_URL do .env
    const inviteLink = `${process.env.APP_URL}/register?token=${token}`;

    const mailOptions = {
      from: `${empresaName} <${process.env.EMAIL}>`,
      to: emailDestinatario,
      subject: 'Convite para se registrar',
      html: `
        <center>
          <h2>Olá!</h2>
          <p>Você foi convidado(a) a se registrar na nossa plataforma.</p>
          <a href="${inviteLink}"
             style="display:inline-block;padding:10px 20px;
                    background:#007bff;color:#fff;
                    text-decoration:none;border-radius:5px">
             Registrar-se
          </a>
          <p>Ou copie e cole este link no navegador: ${inviteLink}</p>
        </center>
      `,
    };

    return this.transporter.sendMail(mailOptions);
  }
}
