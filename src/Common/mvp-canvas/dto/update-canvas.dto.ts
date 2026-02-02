import { PartialType } from '@nestjs/mapped-types';
import { CreateMvpCanvasDto } from './create-canvas.dto';

export class UpdateMvpCanvasDto extends PartialType(CreateMvpCanvasDto) {}
