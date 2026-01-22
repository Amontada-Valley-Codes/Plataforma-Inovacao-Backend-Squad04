import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { ConceptionDocumentDto, UpdateConceptionDto } from "../dto/ConceptionDocument.dto";
@Injectable()
export class ConceptionDocumentService {
    constructor(private readonly prisma: PrismaService) { }

    //* cria um novo documento de concepção - é passado o ID da triagem detalhada
    async createImersion(screeningId: string, dto: ConceptionDocumentDto) {
        //verifica de existe screening com esse ID
        const screening = await this.prisma.detailedScreening.findUnique({ where: { id: screeningId } });
        if (!screening) throw new NotFoundException("Triagem detalhada não encontrada.");

        //verifica se já existe um documento de concepção para a triagem detalhada
        const existingConception = await this.prisma.conceptionDocument.findFirst({ where: { screeningId } });
        if (existingConception) throw new ConflictException("Já existe um documento de concepção para esta triagem detalhada.");

        const { ProductOverview, MakeorBuy, ...rest } = dto;
        return this.prisma.conceptionDocument.create({
            data: {
                ...rest,
                screeningId,
                // Se existir, espalha as propriedades para criar um objeto literal puro
                ProductOverview: ProductOverview ? { ...ProductOverview } : undefined,
                MakeorBuy: MakeorBuy ? { ...MakeorBuy } : undefined
            },
        });
    }

    //*Deleta um documento de concepção pelo ID
    async deleteConception(id: string) {
        //verifica se existe documento de concepção para o ID passado
        const screening = await this.prisma.conceptionDocument.findUnique({ where: { id } });
        if (!screening) throw new NotFoundException("Não foi possivel encontrar documento de concepção com esse ID");

        return this.prisma.conceptionDocument.delete({ where: { id } })
    }

    //*atualiza o documento de concepção
    async updateConception(id: string, dto: UpdateConceptionDto) {
        const document = await this.prisma.conceptionDocument.findUnique({ where: { id } })
        if (!document) throw new NotFoundException("Documento de concepção não encontrado.");

        const { ProductOverview, MakeorBuy, ...rest } = dto;

        return this.prisma.conceptionDocument.update({
            where: { id },
            data: {
                ...rest,
                ...(ProductOverview && { ProductOverview: { ...ProductOverview } }),
                ...(MakeorBuy && { MakeorBuy: { ...MakeorBuy } })
            }
        })
    }

    //*retorna documenta de concepção por ID
    async getConception(id: string) {
        const document = await this.prisma.conceptionDocument.findUnique({ where: { id } })
        if (!document) throw new NotFoundException("Documento de concepção não encontrado.")
        
        return this.prisma.conceptionDocument.findUnique({ where: { id } })
    }

}