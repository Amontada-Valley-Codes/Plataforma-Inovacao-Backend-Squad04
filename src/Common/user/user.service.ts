import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from './types/cloudinary.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ImageObject } from './types/image-object';
import { typeUser } from '@prisma/client';
import * as bcrypt from 'bcrypt';
@Injectable()
export class UserService {
    constructor(private prisma: PrismaService, private readonly cloudinaryService: CloudinaryService) { }

    async update(id: string, newdata: UpdateUserDto, newImage?: Buffer) {
        const user = await this.prisma.users.findUnique({ where: { id } });
        if (!user) throw new BadRequestException('Usuário não encontrado');

        let image = user.image as ImageObject | null;

        if (newImage) {
            if (image && image.public_id) {
                await this.cloudinaryService.deleteImage(image.public_id);
            }

            image = await this.cloudinaryService.uploadImage(newImage);
        }

        // Criptografa nova senha, se enviada
        if (newdata.password) {
            const salt = await bcrypt.genSalt(10);
            newdata.password = await bcrypt.hash(newdata.password, salt);
        }

        return this.prisma.users.update({
            where: { id },
            data: {
                ...newdata,
                ...(newImage ? { image: JSON.parse(JSON.stringify(image)) } : {}),
            },
            select: {
                name: true,
                email: true,
                phone: true,
                image: true
            },
        });
    }


    //RETORNAR TODOS OS USUARIO
    async findAll(enterpriseId: string, TypeUser: typeUser) {
        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.users.findMany({
                include: {
                    Enterprise: { select: { name: true } },
                    Startup: { select: { name: true } }
                },
                omit: { password: true }
            });
        }
        const users = await this.prisma.users.findMany({
            where: {
                enterpriseId,
            }, include: { Enterprise: { select: { name: true } } },
            omit: {
                password: true
            }
        })
        return users
    }

    //RETORNAR TODOS OS USUARIO COM PAGINAÇÃO
    async findAllPagination(page, limit, enterpriseId: string, TypeUser: typeUser) {
        const skip = (page - 1) * limit;

        if (!enterpriseId && TypeUser === typeUser.ADMINISTRATOR) {
            const [data, total] = await Promise.all([
                this.prisma.users.findMany({
                    skip,
                    take: limit,
                    include: {
                        Enterprise: { select: { name: true } },
                        Startup: { select: { name: true } }
                    },
                    omit: { password: true }
                }),
                this.prisma.users.count()
            ]);

            return {
                data,
                total,
                page,
                lastPage: Math.ceil(total / limit)
            };
        }

        const whereCondition = enterpriseId ? { enterpriseId } : { id: '0' };
        const [users, total] = await Promise.all([
            this.prisma.users.findMany({
                where: whereCondition,
                skip,
                take: limit,
                include: { Enterprise: { select: { name: true } } },
                omit: { password: true }
            }),
            this.prisma.users.count({ where: { enterpriseId } })
        ]);

        return {
            data: users,
            total,
            page,
            lastPage: Math.ceil(total / limit)
        };
    }


    //DELETAR USUARIO
    async remove(id: string, enterpriseId: string) {
        const user = await this.prisma.users.findUnique({ where: { id } });
        if (!user) throw new BadRequestException('usuario não encontrado');

        const exist = await this.prisma.users.findFirst({
            where: {
                id,
                enterpriseId,
            },
        })
        if (exist === null) throw new NotFoundException('Este usuario não pertence a sua empresa.')

        const image = user.image as ImageObject;
        if (image) await this.cloudinaryService.deleteImage(image.public_id);

        const deleteUser = await this.prisma.$transaction([
            this.prisma.convite.deleteMany({
                where: { email: user.email },
            }),
            this.prisma.users.delete({
                where: { id },
            }),
        ]);

        return deleteUser

    }

    //RETORNAR USUARIO POR ID
    async findOne(id: string, enterpriseId: string, TypeUser: typeUser) {
        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.users.findUnique({ where: { id }, omit: { password: true } });
        }

        const exist = await this.prisma.users.findFirst({
            where: {
                id,
                enterpriseId,
            },
            include: {
                Enterprise: { select: { name: true } }
            },
            omit: {
                password: true
            }
        })
        if (exist === null) throw new NotFoundException('Este usuario não pertence a sua empresa.')
        return exist
    }

    //*retorna os dados do usuario logado.
    async ByUser(id: string) {
        const user = await this.prisma.users.findUnique({
            where: { id },
            include: {
                Enterprise: { select: { name: true } },
                Startup: { select: { name: true } }
            }, omit: { password: true }
        })
        if (!user) throw new NotFoundException('usuario não encontrado')

        return user
    }

}
