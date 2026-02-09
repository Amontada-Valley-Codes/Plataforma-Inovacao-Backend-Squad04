import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { Enterprise, typeUser } from '@prisma/client';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';
import { InviteService } from 'src/Common/invite/invite.service';
import { CloudinaryService } from 'src/Common/user/types/cloudinary.service';
import { ImageObject } from 'src/Common/user/types/image-object';
import { UpdateIceConfigDto } from './dto/update-ice-config.dto';

@Injectable()
export class EnterpriseService {
    constructor(private readonly prisma: PrismaService, private inviteService: InviteService, private readonly cloudinaryService: CloudinaryService) { }
    
    async createEnterprise(data: CreateEnterpriseDto) {
        // Verifica se já existe empresa com o mesmo CNPJ
        const existing = await this.prisma.enterprise.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (existing) throw new ConflictException('Já existe uma empresa cadastrada com este CNPJ!');

        const emailEnterprise = await this.prisma.enterprise.findUnique({ where: { email: data.email } })
        if (emailEnterprise) throw new ConflictException('Já existe uma empresa cadastrada com este email')

        //verifica se já existe usuario com aquele email
        const foundEmail = await this.prisma.convite.findUnique({
            where: { email: data.gestorEmail }
        })

        if (foundEmail) throw new ConflictException(`ja existe um gestor cadastrado com este email`)
        // Cria a empresa
    const enterprises = await this.prisma.enterprise.create({
        data: {
            name: data.name,
            companyCode: data.companyCode,
            numeroGestor: data.numeroGestor,
            cnpj: data.cnpj,
            sector: data.sector,
            description: data.description,
            address: data.address,
            email: data.email,
            gestorEmail: data.gestorEmail,
            status: 'ACCEPTED',
        },
        
        });
        
        
        //! envia convite/email para email do gestor
        const token = await this.inviteService.InviteGestor(enterprises.id, data.gestorEmail, enterprises.name, data.numeroGestor)
        
        return { enterprises, token: token };
    }
    
    //*retorna todas as empresas
    async findMany() { return await this.prisma.enterprise.findMany({ where: { status: 'ACCEPTED' } }) }
    
    async getIceConfig(enterpriseId: string) {
        const config = await this.prisma.iceConfig.findUnique({
            where: { enterpriseId }
        });
    
        if (!config) {
            throw new NotFoundException(
                'Nenhuma configuração ICE encontrada. Por favor, defina os pesos iniciais.'
            );
        }
    
        return config;
    }
    
    //*retornar os dados so daquela empresa
    async findEnterprise(id: string, usersId: string) {
        const enterprise = await this.prisma.enterprise.findFirst({
            where: {
                id,
                Users: {
                    some: {
                        id: usersId,
                    },
                },
            },
            include: {
                Users: {
                    select: {
                        name: true,
                        email: true,
                        type_user: true,
                        image: true
                    }
                },
                _count: {
                    select: { Users: true },
                },
            },
        });

        if (!enterprise) {
            throw new ForbiddenException('Acesso negado - você não pertence a esta empresa.');
        }

        return enterprise;
    }

    //*retorna uma empresa pelo ID
    async findOne(id: string, enterpriseId: string, usersId: string, TypeUser: typeUser) {

        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.enterprise.findUnique({
                where: { id }, include: {
                    Users: {
                        select: {
                            name: true,
                            email: true,
                            type_user: true,
                            image: true
                        }
                    },
                    _count: {
                        select: { Users: true },
                    },
                },
            });
        }

        const enterprise = await this.prisma.enterprise.findFirst({
            where: {
                id,
                Users: {
                    some: {
                        id: usersId,
                    },
                },
            },
            include: {
                Users: {
                    select: {
                        name: true,
                        email: true,
                        type_user: true,
                        image: true
                    }
                },
                _count: {
                    select: { Users: true },
                },
            },
        });

        if (!enterprise) {
            throw new ForbiddenException('Acesso negado - você não pertence a esta empresa.');
        }

        return enterprise;
    }

    //*atualiza em empresa
    async update(id: string, data: UpdateEnterpriseDto, gestorEmail: string): Promise<Enterprise | null> {
        const exist = await this.prisma.enterprise.findFirst({
            where: {
                id,
                gestorEmail,
            },
        })

        if (!exist) throw new ForbiddenException(`Usuário so pode atualizar informações de sua empresa.`)
        return await this.prisma.enterprise.update({ where: { id }, data })

    }

    async updateIceConfig(enterpriseId: string, dto: UpdateIceConfigDto) {
    const enterprise = await this.prisma.enterprise.findUnique({
      where: { id: enterpriseId },
    });

    if (!enterprise) {
      throw new NotFoundException('Empresa não encontrada para configurar o ICE.');
    }

    return this.prisma.iceConfig.upsert({
      where: { enterpriseId },
      update: {
        weightImpact: dto.weightImpact,
        weightConfidence: dto.weightConfidence,
        weightEase: dto.weightEase,
        cutoffPoint: dto.cutoffPoint,
      },
      create: {
        enterpriseId,
        weightImpact: dto.weightImpact,
        weightConfidence: dto.weightConfidence,
        weightEase: dto.weightEase,
        cutoffPoint: dto.cutoffPoint,
      },
    });
  }
    //*remove uma empresa
    async remove(id: string): Promise<Enterprise | null> {
        const enterprise = await this.prisma.enterprise.findUnique({ where: { id } })
        if (!enterprise) throw new NotFoundException('Empresa não encontrada')

        const coverImage = enterprise.coverImage as ImageObject;
        if (coverImage) await this.cloudinaryService.deleteImage(coverImage.public_id);

        const profileImage = enterprise.profileImage as ImageObject;
        if (profileImage) await this.cloudinaryService.deleteImage(profileImage.public_id);

        await this.prisma.$transaction(async (tx) => {
            // 1️⃣ Apaga vínculos
            await tx.challengeStrategicObjective.deleteMany({
                where: {
                    challenge: {
                        enterpriseId: id,
                    },
                },
            });

            // 2️⃣ Apaga desafios
            await tx.challenge.deleteMany({
                where: { id },
            });

            // 3️⃣ Apaga enterprise
            await tx.enterprise.delete({
                where: { id: id },
            });
        });

        return await this.prisma.enterprise.delete({ where: { id } })

    }


    //*rota publica para cadastrar nova empresa
    async createEnterprisePublic(data: CreateEnterpriseDto) {
        // Verifica duplicados
        const existing = await this.prisma.enterprise.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (existing) throw new ConflictException('Já existe uma empresa cadastrada com este CNPJ!');

        const emailEnterprise = await this.prisma.enterprise.findUnique({ where: { email: data.email } })
        if (emailEnterprise) throw new ConflictException('Já existe uma empresa cadastrada com este email')

        //verifica se já existe usuario com aquele email
        const foundEmail = await this.prisma.convite.findUnique({
            where: { email: data.gestorEmail }
        })

        if (foundEmail) throw new ConflictException(`ja existe um gestor cadastrado com este email`)

        // Cria empresa PENDING com gestorEmail
        const enterprise = await this.prisma.enterprise.create({
            data: {
                numeroGestor: data.numeroGestor,
                companyCode: data.companyCode,
                name: data.name,
                cnpj: data.cnpj,
                sector: data.sector,
                description: data.description,
                address: data.address,
                email: data.email,
                gestorEmail: data.gestorEmail,
                status: 'PENDING',
            },
        });

        return enterprise;
    }


    //* 2️⃣ Lista empresas pendentes (para admin aprovar)
    async getPendingEnterprises() {
        return this.prisma.enterprise.findMany({
            where: { status: 'PENDING' },
            orderBy: { createdAt: 'desc' },
        });
    }

    async approveEnterprise(enterpriseId: string) {
        // Busca a empresa
        const enterprise = await this.prisma.enterprise.findUnique({
            where: { id: enterpriseId },
        });
        if (!enterprise) throw new NotFoundException('Empresa não encontrada.');

        // Atualiza status
        await this.prisma.enterprise.update({
            where: { id: enterpriseId },
            data: { status: 'ACCEPTED' },
        });

        // Gera convite para gestor automaticamente
        const inviteResult = await this.inviteService.InviteGestor(
            enterprise.id,
            enterprise.gestorEmail,
            enterprise.name,
            enterprise.numeroGestor
        );

        return inviteResult;
    }


    //*atualizar foto da capa
    async coverImage(id: string, newImage?: Buffer) {
        const enterprise = await this.prisma.enterprise.findUnique({ where: { id } });
        if (!enterprise) throw new BadRequestException('Empresa não encontrada');

        let image = enterprise.coverImage as ImageObject | null;

        if (newImage) {
            if (image && image.public_id) {
                await this.cloudinaryService.deleteImage(image.public_id);
            }

            image = await this.cloudinaryService.uploadImage(newImage);
        }

        return this.prisma.enterprise.update({
            where: { id },
            data: {
                ...(newImage ? { coverImage: JSON.parse(JSON.stringify(image)) } : {}),
            },
            select: {
                coverImage: true,
            },
        });
    }

    //*atualizar foto de perfil
    async profileImage(id: string, newImage?: Buffer) {
        const enterprise = await this.prisma.enterprise.findUnique({ where: { id } });
        if (!enterprise) throw new BadRequestException('Empresa não encontrada');

        let image = enterprise.profileImage as ImageObject | null;

        if (newImage) {
            if (image && image.public_id) {
                await this.cloudinaryService.deleteImage(image.public_id);
            }

            image = await this.cloudinaryService.uploadImage(newImage);
        }

        return this.prisma.enterprise.update({
            where: { id },
            data: {
                ...(newImage ? { profileImage: JSON.parse(JSON.stringify(image)) } : {}),
            },
            select: {
                profileImage: true,
            },
        });
    }

    async findByName(name: string) {
        const enterprises = await this.prisma.enterprise.findMany({
            where: {
                name: {
                    contains: name, // busca parcial
                    mode: 'insensitive', // ignora maiúsculas/minúsculas
                },
            },
            orderBy: {
                name: 'asc',
            },
        });
        if (!enterprises.length) return []

        return enterprises;
    }

}


