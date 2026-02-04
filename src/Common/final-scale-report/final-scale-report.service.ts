import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFinalScaleReportDto } from './dto/create-final-scale-report.dto';
import { statusIdeia } from '@prisma/client';

@Injectable()
export class FinalScaleReportService {
  constructor(private prisma: PrismaService) {}

  async create(ideiaId: string, dto: CreateFinalScaleReportDto) {
    // 1️⃣ Verifica se a ideia existe
    const ideia = await this.prisma.ideia.findUnique({
      where: { id: ideiaId },
      include: { decisions: true },
    });

    if (!ideia) {
      throw new BadRequestException('Ideia not found');
    }

    // 2️⃣ Verifica se a ideia foi aprovada
    if (ideia.status !== statusIdeia.APPROVED) {
      throw new BadRequestException(
        'Ideia must be approved to create final scale report',
      );
    }

    // 3️⃣ Verifica se já existe relatório
    const existing = await this.prisma.finalScaleReport.findUnique({
      where: { ideiaId },
    });

    if (existing) {
      throw new BadRequestException(
        'Final scale report already exists for this ideia',
      );
    }

    // 4️⃣ Critérios obrigatórios
    if (
      !dto.committeeApproved ||
      !dto.businessCaseOk ||
      !dto.operationalViable ||
      !dto.strategicAligned
    ) {
      throw new BadRequestException(
        'All approval criteria must be true',
      );
    }

    return this.prisma.finalScaleReport.create({
      data: {
        ideiaId,
        executiveSummary: dto.executiveSummary,
        committeeApproved: dto.committeeApproved,
        businessCaseOk: dto.businessCaseOk,
        operationalViable: dto.operationalViable,
        strategicAligned: dto.strategicAligned,
      },
    });
  }

  async findByIdeia(ideiaId: string) {
    return this.prisma.finalScaleReport.findUnique({
      where: { ideiaId },
    });
  }
}
