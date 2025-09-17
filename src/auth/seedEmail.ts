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

  async sendRegistrationLink(emailDestinatario: string) {
    const registerUrl = `${process.env.APP_URL}/register`; // rota geral do cadastro

    const mailOptions = {
      from: `"Minha App" <${process.env.EMAIL}>`,
      to: emailDestinatario,
      subject: 'Convite para se registrar',
      html: `
        <center>
          <h2>Olá!</h2>
          <p>Você foi convidado(a) a se registrar na nossa plataforma.</p>
          <a href="${registerUrl}"
             style="display:inline-block;padding:10px 20px;
                    background:#007bff;color:#fff;
                    text-decoration:none;border-radius:5px">
             Registrar-se
          </a>
          <p>Ou copie e cole este link no navegador: ${registerUrl}</p>
        </center>
      `,
    };

    return this.transporter.sendMail(mailOptions);
  }
}
