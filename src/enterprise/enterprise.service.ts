import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { Enterprise, Prisma } from '@prisma/client';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';

@Injectable()
export class EnterpriseService {
    constructor(private readonly prisma: PrismaService){}
    async createEnterprise (data: CreateEnterpriseDto){
        const cnpj = await this.prisma.enterprise.findUnique({where:{cnpj:data.cnpj}})
        if(cnpj) throw new ConflictException("empresa ja cadastrada!")
            return await this.prisma.enterprise.create({data})
    }

    async findMany(){return await this.prisma.enterprise.findMany()}

    async findOne(id: string): Promise<Enterprise | null> {
        const foundUser = await this.prisma.enterprise.findUnique(
            { where: { id } }
        )
        if (!foundUser) {
            throw new NotFoundException(
                `empresa com o ID ${id} não encontrado!`)
        }
        return foundUser
    }

     async update(id: string, data: UpdateEnterpriseDto): Promise<Enterprise| null>{
        const foundId = await this.prisma.enterprise.findUnique({where:{id}})

        if(!foundId){
            throw new NotFoundException(`empresa com o ID ${id} não encontrado!`)
        }
        return await this.prisma.enterprise.update({where: {id}, data})
        
    }

    async remove (id: string): Promise<Enterprise| null> {
        
        try{
            return await this.prisma.enterprise.delete({where:{id}})
        } catch {
            throw new NotFoundException(
                `empresa com o ID ${id} não encontrado!`)
        }

    }
    

}


