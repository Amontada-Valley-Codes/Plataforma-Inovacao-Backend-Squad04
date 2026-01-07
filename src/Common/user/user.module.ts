import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryService } from 'src/Common/user/types/cloudinary.service';

@Module({
  controllers: [UserController],
  providers: [UserService, PrismaService,CloudinaryService]
})
export class UserModule {}
