import { ForbiddenException, Injectable, NotFoundException, UseGuards } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) { }

  //*cria uma nova tag
  async create(dto: CreateTagDto, challengeId: string, userId: string) {
    return this.prisma.tag.create({ data: { tag: dto.tag, challengeId, userId } });
  }

  //*retorna todas as tags do desafio
  async findAll(challengeId: string) {
    return this.prisma.tag.findMany({
      where: { challengeId },
      orderBy: { createdAt: 'desc' }, select: { id: true, tag: true, userId: true, challengeId: true }
    });
  }

  //*retorna tag por id
  async findOne(id: string) {
    const tag = await this.prisma.tag.findUnique({ where: { id }, select: { id: true, tag: true } });
    if (!tag) throw new NotFoundException(`Tag com ID ${id} não encontrada`);
    return tag;
  }

  //*atualiza uma tag
  async update(id: string, data: UpdateTagDto, userId: string) {
    const exists = await this.prisma.tag.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Tag com ID ${id} não encontrada`);

    const relation = await this.prisma.tag.findFirst({ where: { id, userId } })
    if (!relation) throw new ForbiddenException('Apenas o criador da tag pode atualiza-la');

    return this.prisma.tag.update({
      where: { id },
      data, select: { tag: true, id: true }
    });
  }

  //*deleta uma tag
 async remove(
  tagId: string,
  user: { userId: string; type_user: string; enterpriseId?: string },
) {
  // 1️⃣ Busca a tag e suas relações
  const tag = await this.prisma.tag.findUnique({
    where: { id: tagId },
    include: {
      challenge: {
        select: { enterpriseId: true }, // pega a empresa dona do desafio
      },
      users: true, // autor da tag
    },
  });

  if (!tag) throw new NotFoundException('Tag não encontrada.');

  // 2️⃣ Verifica se é o criador da tag
  const isCreator = tag.userId === user.userId;

  // 3️⃣ Verifica se é gestor da mesma empresa
  const isGestorDaEmpresa =
    user.type_user === 'MANAGER' &&
    tag.challenge.enterpriseId === user.enterpriseId;

  // 4️⃣ Bloqueia se não for criador nem gestor da empresa
  if (!isCreator && !isGestorDaEmpresa) {
    throw new ForbiddenException('Você não tem permissão para apagar esta tag.');
  }

  // 5️⃣ Deleta a tag
  await this.prisma.tag.delete({
    where: { id: tagId },
  });

  return { message: 'Tag removida com sucesso.' };
}



}
