import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFormTemplateVersionDto } from './dto/create-form-template-version.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FormTemplateVersionService {
  constructor(private prisma: PrismaService) { }

  async create(templateId: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1️⃣ Busca a última versão do template
      const lastVersion = await tx.formTemplateVersion.findFirst({
        where: { templateId },
        orderBy: { version: 'desc' },
        select: { version: true },
      });

      // 2️⃣ Calcula a próxima versão
      const nextVersion = lastVersion ? lastVersion.version + 1 : 1;

      // 3️⃣ (Opcional) desativa versões anteriores
      await tx.formTemplateVersion.updateMany({
        where: { templateId, isActive: true },
        data: { isActive: false },
      });

      // 4️⃣ Cria a nova versão
      return tx.formTemplateVersion.create({
        data: {
          templateId,
          version: nextVersion,
          isActive: true,
        },
      });
    });
  }

  async findByTemplate(templateId: string) {
    return this.prisma.formTemplateVersion.findMany({
      where: { templateId },
      orderBy: { version: 'desc' },
    });
  }

  async findAllTrue(id: string) {
    return this.prisma.challenge.findUnique({
      where: { id },
      select: {
        forms: {
          select: {
            version: {
              select: {
                // id: true,
                challengeForms: {
                  where: { challengeId: id },
                  select: {
                    id: true,
                  }
                },
                questions: true,
              }
            },
            responses: {
              select: {
                answers: {
                  select: {
                    id: true,
                    questionId: true,
                    value: true,
                  }
                },
              }
            }
          }
        }
      }
    })
  }

  async findLatestActive() {
    const latestVersion = await this.prisma.formTemplateVersion.findFirst({
      where: {
        isActive: true,
      },
      orderBy: {
        version: 'desc',
      },
      include:{
        questions: true,
      }
    });

    if (!latestVersion) {
      throw new NotFoundException('Nenhuma versão ativa encontrada');
    }
    
    return latestVersion;
  }


  async activate(versionId: string) {
    return await this.prisma.formTemplateVersion.update({
      where: { id: versionId },
      data: { isActive: true },
    });
  }

  async deactivate(versionId: string) {
    return await this.prisma.formTemplateVersion.update({
      where: { id: versionId },
      data: { isActive: false },
    });
  }

  async delete(id: string) {
    const version = await this.prisma.formTemplateVersion.findUnique({
      where: { id },
      include: {
        challengeForms: true,
      },
    });

    if (!version) {
      throw new BadRequestException('Versão do formulário não encontrada');
    }

    if (version.isActive) {
      throw new BadRequestException(
        'Desative a versão antes de excluí-la',
      );
    }

    if (version.challengeForms.length > 0) {
      throw new BadRequestException(
        'Não é possível excluir uma versão em uso',
      );
    }

    return this.prisma.formTemplateVersion.delete({
      where: { id },
    });
  }
}

