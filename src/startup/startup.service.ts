import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import * as fs from 'fs';
import path from "path";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateStartupDto } from './dto/create_startup';
import { UpdateStartupDto } from './dto/update_startup';
@Injectable()
export class ServiceStartup {
  constructor(private prisma: PrismaService) { }
  private readonly logger = new Logger(ServiceStartup.name)

  // ======================
  // CRUD STARTUPS
  // ======================

  async create(data: CreateStartupDto) {
    const exist = await this.prisma.startup.findUnique({ where: { cnpj: data.cnpj } })
    if (exist) throw new ConflictException('Empresa com esse cnpj já existe.')
    return this.prisma.startup.create({ data });
  }

  async findAll() {
    return this.prisma.startup.findMany();
  }

  async findOne(id: string) {
    const startup = await this.prisma.startup.findUnique({ where: { id } });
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


