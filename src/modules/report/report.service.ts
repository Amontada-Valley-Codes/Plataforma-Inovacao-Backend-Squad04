import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as puppeteer from 'puppeteer-core';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { ChallengeService } from '../Idea_Submission/challenge/challenge.service';
import { CloudinaryServiceEvidence } from '../Detailed_Screening/detailed_screening/types/evidence.service';

@Injectable()
export class PdfService {

  constructor(
    private prisma: PrismaService,
    private challengeService: ChallengeService,
    private cloudinaryService: CloudinaryServiceEvidence
  ) { }


  async generateFinalReport(challengeId: string): Promise<string> {

    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      select: { id: true, name: true, reportUrl: true, reportDate: true, updatedAt: true }
    });

    if (!challenge) throw new NotFoundException('Desafio não encontrado');

    if (challenge.reportUrl && challenge.reportDate && challenge.updatedAt) {
      const reportTime = Math.floor(challenge.reportDate.getTime() / 1000);
      const updatedTime = Math.floor(challenge.updatedAt.getTime() / 1000);

      if (reportTime >= updatedTime) {
        return challenge.reportUrl;
      }
    }
    const data = await this.challengeService.finalReport(challenge.id);

    const templatePath = path.join(process.cwd(), 'templates', 'report.hbs');
    const templateHtml = fs.readFileSync(templatePath, 'utf8');

    const compile = handlebars.compile(templateHtml);

    const logoPath = path.join(process.cwd(), 'src', 'assets', 'logo-sistema.png');
    const logoBuffer = fs.readFileSync(logoPath);
    const logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;

    const finalHtml = compile({
      ...(data),
      logoBase64,
      reportGenerationDate: new Date().toLocaleDateString('pt-BR')
    });

    const browser = await puppeteer.launch({
      headless: true,
      executablePath:
        process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--single-process',
        '--no-zygote',
      ],
    });


    try {
      const page = await browser.newPage();
      await page.setContent(finalHtml, { waitUntil: ['networkidle0', 'domcontentloaded'] });

      const uint8Array = await page.pdf({
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `
          <div style="font-family: 'Inter', sans-serif; font-size: 10px; width: 100%; padding: 0 50px; display: flex; justify-content: space-between; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px;">
            <div>Relatório de Inovação - Gerado via Plataforma de Inovação</div>
            <div>Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>
          </div>
        `,
        margin: { top: '20mm', bottom: '25mm', right: '20mm', left: '20mm' },
      });

      const pdfBuffer = Buffer.from(uint8Array);
      const fileName = `Relatorio_${challenge.name}_${challengeId}`;
      const uploadResult = await this.cloudinaryService.uploadReport(pdfBuffer, fileName);
      await this.prisma.challenge.update({
        where: { id: challengeId },
        data: {
          reportUrl: uploadResult.url,
          reportDate: new Date(),
        }
      });
      return uploadResult.url;
    } catch (error) {
      console.error('Erro ao gerar/enviar PDF:', error);
      throw new BadRequestException('Erro ao processar ou salvar o PDF na nuvem');
    } finally {
      await browser.close();
    }
  }
}