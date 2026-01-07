import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import * as fs from 'fs';
import path from "path";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateStartupDto } from './dto/create_startup';
import { UpdateStartupDto } from './dto/update_startup';
import { InviteService } from 'src/Common/invite/invite.service';
import { CloudinaryService } from 'src/Common/user/types/cloudinary.service';
import { ImageObject } from 'src/Common/user/types/image-object';
@Injectable()
export class ServiceStartup {
  constructor(
    private prisma: PrismaService,
    private inviteService: InviteService,
    private cloudinaryService: CloudinaryService
  ) { }
  private readonly logger = new Logger(ServiceStartup.name)

  //*criação de startup por administrador
  async create(data: CreateStartupDto) {
    const exist = await this.prisma.startup.findUnique({ where: { cnpj: data.cnpj } })
    if (exist) throw new ConflictException('Startup com esse CNPJ já existe.')

    const emailexist = await this.prisma.users.findUnique({ where: { email: data.email } })
    if (emailexist) throw new ConflictException('Já existe um usuário cadastrado com este email')

    const emailLider = await this.prisma.convite.findUnique({ where: { email: data.liderEmail } })
    if (emailLider) throw new ConflictException('Já existe um usuário cadastrado com este email')

    const emailStartup = await this.prisma.startup.findUnique({ where: { email: data.email } })
    if (emailStartup) throw new ConflictException('Já existe uma startup cadastrada com este email')
    const startup = await this.prisma.startup.create({
      data: {
        name: data.name,
        cnpj: data.cnpj,
        email: data.email,
        industry_segment: data.industry_segment,
        problems_solved: data.problems_solved,
        technologies_used: data.technologies_used,
        maturity_stage: data.maturity_stage,
        location: data.location,
        founders: data.founders,
        liderEmail: data.liderEmail,
        liderPhone: data.liderPhone,
        pitch: data.pitch,
        useful_links: data.useful_links,
        description: data.description,
        status: 'ACCEPTED'
      }
    });

    const token = await this.inviteService.inviteStartupUser(startup.id, data.liderEmail, data.liderPhone)

    return { startup, token: token };
  }

  //*Retorna todas as startups aprovadas
  async findAll() {
    return this.prisma.startup.findMany({ where: { status: 'ACCEPTED' }, include: { users: { select: { name: true } } } });
  }

  //*Retorna uma startup por id
  async findOne(id: string) {
    const startup = await this.prisma.startup.findUnique({ where: { id }, include: { users: { select: { name: true, email: true, id: true } } } });
    if (!startup) throw new NotFoundException(`Startup ${id} não encontrada`);
    return startup;
  }

  //*atualiza uma startup
  async update(id: string, data: UpdateStartupDto, liderEmail: string) {
    const exist = await this.prisma.startup.findFirst({
      where: {
        id,
        liderEmail,
      },
    })

    if (!exist) throw new ForbiddenException(`Usuário so pode atualizar informações de sua startup.`)
    return await this.prisma.startup.update({ where: { id }, data })
  }

  //*apaga uma startup
  async remove(id: string) {
    await this.findOne(id); // valida se existe
    return this.prisma.startup.delete({ where: { id } });
  }

  async createStartupPublic(data: CreateStartupDto) {
    // Verifica duplicados
    const exist = await this.prisma.startup.findUnique({ where: { cnpj: data.cnpj } })
    if (exist) throw new ConflictException('Startup com esse CNPJ já existe.')

    const emailexist = await this.prisma.users.findUnique({ where: { email: data.email } })
    if (emailexist) throw new ConflictException('Já existe um usuário cadastrado com este email')

    const emailLider = await this.prisma.convite.findUnique({ where: { email: data.liderEmail } })
    if (emailLider) throw new ConflictException('Já existe um usuário cadastrado com este email')

    const emailStartup = await this.prisma.startup.findUnique({ where: { email: data.email } })
    if (emailStartup) throw new ConflictException('Já existe uma startup cadastrada com este email')

    // Cria startup PENDING 
    const startup = await this.prisma.startup.create({
      data: {
        name: data.name,
        cnpj: data.cnpj,
        email: data.email,
        industry_segment: data.industry_segment,
        problems_solved: data.problems_solved,
        technologies_used: data.technologies_used,
        maturity_stage: data.maturity_stage,
        location: data.location,
        liderEmail: data.liderEmail,
        liderPhone: data.liderPhone,
        founders: data.founders,
        pitch: data.pitch,
        useful_links: data.useful_links,
        description: data.description,
        status: 'PENDING'
      }
    });

    return startup;
  }

  async getPendingStartup() {
    return this.prisma.startup.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async approveStartup(startupId: string) {
    // Busca a empresa
    const startup = await this.prisma.startup.findUnique({
      where: { id: startupId },
    });
    if (!startup) throw new NotFoundException('startup não encontrada.');
    if (startup.liderPhone === null) throw new NotFoundException('É necessário um número de telefone.')
    // Atualiza status
    const update = await this.prisma.startup.update({
      where: { id: startupId },
      data: { status: 'ACCEPTED' },
    });

    // Gera convite para lider automaticamente
    const token = await this.inviteService.inviteStartupUser(startup.id, startup.liderEmail, startup.liderPhone)

    return { update, token: token };
  }

  //*atualizar foto da capa
  async coverImage(id: string, newImage?: Buffer) {
    const startup = await this.prisma.startup.findUnique({ where: { id } });
    if (!startup) throw new BadRequestException('startup não encontrada');

    let image = startup.coverImage as ImageObject | null;

    if (newImage) {
      if (image && image.public_id) {
        await this.cloudinaryService.deleteImage(image.public_id);
      }

      image = await this.cloudinaryService.uploadImage(newImage);
    }

    return this.prisma.startup.update({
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
    const startup = await this.prisma.startup.findUnique({ where: { id } });
    if (!startup) throw new BadRequestException('startup não encontrada');

    let image = startup.profileImage as ImageObject | null;

    if (newImage) {
      if (image && image.public_id) {
        await this.cloudinaryService.deleteImage(image.public_id);
      }

      image = await this.cloudinaryService.uploadImage(newImage);
    }

    return this.prisma.startup.update({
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
    const startup = await this.prisma.startup.findMany({
      where: {
        status: 'ACCEPTED',
        name: {
          contains: name, // busca parcial
          mode: 'insensitive', // ignora maiúsculas/minúsculas
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
    if (!startup.length) return []

    return startup;
  }

  //*retornar os dados so daquela startup
  async findStartup(id: string, usersId: string) {
    const enterprise = await this.prisma.startup.findFirst({
      where: {
        id,
        users: {
          some: {
            id: usersId,
          },
        },
      },
      include: {
        users: {
          select: {
            name: true,
            email: true,
            type_user: true,
            image: true
          }
        },
        _count: {
          select: { users: true },
        },
      },
    });

    if (!enterprise) {
      throw new ForbiddenException('Acesso negado - você não pertence a esta empresa.');
    }

    return enterprise;
  }


  // ======================
  // FILTROS PERSONALIZADOS
  // ======================

  //*Filtrar por segmento (enum único)
  async segmentFilter(segment: segment) {
    return this.prisma.startup.findMany({
      where: { industry_segment: { equals: segment }, status: 'ACCEPTED' },
    });
  }

  //*Filtrar por tecnologias (ao menos uma)
  async technologyFilter(tech: TechnologyUsed[]) {
    return this.prisma.startup.findMany({
      where: { technologies_used: { hasSome: tech }, status: 'ACCEPTED' },
    });
  }

  //*Filtrar por problemas resolvidos (ao menos um)
  async problemFilter(problems: ProblemSolved[]) {
    return this.prisma.startup.findMany({
      where: { problems_solved: { hasSome: problems }, status: 'ACCEPTED' },
    });
  }

  //*seed de startups
  async seedStartups() {
    const filePath = path.join(process.cwd(), 'src','modules', 'Startup', 'seed', 'startups_20.json'); //rota do documento
    const data = fs.readFileSync(filePath, 'utf-8');
    const startups = JSON.parse(data);

    for (const startup of startups) {
      // Upsert evita duplicados (usa CNPJ como chave única)
      await this.prisma.startup.upsert({
        where: { cnpj: startup.cnpj },
        update: { ...startup },
        create: {
          ...startup
        },
      });
    }

    this.logger.log(`${startups.length} startups criadas com sucesso! `);
  }
  async onModuleInit() {
    await this.seedStartups();
  }

}


