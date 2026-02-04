import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSponsorDto } from './dto/create-sponsor.dto';
import { UpdateSponsorDto } from './dto/update-sponsor.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApproveExperimentationDto } from './dto/approve-experimentation.dto';

@Injectable()
export class SponsorService {
  private prisma: PrismaService


  async create(dto: CreateSponsorDto) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: dto.challengeId },
      include: { MvpCanvas: true }
    })
    if (!challenge) throw new NotFoundException("Desafio não encontrado!")

    const userId = await this.prisma.users.findUnique({
      where: { id: dto.userId }
    })
    if (!userId) throw new NotFoundException("Ususario não encontrado!")

    const mvp = challenge.MvpCanvas[0]; 
    if (!mvp) throw new BadRequestException("O desafio precisa de um MVP Canvas antes de criar um Sponsor/Release.");
    
    
    return await this.prisma.$transaction(async (tx) => {
      
      const sponsor = await tx.sponsor.create({
        data: {
          challengeId: dto.challengeId,
          sponsorId: dto.userId
        }
      });

      await tx.releaseExperimentation.create({
        data: {
          mvpId: mvp.id,
          approvalStatus: 'PENDING', 
          approvedExperimentation:'PENDING'
        }
      });

      return sponsor;
    });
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

    const sponsorfound = await this.prisma.sponsor.findUnique({
      where: { id: sponsorId }
    })
    if (!sponsorfound) throw new NotFoundException("ID do Sponor não encontrada!")


    const sponsor = await this.prisma.sponsor.update({
      where: { id: sponsorId },
      data: {
        challengeId: dto.challengeId,
        sponsorId: dto.userId
      }
    })
    return sponsor;
  }

  async approveBySponsor(dto: ApproveExperimentationDto) {
    
    const release = await this.prisma.releaseExperimentation.findFirst({
      where: {
        mpv: {
          challengeId: dto.challengeId
        }
      }
    });

    if (!release) throw new NotFoundException("Liberação para experimentação não encontrada para este desafio.");

    if(dto.status=="REJECTED"){
      if(!dto.comment || dto.comment.trim().length === 0){
        throw new BadRequestException("Comentário obrigatório em caso de reprovação")
      }
    }
    
    const updatedRelease = await this.prisma.releaseExperimentation.update({
      where: { id: release.id },
      data: {
        approvedExperimentation: dto.status,
        comment: dto.comment
      }
    });
    
    return updatedRelease;
  }

  async remove(id: string) {
    const sponsorfound = await this.prisma.sponsor.findUnique({
      where: { id }
    })
    if (!sponsorfound) throw new NotFoundException("ID do Sponor não encontrada!")

    return await this.prisma.sponsor.delete({
      where: { id }
    });
  }
}
