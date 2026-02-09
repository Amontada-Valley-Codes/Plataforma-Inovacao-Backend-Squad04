import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfService {

  constructor(private prisma: PrismaService) { }

  async generateFinalReport(challengeId: string): Promise<Buffer> {

    const uploadDir = path.join(process.cwd(), 'uploads', 'reports');
    const filePath = path.join(uploadDir, `relatorio-${challengeId}.pdf`);

    if (fs.existsSync(filePath)) {
        console.log('Retornando PDF do cache...');
        return fs.readFileSync(filePath);
    }

    console.log('Gerando novo PDF com Puppeteer...');
    const data = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        DetailedScreening: {
          include: {
            immersionDocument: { include: { problemTree: true } },
            conceptionDocument: true,
          }
        },
        experimentation: {
          include: {
            poc: { include: { pocHypotheses: true, poCIndicators: true, pocResultReports: true } }
          }
        }
      }
    });

    if (!data) throw new NotFoundException('Desafio não encontrado');

    const templatePath = path.join(process.cwd(), 'templates', 'report.hbs');
    const templateHtml = fs.readFileSync(templatePath, 'utf8');

    const compile = handlebars.compile(templateHtml);
    const finalHtml = compile(data);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox'] 
    });

    const page = await browser.newPage();
    await page.setContent(finalHtml, { waitUntil: 'domcontentloaded' });

    const pdfBuffer = await page.pdf({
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
      margin: {
        top: '20mm',
        bottom: '30mm',
        right: '20mm',
        left: '20mm'
      },
    });

    await browser.close();
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    fs.writeFileSync(filePath, pdfBuffer);
    return Buffer.from(pdfBuffer);
  }
}
