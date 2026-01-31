import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

import { ENTERPRISE_SEED } from './data/enterprise.seed';
import { USERS_SEED, DEFAULT_PASSWORD } from './data/users.seed';
import { STARTUP_SEED } from './data/startup.seed';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    this.logger.log('🌱 Iniciando seed do banco...');

    const enterprise = await this.createEnterprise();
    const startup = await this.createStartup();

    await this.createEnterpriseUsers(enterprise.id);
    await this.createStartupUser(startup.id);

    this.logger.log('✅ Seed finalizado com sucesso');
  }

  // ---------------- ENTERPRISE ----------------

  private async createEnterprise() {
    const existing = await this.prisma.enterprise.findUnique({
      where: { cnpj: ENTERPRISE_SEED.cnpj },
    });

    if (existing) {
      this.logger.warn('Enterprise já existe, reutilizando...');
      return existing;
    }

    return this.prisma.enterprise.create({
      data: ENTERPRISE_SEED,
    });
  }

  // ---------------- STARTUP ----------------

  private async createStartup() {
    const existing = await this.prisma.startup.findUnique({
      where: { cnpj: STARTUP_SEED.cnpj },
    });

    if (existing) {
      this.logger.warn('Startup já existe, reutilizando...');
      return existing;
    }

    return this.prisma.startup.create({
      data: STARTUP_SEED,
    });
  }

  // ---------------- USERS ENTERPRISE ----------------

  private async createEnterpriseUsers(enterpriseId: string) {
    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    for (const user of USERS_SEED.filter(u => u.type_user !== 'STARTUP')) {
      const exists = await this.prisma.users.findUnique({
        where: { email: user.email },
      });

      if (exists) {
        this.logger.warn(`Usuário ${user.email} já existe`);
        continue;
      }

      await this.prisma.users.create({
        data: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          sector: user.sector,
          type_user: user.type_user,
          password: hashedPassword,
          enterpriseId,
        },
      });

      this.logger.log(`👤 Usuário ${user.email} criado`);
    }
  }

  // ---------------- USER STARTUP ----------------

  private async createStartupUser(startupId: string) {
    const email = 'startup@io.com';

    const exists = await this.prisma.users.findUnique({
      where: { email },
    });

    if (exists) {
      this.logger.warn('Usuário STARTUP já existe');
      return;
    }

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    await this.prisma.users.create({
      data: {
        name: 'Usuário Startup',
        email,
        phone: '5511991111111',
        sector: 'ADMINISTRATIVE',
        type_user: 'STARTUP',
        password: hashedPassword,
        startupId,
      },
    });

    this.logger.log('🚀 Usuário STARTUP criado e vinculado à Startup');
  }
}
