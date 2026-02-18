import { Injectable, NestMiddleware } from '@nestjs/common';
import { userContextStorage } from '../user-context';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class UserContextMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    const authHeader = req.headers.authorization;
    let userId: string | null = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.decode(token) as any;
        userId = decoded?.id || decoded?.sub;
      } catch (err) {
        console.error('[MIDDLEWARE] Erro ao decodificar token:', err.message);
      }
    }

    if (userId) {
      userContextStorage.run({ userId }, () => next());
    } else {
      next();
    }
  }
}