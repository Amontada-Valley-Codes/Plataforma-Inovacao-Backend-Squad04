import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createPocDto, createPocHypothesesDto, createPocIndicatorDto, UpdatePocDto, UpdatePocHypothesesDto, UpdatePocIndicatorDto } from '../dto/poc.dto';


@Injectable()
export class PocService {
    constructor(private readonly prisma: PrismaService) { }

    //*Cria Poc com informações iniciais
    async createPoc(experimentationId: string, data: createPocDto) {
        const experimentation = await this.prisma.experimentation.findUnique({ where: { id: experimentationId } })
        if (!experimentation) throw new NotFoundException("Não foi possivel encontrar experimentação!")

        const existingPoc = await this.prisma.poc.findFirst({ where: { experimentationId } })
        if (existingPoc) throw new ConflictException("Já existe uma POC vinculada a esta experimentação!");

        return this.prisma.poc.create({ data: { experimentationId, ...data } })
    }

    //!Verifica se existe poc
    async verifyPoc(id: string) {
        const exist = await this.prisma.poc.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("Não existe POC com esse ID!")
    }

    //*atualiza dados iniciais da poc
    async updatePoc(id: string, data: UpdatePocDto) {
        await this.verifyPoc(id)
        return this.prisma.poc.update({ where: { id }, data: { ...data } })
    }

    //*retorna dados referente a poc
    async findUniquePoc(id: string) {
        await this.verifyPoc(id)
        return this.prisma.poc.findUnique({ where: { id }, include: { pocHypotheses: true, poCIndicators: true } })
    }

    //*deleta poc
    async deletePoc(id: string) {
        await this.verifyPoc(id)
        return this.prisma.poc.delete({ where: { id } })
    }

    //*cria hipótese da poc
    async createPocHypotheses(pocId: string, data: createPocHypothesesDto) {
        await this.verifyPoc(pocId)
        return this.prisma.pocHypotheses.create({ data: { pocId, ...data } })
    }

    //*atualiza hipótese da poc
    async updateHypoheses(id: string, data: UpdatePocHypothesesDto) {
        const exist = await this.prisma.pocHypotheses.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("Não existe hipótese com este ID!")

        return this.prisma.pocHypotheses.update({ where: { id }, data: { ...data } })
    }

    //*deleta hipótese pelo ID
    async deleteHypohese(id: string) {
        const exist = await this.prisma.pocHypotheses.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("Não existe hipótese com este ID!")

        return this.prisma.pocHypotheses.delete({ where: { id } })
    }

    //*cria indicadores da poc
    async createPoCIndicator(pocId: string, data: createPocIndicatorDto) {
        await this.verifyPoc(pocId)
        return this.prisma.poCIndicator.create({ data: { pocId, ...data } })
    }

    //*atualizar indicador
    async updatePocIndicator(id:string, data:UpdatePocIndicatorDto){
        const exist = await this.prisma.poCIndicator.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("Não existe indicador com este ID!")

            return this.prisma.poCIndicator.update({where:{id},data:{...data}})
    }

        //*deleta indicador pelo ID
    async deleteIndicador(id: string) {
        const exist = await this.prisma.poCIndicator.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("Não existe indicador com este ID!")

        return this.prisma.poCIndicator.delete({ where: { id } })
    }
}