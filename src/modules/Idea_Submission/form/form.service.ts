import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFormDto } from './dto/create-form.dto';
import { UpdateFormDto } from './dto/update-form.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FormService {
  constructor(private prisma: PrismaService) { }

  async create(dto: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: dto }
    })
    if(!challenge) throw new NotFoundException("Desafio não encontrado!")

    
    return await this.prisma.form.create({
      data: {
        challengeId: dto,
      },
    });
  }

  async findAll() {
    return this.prisma.form.findMany({
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }


  async findById(id: string) {
    return this.prisma.form.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async delete(id: string) {
    const foundForm = await this.prisma.form.findUnique({
      where: {id}
    })
    if(!foundForm) throw new NotFoundException('Formulario não encontrado!')

      
    return await this.prisma.form.delete({
      where: { id },
    });
  }
}

