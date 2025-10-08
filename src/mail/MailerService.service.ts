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

  // Método genérico para enviar qualquer e-mail
async sendMail(options: { to: string; subject: string; text?: string; html?: string }) {
    return this.transporter.sendMail({
        from: `Novo desafio!<${process.env.EMAIL}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html || `<p>${options.text}</p>`,
    });
}


  async sendRegistrationLink(emailDestinatario: string, empresaName: string, link: string) {

    const mailOptions = {
      from: `${empresaName} <${process.env.EMAIL}>`,
      to: emailDestinatario,
      subject: 'Convite para se registrar',
      html: `
        <center>
          <h2>Olá!</h2>
          <p>Você foi convidado(a) a se registrar na nossa plataforma.</p>
          <a href="${link}"
             style="display:inline-block;padding:10px 20px;
                    background:#007bff;color:#fff;
                    text-decoration:none;border-radius:5px">
             Registrar-se
          </a>
          <a href="${link}"></a>
        </center>
      `,
    };

    return this.transporter.sendMail(mailOptions);
  }
}