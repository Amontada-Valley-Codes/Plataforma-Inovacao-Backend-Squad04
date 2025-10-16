import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import * as fs from 'fs';
import path from "path";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateStartupDto } from './dto/create_startup';
import { UpdateStartupDto } from './dto/update_startup';
import { InviteService } from 'src/invite/invite.service';
@Injectable()
export class ServiceStartup {
  constructor(
    private prisma: PrismaService,
    private inviteService: InviteService,
  ) { }
  private readonly logger = new Logger(ServiceStartup.name)

  // ======================
  // CRUD STARTUPS
  // ======================

  async create(data: CreateStartupDto) {
    const exist = await this.prisma.startup.findUnique({ where: { cnpj: data.cnpj } })
    if (exist) throw new ConflictException('Startup com esse CNPJ já existe.')

    const emailexist = await this.prisma.users.findUnique({ where: { email: data.email } })
    if (emailexist) throw new ConflictException('Já existe um usuário cadastrado com este email')

    const emailStartup = await this.prisma.convite.findUnique({ where: { email: data.liderEmail } })
    if (emailStartup) throw new ConflictException('Já existe um usuário cadastrado com este email')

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
        pitch: data.pitch,
        useful_links: data.useful_links,
        description: data.description,
      }
    });

    const token = await this.inviteService.inviteStartupUser(startup.id, data.liderEmail)

    return { startup, token: token};
  }

  async findAll() {
    return this.prisma.startup.findMany({include: { users: {select: {name: true}} }});
  }

  async findOne(id: string) {
    const startup = await this.prisma.startup.findUnique({ where: { id }, include: {users: {select: {name: true}}} });
    if (!startup) throw new NotFoundException(`Startup ${id} não encontrada`);
    return startup;
  }

  async update(id: string, data: UpdateStartupDto) {
    await this.findOne(id); // valida se existe
    return this.prisma.startup.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id); // valida se existe
    return this.prisma.startup.delete({ where: { id } });
  }

  // ======================
  // FILTROS PERSONALIZADOS
  // ======================

  //*Filtrar por segmento (enum único)
  async segmentFilter(segment: segment) {
    return this.prisma.startup.findMany({
      where: { industry_segment: { equals: segment } },
    });
  }

  //*Filtrar por tecnologias (ao menos uma)
  async technologyFilter(tech: TechnologyUsed[]) {
    return this.prisma.startup.findMany({
      where: { technologies_used: { hasSome: tech } },
    });
  }

  //*Filtrar por problemas resolvidos (ao menos um)
  async problemFilter(problems: ProblemSolved[]) {
    return this.prisma.startup.findMany({
      where: { problems_solved: { hasSome: problems } },
    });
  }

  //*seed de startups
  async seedStartups() {
    const filePath = path.join(process.cwd(), 'src', 'startup', 'seed', 'startups_20.json'); //rota do documento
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


