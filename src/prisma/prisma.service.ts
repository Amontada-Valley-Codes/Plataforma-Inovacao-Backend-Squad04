import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { userContextStorage } from "../Common/user-context";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly auditedModels = [
    'Challenge', 'Ideia', 'checklist', 'experimentation', 'Comments_funnel',
    'Match', 'Tag', 'PreScreening', 'ChallengeForm', 'DetailedScreening',
    'MvpCanvas', 'BuyMaterialization', 'Sponsor', 'StatusReport', 'FormResponse',
    'QuestionResponse',
  ];

  private readonly logClient = new PrismaClient();
  private extendedClient: any;

  async onModuleInit() {
    await this.$connect();
    await this.logClient.$connect();

    this.extendedClient = this.setupExtensions();

    Object.assign(this, this.extendedClient);
    
  }

  private setupExtensions() {
    const _service = this;

    return this.$extends({
      query: {
        $allModels: {
          async update({ model, args, query }) {
            const oldData = await (_service as any)[model].findUnique({ where: args.where });

            const result = await query(args);

            const newData = await (_service as any)[model].findUnique({ where: args.where });

            await _service.saveAuditLog(model, 'UPDATE', oldData, newData);
            return result;
          },
          async create({ model, args, query }) {
            const result = await query(args);

            const newData = await (_service as any)[model].findUnique({
              where: { id: result.id }
            });

            await _service.saveAuditLog(model, 'CREATE', null, newData);
            return result;
          },
          async delete({ model, args, query }) {
            const oldData = await (_service as any)[model].findUnique({ where: args.where });
            const result = await query(args);
            await _service.saveAuditLog(model, 'DELETE', oldData, null);
            return result;
          },
        },
      },
    });
  }

  private async saveAuditLog(model: string, action: any, oldData: any, newData: any) {
    const ctx = userContextStorage.getStore();

    if (!this.auditedModels.includes(model) || !ctx?.userId) return;

    const data = newData || oldData;

    if (!this.auditedModels.includes(model)) {
        console.warn(`[AUDIT] Modelo ${model} não está na lista de auditados.`);
        return;
    }
    
    if (!ctx?.userId) {
        console.warn(`[AUDIT] Bloqueado: Usuário não identificado no contexto.`);
        return;
    }

    const challengeId = model === 'Challenge' ? data?.id : data?.challengeId;

    if (!challengeId) {
        console.error(`[AUDIT] ERRO: challengeId não encontrado para o modelo ${model}. Verifique se o campo existe em:`, data);
        return;
    }

    try {
      const formatData = (Data: any) => {
        if (!Data) return null;
        const cleanData = { ...Data };

        const fieldsToRemove = ['id', 'createdAt', 'updatedAt', 'challengeId', 'userId', 'enterpriseId'];
        fieldsToRemove.forEach(field => delete cleanData[field]);

        Object.keys(cleanData).forEach(key => {
          if (cleanData[key] === null || cleanData[key] === undefined) {
            delete cleanData[key];
          }
        });

        return cleanData;
      }
      const isDeepEqual = (obj1: {}, obj2: {}) => {
        return JSON.stringify(formatData(obj1)) === JSON.stringify(formatData(obj2));
      };
      if (!isDeepEqual(oldData, newData)) {
        await this.logClient.challengeHistory.create({
          data: {
            challengeId,
            action,
            entity: model,
            entityId: data.id,
            oldData: oldData || undefined,
            newData: newData || undefined,
            userId: ctx.userId,
          },
        }); 
      }
    } catch (e) {
      console.error('❌ Erro no histórico:', e.message);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.logClient.$disconnect();
  }
}