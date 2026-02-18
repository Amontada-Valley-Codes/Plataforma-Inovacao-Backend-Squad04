import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBuyMaterializationDto } from './dto/create-buy-materialization.dto';
import { UpdateBuyMaterializationDto } from './dto/update-buy-materialization.dto';
import { Prisma } from '@prisma/client';
import { CloudinaryServiceEvidence } from 'src/modules/Detailed_Screening/detailed_screening/types/evidence.service';

@Injectable()
export class BuyMaterializationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryServiceEvidence,
  ) { }

  async create(
    challengeId: string,
    dto: CreateBuyMaterializationDto,
    file: Express.Multer.File,
  ) {
    if (!challengeId) {
      throw new BadRequestException('challengeId é obrigatório');
    }

    if (!file) {
      throw new BadRequestException('Arquivo do edital é obrigatório');
    }

    const upload = await this.cloudinary.uploadFile(
      file.buffer,
      file.originalname,
    );

    if (!upload) {
      throw new BadRequestException('Falha ao realizar upload do arquivo');
    }

    return this.prisma.buyMaterialization.create({
      data: {
        challengeId,
        ...dto,
        editalFileUrl: {
          files: [upload],
          provider: 'cloudinary',
          uploadedAt: new Date(),
        },
      },
    });
  }

  async findAll() {
    return this.prisma.buyMaterialization.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    if (!id) {
      throw new BadRequestException('ID inválido');
    }

    const item = await this.prisma.buyMaterialization.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException('Materialização Buy não encontrada');
    }

    return item;
  }

  async update(
    id: string,
    dto: UpdateBuyMaterializationDto,
    file?: Express.Multer.File,
  ) {
    if (!id) {
      throw new BadRequestException('ID inválido');
    }

    const existing = await this.prisma.buyMaterialization.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Materialização Buy não encontrada');
    }

    let editalFileUrl: Prisma.InputJsonValue[] =
      (existing.editalFileUrl as Prisma.InputJsonValue[]) ?? [];

    if (file) {
      if (Array.isArray(existing.editalFileUrl)) {
        await Promise.all(
          existing.editalFileUrl.map((f: any) => {
            if (!f?.public_id || !f?.type) return;
            return this.cloudinary.deleteFile(f.public_id, f.type);
          }),
        );
      }

      const upload = await this.cloudinary.uploadFile(
        file.buffer,
        file.originalname,
      );

      if (!upload) {
        throw new BadRequestException(
          'Erro ao realizar upload do novo arquivo',
        );
      }

      editalFileUrl = [upload];
    }

    return this.prisma.buyMaterialization.update({
      where: { id },
      data: {
        ...dto,
        editalFileUrl,
      },
    });
  }

  async remove(id: string) {
    if (!id) {
      throw new BadRequestException('ID inválido');
    }

    const existing = await this.prisma.buyMaterialization.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Materialização Buy não encontrada!');
    }

    if (Array.isArray(existing.editalFileUrl)) {
      await Promise.all(
        existing.editalFileUrl.map((f: any) => {
          if (!f?.public_id || !f?.type) return;
          return this.cloudinary.deleteFile(f.public_id, f.type);
        }),
      );
    }

    return this.prisma.buyMaterialization.delete({
      where: { id },
    });
  }

  async findChallenge(challengeId: string) {
    const challenge = await this.prisma.challenge.findUnique({where: {id: challengeId}})
    if(!challenge) throw new NotFoundException("Desafio não encotrado!")

    const materialization = await this.prisma.buyMaterialization.findMany({
      where: {
        challengeId
      }
    })
    if(!materialization) throw new NotFoundException("Materialização não encontrada!")

    return materialization;
  }
}
