 import { injacable, Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';import { use } from 'passport';
(


@Injectabl()
export class MailService {
    private transporter;


    constructor() {
        this.transporter = nodemailer.createTransport({
            host: 'smtp.example.com',   
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL,
                pass: process.env.SENHA,
            },
        });
    }   })


    async sendRegistrationLink(emailDestination: string,string)
    const registerUrl = "prcess.env.APP_URL}/register";
    
    const mailOptions = {
        from: ´"myapp" <${process.env.EMAIL}>´,
        to: emailDestination,
        subject: 'Complete seu registro',
        html: 
              <center>
                <h1>Bem-vindo à nossa plataforma!</h1>
                <p>Clique no link abaixo para completar seu registro:</p>
                <a href="${registerUrl}">Registrar-se</a>
                  styler="display:inline-block; padding:10px 20px;
                   background:#007BFF; color:#fff; 
                     text-decoration:none; border-radius:5px;"
                registrar-se
                </a>     
                <p>ou copie e cole o seguinte link no seu navegador: ${registerUrl} </p> 
                <>/center>



    };    await this.transporter.sendMail(mailOptions);
    }