import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateFormTemplateDto } from './dto/create-form-template.dto';
import { UpdateFormTemplateDto } from './dto/update-form-template.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FormTemplateService {
  constructor(private prisma: PrismaService) { }


  async create(data: CreateFormTemplateDto) {
    const templateExists = await this.prisma.formTemplate.findFirst();

    if (templateExists) {
      throw new BadRequestException('Já existe um template cadastrado');
    }

    return this.prisma.formTemplate.create({
      data,
    });
  }


  findAll() {
    return this.prisma.formTemplate.findMany({

      include: {
        versions: { include: { questions: { omit: { versionId: true } } } },
        challengeForms: {
          include: {
            responses: true, formTemplate: true
          }
        }
      },

    });
  }

  findOne(id: string) {
    return this.prisma.formTemplate.findUnique({
      where: { id },
      include: { versions: true },
    });
  }

  update(id: string, data: UpdateFormTemplateDto) {
    return this.prisma.formTemplate.update({
      where: { id },
      data,
    });
  }

  remove(id: string) {
    return this.prisma.formTemplate.delete({ where: { id } });
  }
}

