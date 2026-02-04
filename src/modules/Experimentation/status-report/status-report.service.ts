import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateStatusReportDto } from './dto/create-status-report.dto';
import { UpdateStatusReportDto } from './dto/update-status-report.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { SendEmailDto } from './dto/send-email.dto';
import { MailerService } from 'src/Common/mail/MailerService.service';

@Injectable()
export class StatusReportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) { }


  async create(id: string, dto: CreateStatusReportDto) {
    const challengeId = await this.prisma.challenge.findUnique({
      where: { id }
    })
    if (!challengeId) throw new NotFoundException("Desafio não encontrado!")

    const statusReport = await this.prisma.statusReport.create({
      data: {
        challengeId: id,
        ...dto
      }
    })
    return statusReport;
  }

  async findAll() {
    return await this.prisma.statusReport.findMany();
  }

  async findOne(id: string) {
    const statusReport = await this.prisma.statusReport.findUnique({
      where: { id }
    })
    if (!statusReport) throw new NotFoundException("Status Report da PoC não encontrado!")

    return statusReport;
  }

  async update(id: string, dto: UpdateStatusReportDto) {
    const statusReport = await this.prisma.statusReport.findUnique({
      where: { id }
    })
    if (!statusReport) throw new NotFoundException("Status Report da PoC não encontrado!")

    const newStatusReport = await this.prisma.statusReport.update({
      where: { id },
      data: {
        ...dto
      }
    })
    return statusReport;
  }

  async remove(id: string) {
    const statusReport = await this.prisma.statusReport.findUnique({
      where: { id }
    })
    if (!statusReport) throw new NotFoundException("Status Report da PoC não encontrado!")

    return await this.prisma.statusReport.delete({
      where: { id }
    });
  }

  async sendEmail(
    statusReportId: string,
    dto: SendEmailDto,
    userId?: string,
  ) {
    const report = await this.prisma.statusReport.findUnique({
      where: { id: statusReportId },
      include: {
        challenge: true,
      },
    });

    if (!report) {
      throw new NotFoundException('Status Report não encontrado');
    }

    // 🧩 Conteúdo gerado automaticamente
    const html = `
    <h2>Status Report da PoC</h2>

    <p><strong>Desafio:</strong> ${report.challenge.name}</p>
    <p><strong>Data:</strong> ${report.createdAt.toLocaleDateString()}</p>

    <hr />

    <h3>Avanços da Semana</h3>
    <p>${report.advances_of_the_Week}</p>

    <h3>Problemas Encontrados</h3>
    <p>${report.problemsFound || 'Nenhum problema registrado'}</p>

    <h3>Próximos Passos</h3>
    <p>${report.nextSteps}</p>
  `;

    await this.mailerService.sendMail({
      to: dto.emails.join(','),
      subject: `Status Report — ${report.challenge.name}`,
      html,
    });

    await this.prisma.statusReportEmailHistory.create({
      data: {
        statusReportId,
        recipients: dto.emails,
        sentBy: userId,
      },
    });

    return {
      message: 'Status report enviado com sucesso',
      recipients: dto.emails,
    };
  }

}
