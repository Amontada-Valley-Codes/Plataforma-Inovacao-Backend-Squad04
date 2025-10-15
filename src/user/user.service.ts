import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from './types/cloudinary.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ImageObject } from './types/image-object';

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
                image: true,
            },
        });
    }


    //RETORNAR TODOS OS USUARIO
    async findAll() {
        return await this.prisma.users.findMany()
    }


    //DELETAR USUARIO
    async remove(id: string) {
        const user = await this.prisma.users.findUnique({ where: { id } });
        if (!user) throw new BadRequestException('usuario não encontrado');

        const image = user.image as ImageObject;
        if(image) await this.cloudinaryService.deleteImage(image.public_id);

        return await this.prisma.users.delete({ where: { id }, select:{name:true} });
    
    }

    //RETORNAR USUARIO POR ID
    async findOne(id: string) {
        const user = await this.prisma.users.findUnique({ where: { id } });
        if (!user) throw new NotFoundException(`usuario ${id} não encontrada`);
        return user;
    }

}
