import { Injectable } from '@nestjs/common';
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

    // this.logger.log(${startups.length} startups criadas com sucesso! ✅);
  }
  async onModuleInit() {
    await this.seedStartups();
  }

  

  async findAll() {
    return await this.prisma.startup.findMany()
  }


}
