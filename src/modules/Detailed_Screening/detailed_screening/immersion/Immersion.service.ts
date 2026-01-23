import { PrismaService } from 'src/prisma/prisma.service';
import { CreateImmersionDocumentDto, ImmersionDocumentUpdate, MapEmpathyDTO, MapEmpathyUpdateDto, ProblemTreeNodeDTO, ProblemTreeNodeDTOUpdate } from '../dto/CreateImmersionDocument.dto';
import { evidenceObject } from '../types/evidence-object';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryServiceEvidence } from '../types/evidence.service';


@Injectable()
export class immersionDocumentService {
    constructor(private readonly prisma: PrismaService, private readonly CloudinaryService: CloudinaryServiceEvidence) { }

    //* Cria os dados iniciais do documento de imersão
    async createImmersion(screeningId: string, data: CreateImmersionDocumentDto, evidence: evidenceObject[]) {
        const screening = await this.prisma.detailedScreening.findUnique({ where: { id: screeningId } });
        if (!screening) throw new NotFoundException("Triagem detalhada não encontrada.");

        //verifica se já existe um documento de imersão para a triagem detalhada
        const existingImmersion = await this.prisma.immersionDocument.findFirst({ where: { screeningId } });
        if (existingImmersion) throw new ConflictException("Já existe um documento de imersão para esta triagem detalhada.");

        return await this.prisma.immersionDocument.create({
            data: {
                screeningId,
                POV: data.POV,
                HMW: data.HMW,
                stakeholder: data.stakeholder,
                evidence,
            }
        })
    }

    //*retorna documento de imersão pelo ID já inclui o mapa da empatia e arvore dos problemas
    async getImmersion(id: string) {
        const immersion = await this.prisma.immersionDocument.findUnique({ where: { id } });
        if (!immersion) throw new NotFoundException("Documento de imersão não encontrado.");

        return this.prisma.immersionDocument.findUnique({
            where: { id }, include: {
                mapEmpathies: true,
                problemTree: true
            }
        })
    }

    //*atualiza documento de imersão
    async updateImmersion(id: string, data: ImmersionDocumentUpdate, newFiles?: Buffer[], originalFileNames?: string[]) {
        const immersion = await this.prisma.immersionDocument.findUnique({ where: { id } })
        if (!immersion) throw new NotFoundException('Documento de imersão não encontrado');

        let evidence = immersion.evidence as evidenceObject[] || [];

        //Se vierem novos arquivos - substitui tudo
        if (newFiles && newFiles.length > 0) {
            //Remove evidências antigas do Cloudinary
            await Promise.all(
                evidence.map((e) => this.CloudinaryService.deleteFile(e.public_id, e.type)),
            );

            //Upload das novas evidências
            evidence = await Promise.all(newFiles.map((file, index) =>
                this.CloudinaryService.uploadFile(file, originalFileNames?.[index]),
            ),
            );
        }

        return this.prisma.immersionDocument.update({
            where: { id },
            data: {
                POV: data.POV,
                HMW: data.HMW,
                stakeholder: data.stakeholder,
                ...(newFiles
                    ? { evidence: JSON.parse(JSON.stringify(evidence)) }
                    : {}),
            },
        });
    }


    //*deleta um documento de imersão
    async deleteImmersion(id: string): Promise<void> {
        const immersion = await this.prisma.immersionDocument.findUnique({ where: { id } })
        if (!immersion) throw new NotFoundException('Documento de imersão não encontrado');

        const evidences = (immersion.evidence as evidenceObject[]) || [];

        await Promise.all(
            evidences.map(e =>
                this.CloudinaryService.deleteFile(e.public_id, e.type),
            ),
        );
        await this.prisma.immersionDocument.delete({ where: { id } });
    }

    //* cria arvore dos problemas
    async createTree(immersionId: string, data: ProblemTreeNodeDTO) {
        const immersion = await this.prisma.immersionDocument.findUnique({ where: { id: immersionId } })
        if (!immersion) throw new NotFoundException('Documento de imersão não encontrado');

        //verifica se já existe uma arvore para aquela imersão
        const existingTree = await this.prisma.problemTree.findFirst({ where: { immersionId } });
        if (existingTree) throw new ConflictException("Já existe uma arvore dos problemas para esse documento de imersão.")

        return this.prisma.$transaction(async (tx) => {
            const createNode = async (node: ProblemTreeNodeDTO, parentId: string | null = null) => {
                const currentNode = await tx.problemTree.create({
                    data: {
                        description: node.description,
                        type: node.type,
                        immersionId: immersionId,
                        parentId: parentId, // Conecta ao pai, se existir
                    },
                });
                //Se houver filhos, chama a função para cada um deles
                if (node.children && node.children.length > 0) {
                    for (const child of node.children) {
                        await createNode(child, currentNode.id);
                    }
                }
                return currentNode;
            };

            // Inicia a criação a partir do nó raiz (o PROBLEM)
            await createNode(data);
            const nodes = await tx.problemTree.findMany({ where: { immersionId } });
            return this.buildTree(nodes);
        });
    }

    //* organização da arvore dos problemas 
    private buildTree(nodes: any[], parentId: string | null = null) {
        return nodes
            .filter(node => node.parentId === parentId)
            .map(node => ({
                ...node,
                children: this.buildTree(nodes, node.id),
            }));
    }

    //*retorna arvore dos problemas por ID da imersão
    async getTree(immersionId: string) {
        const immersion = await this.prisma.immersionDocument.findUnique({ where: { id: immersionId } })
        if (!immersion) throw new NotFoundException('Documento de imersão não encontrado');
        //Busca todos os nós vinculados a essa imersão de forma "plana"
        const nodes = await this.prisma.problemTree.findMany({ where: { immersionId } })
        if (nodes.length === 0) return null;

        //Transforma a lista plana na estrutura de árvore
        // O parentId inicial é null pois começamos pela raiz (PROBLEM)
        const tree = this.buildTree(nodes)
        return tree.length > 0 ? tree[0] : null;
    }

    //* atualiza arvore dos problemas por nó
    async updateNode(id: string, data: ProblemTreeNodeDTOUpdate) {
        const tree = await this.prisma.problemTree.findUnique({ where: { id } })
        if (!tree) throw new NotFoundException("ID não encontrado!")

        const updatedNode = await this.prisma.problemTree.update({
            where: { id },
            data: {
                description: data.description,
                type: data.type,
            }
        });
        return updatedNode;
    }

    //* deleta arvore dos problema por completo e por nó
    async deleteNode(id: string) {
        const tree = await this.prisma.problemTree.findUnique({ where: { id } })
        if (!tree) throw new NotFoundException("ID não encontrado!")
        return await this.prisma.problemTree.delete({ where: { id } })
    }

    //*cria mapa da empatia
    async createMapEmpathy(immersionId: string, dto: MapEmpathyDTO) {
        const immersion = await this.prisma.immersionDocument.findUnique({ where: { id: immersionId } })
        if (!immersion) throw new NotFoundException('Documento de imersão não encontrado')

        const count = await this.prisma.mapEmpathy.count({ where: { immersionId } })

        //Verifica se o limite de 3 mapas já foi atingido
        if (count >= 3)
            throw new BadRequestException("Limite atingido: Cada imersão pode ter no máximo 3 mapas de empatia.")

        return this.prisma.mapEmpathy.create({
            data: {
                immersionId,
                ...dto
            }
        })
    }

    //*atualização do mapa de empatia
    async updateMapEmpathy(id: string, dto: MapEmpathyUpdateDto) {
        const mapEmpathy = await this.prisma.mapEmpathy.findUnique({ where: { id } })
        if (!mapEmpathy) throw new NotFoundException("Mapa da empatia com esse ID não foi encontrado")

        return this.prisma.mapEmpathy.update({
            where: { id },
            data: {
                ...dto
            }
        })
    }

    //*deleta mapa da empatia
    async deleteMapEmpathy(id: string) {
        const mapEmpathy = await this.prisma.mapEmpathy.findUnique({ where: { id } })
        if (!mapEmpathy) throw new NotFoundException("Mapa da empatia com esse ID não foi encontrado")

        return this.prisma.mapEmpathy.delete({ where: { id } })
    }

    //*retorna mapa da empatia por ID
    async getMapEmpathy(id: string) {
        const mapEmpathy = await this.prisma.mapEmpathy.findUnique({ where: { id } })
        if (!mapEmpathy) throw new NotFoundException("Mapa da empatia com esse ID não foi encontrado")

        return this.prisma.mapEmpathy.findUnique({ where: { id } })
    }
}