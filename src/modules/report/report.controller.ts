import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { PdfService } from './report.service';
import { type Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiProduces, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Reports') // Agrupa os endpoints de relatório no Swagger
@Controller('report')
export class PdfController {
  constructor(private readonly pdfService: PdfService) { }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @Roles('MANAGER', 'STEERING_COMMITTEE', 'INNOVATION_TEAM','TRANSFORMATION_OFFICE')
  @Get('challenge/:id')
  @ApiOperation({ 
    summary: 'Faz o download do relatório final do desafio em PDF',
    description: 'Gera e baixa o documento completo com todos os detalhes do desafio selecionado.'
  })
  @ApiParam({ name: 'id', description: 'ID único do desafio (UUID)', example: 'e8661bd9-...' })
  @ApiProduces('application/pdf')
  @ApiResponse({
    status: 200,
    description: 'Relatório PDF gerado/recuperado com sucesso.',
    schema: {
      type: 'string',
      format: 'binary',
    },
  })
  @ApiResponse({ status: 404, description: 'Desafio não encontrado ou erro ao buscar arquivo no Cloudinary.' })
  @ApiResponse({ status: 400, description: 'Erro no processamento do PDF.' })
  async downloadReport(@Param('id') id: string, @Res() res: Response) {
      const reportUrl = await this.pdfService.generateFinalReport(id);
      const response = await fetch(reportUrl);

      if (!response.ok) {
        return res.status(404).json({ message: 'Arquivo não encontrado no servidor de arquivos' });
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=relatorio-final-${id}.pdf`,
        'Content-Length': buffer.length,
      });

      res.end(buffer);
  }
}