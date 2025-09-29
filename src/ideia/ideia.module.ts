import { Module } from '@nestjs/common';
import { IdeiaService } from './ideia.service';
import { IdeiaController } from './ideia.controller';

@Module({
  providers: [IdeiaService],
  controllers: [IdeiaController]
})
export class IdeiaModule {}
