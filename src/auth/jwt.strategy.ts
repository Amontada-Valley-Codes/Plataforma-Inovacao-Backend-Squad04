import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: 'meu_segredo',
    });
  }

  //o que será retornado no token
  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email, user_type: payload.user_type, enterpriseId: payload.enterpriseId };
  }
}