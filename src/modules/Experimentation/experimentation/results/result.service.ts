import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createResultto } from '../dto/result.dto';

@Injectable()
export class ResultService {
    constructor(private readonly prisma: PrismaService) { }

    async create(pocId: string, data: createResultto) {
        return this.prisma.pocResultReport.create({ data: { pocId, ...data } })
    }

}