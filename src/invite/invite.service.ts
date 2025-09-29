import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class InviteService {
    constructor(private jwt: JwtService) { }

     generateInviteToken(payload: { email: string; user_type: string; enterpriseId: string }) : string{
      
        return this.jwt.sign(payload); // usa config do módulo
    }


}
