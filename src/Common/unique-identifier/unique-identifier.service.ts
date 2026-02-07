import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UniqueIdentifierService {
  constructor(private readonly prisma: PrismaService) { }


  async generateCompanyIdentifier(companyId: string) {
    const company = await this.prisma.enterprise.findUnique({
      where: { id: companyId },
      select: { companyCode: true },
    });

    if (!company) {
      throw new Error('Empresa não encontrada');
    }

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const sequence = await this.prisma.$transaction(async (tx) => {
      const record = await tx.companyDailySequence.upsert({
        where: {
          companyId_date: {
            companyId,
            date: today,
          },
        },
        create: {
          companyId,
          date: today,
          counter: 1,
        },
        update: {
          counter: { increment: 1 },
        },
      });

      return record.counter;
    });

    const seq = String(sequence).padStart(4, '0');

    return `${company.companyCode}-${day}${month}${seq}`;
  }

}
