import { Controller, Get, Post, Body, Patch, Param, Delete, Res } from '@nestjs/common';
import { PdfService } from './report.service';
import { type Response } from 'express';

@Controller('report')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Get('challenge/:id')
  async downloadReport(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.pdfService.generateFinalReport(id);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=relatorio-final-${id}.pdf`,
      'Content-Length': buffer.length,
    });

    res.end(buffer);
  }

}
