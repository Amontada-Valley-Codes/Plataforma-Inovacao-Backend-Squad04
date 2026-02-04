import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSponsorDto } from './dto/create-sponsor.dto';
import { UpdateSponsorDto } from './dto/update-sponsor.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SponsorService {
  private prisma: PrismaService


  async create(dto: CreateSponsorDto) {
    const challengeId = await this.prisma.challenge.findUnique({
      where: { id: dto.challengeId }
    })
    if (!challengeId) throw new NotFoundException("Desafio não encontrado!")

    const userId = await this.prisma.users.findUnique({
      where: { id: dto.userId }
    })
    if (!userId) throw new NotFoundException("Ususario não encontrado!")

    const sponor = await this.prisma.sponsor.create({
      data: {
        challengeId: dto.challengeId,
        sponsorId: dto.userId
      }
    })
    return sponor;
  }

  async findAll() {
    return await this.prisma.sponsor.findMany()
  }


  async update(sponsorId: string, dto: UpdateSponsorDto) {
    const challengeId = await this.prisma.challenge.findUnique({
      where: { id: dto.challengeId }
    })
    if (!challengeId) throw new NotFoundException("Desafio não encontrado!")

    const userId = await this.prisma.users.findUnique({
      where: { id: dto.userId }
    })
    if (!userId) throw new NotFoundException("Ususario não encontrado!")

    const sponorfound = await this.prisma.sponsor.findUnique({
      where: { id: sponsorId }
    })
    if (!sponorfound) throw new NotFoundException("ID do Sponor não encontrada!")


    const sponor = await this.prisma.sponsor.update({
      where: { id: sponsorId },
      data: {
        challengeId: dto.challengeId,
        sponsorId: dto.userId
      }
    })
    return sponor;
  }

  async remove(id: string) {
    const sponorfound = await this.prisma.sponsor.findUnique({
      where: { id }
    })
    if (!sponorfound) throw new NotFoundException("ID do Sponor não encontrada!")

    return await this.prisma.sponsor.delete({
      where: { id }
    });
  }
}
