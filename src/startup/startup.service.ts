import { Injectable } from '@nestjs/common';
import { ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import * as fs from 'fs';
import path from "path";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class ServiceStartup {
  constructor(private prisma: PrismaService) { }

  async seedStartups() {
    const filePath = path.join(process.cwd(), 'src', 'startup', 'startups_20.json'); //rota do documento
    const data = fs.readFileSync(filePath, 'utf-8');
    const startups = JSON.parse(data);

    // for (const startup of startups) {
    //   // Upsert evita duplicados (usa CNPJ como chave única)
    //   await this.prisma.startup.upsert({
    //     where: { cnpj: startup.cnpj },
    //     update: { ...startup },
    //     create: {
    //       ...startup
    //     },
    //   });
    // }

    // this.logger.log(${startups.length} startups criadas com sucesso! ✅);
  }
  async onModuleInit() {
    await this.seedStartups();
  }

  // async findoll(filters: {
  //   segment?: string;
  //   problem?: string;
  //   technology?: string;
  // }) {
  //   return this.prisma.startup.findMany({
  //     where: {
  //       industry_segment: filters.segment ? filters.segment as any : undefined,
  //       problems_solved: filters.problem ? { has: filters.problem } : undefined,
  //       technologies_used: filters.technology ? { has: filters.technology } : undefined,
  //     },
  //   });
  // }



  async findAll() {
    return await this.prisma.startup.findMany()
  }

  // Filtrar por segmento (enum único)
  async segmentFilter(segment: segment) {
    return this.prisma.startup.findMany({
      where: { industry_segment: segment },
    });
  }

  // Filtrar por tecnologias (ao menos uma)
  async technologyFilter(tech: TechnologyUsed[]) {
    return this.prisma.startup.findMany({
      where: { technologies_used: { hasSome: tech } },
    });
  }

  // Filtrar por problemas resolvidos (ao menos um)
  async problemFilter(problems: ProblemSolved[]) {
    return this.prisma.startup.findMany({
      where: { problems_solved: { hasSome: problems } },
    });
  }

}


