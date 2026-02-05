import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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


  async findAll() {
    return await this.prisma.formTemplate.findMany({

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

  async findOne(id: string) {
    return await this.prisma.formTemplate.findUnique({
      where: { id },
      include: { versions: true },
    });
  }

  async update(id: string, data: UpdateFormTemplateDto) {
    const template = await this.prisma.formTemplate.findUnique({ where: { id } })
    if (!template) throw new NotFoundException("Id do templete não encotrado!")

    return await this.prisma.formTemplate.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    const template = await this.prisma.formTemplate.findUnique({ where: { id } })
    if (!template) throw new NotFoundException("Id do templete não encotrado!")

    return await this.prisma.formTemplate.delete({ where: { id } });
  }
}

