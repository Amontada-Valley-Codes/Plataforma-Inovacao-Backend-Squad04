import { ConflictException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { typeUser } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class InviteService {
    constructor(private jwt: JwtService, private prisma: PrismaService) { }

     generateInviteToken(payload: { email: string; type_user: string; enterpriseId: string }) : string{
      
        return this.jwt.sign(payload); // usa config do módulo
    }


}
