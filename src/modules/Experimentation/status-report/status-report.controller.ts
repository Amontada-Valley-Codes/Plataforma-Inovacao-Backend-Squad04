import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { StatusReportService } from './status-report.service';
import { CreateStatusReportDto } from './dto/create-status-report.dto';
import { UpdateStatusReportDto } from './dto/update-status-report.dto';
import { SendEmailDto } from './dto/send-email.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';

@ApiTags('Status Report')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('status-report')
export class StatusReportController {
  constructor(private readonly statusReportService: StatusReportService) { }

  @Post(':challengeId')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({
    summary: 'Criar Status Report',
    description: 'Cria um status report semanal vinculado a um desafio (challenge)',
  })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio (UUID)',
    example: 'f333f169-4d32-4058-bfc4-545d0fb4d2d9',
  })
  @ApiResponse({
    status: 201,
    description: 'Status Report criado com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Desafio não encontrado',
  })
  create(
    @Param('challengeId') challengeId: string,
    @Body() dto: CreateStatusReportDto,
  ) {
    return this.statusReportService.create(challengeId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar Status Reports',
    description: 'Retorna todos os status reports cadastrados',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de status reports retornada com sucesso',
  })
  findAll() {
    return this.statusReportService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar Status Report por ID',
    description: 'Retorna um status report específico pelo seu ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do Status Report',
    example: '9b3e92d4-9f94-4b7b-9b1c-3d9a4e2c8d21',
  })
  @ApiResponse({
    status: 200,
    description: 'Status Report encontrado',
  })
  @ApiResponse({
    status: 404,
    description: 'Status Report não encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.statusReportService.findOne(id);
  }

  @Put(':id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({
    summary: 'Atualizar Status Report',
    description: 'Atualiza parcialmente os dados de um status report',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do Status Report',
    example: '9b3e92d4-9f94-4b7b-9b1c-3d9a4e2c8d21',
  })
  @ApiResponse({
    status: 200,
    description: 'Status Report atualizado com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Status Report não encontrado',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStatusReportDto,
  ) {
    return this.statusReportService.update(id, dto);
  }

  @Delete(':id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({
    summary: 'Remover Status Report',
    description: 'Remove um status report pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do Status Report',
    example: '9b3e92d4-9f94-4b7b-9b1c-3d9a4e2c8d21',
  })
  @ApiResponse({
    status: 200,
    description: 'Status Report removido com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Status Report não encontrado',
  })
  remove(@Param('id') id: string) {
    return this.statusReportService.remove(id);
  }


  @Post(':id/send-email')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({
    summary: 'Enviar status report por e-mail',
    description: `
Envia o Status Report da PoC por e-mail para uma lista configurável de destinatários.

O conteúdo do e-mail é gerado automaticamente a partir dos campos:
- Avanços da semana
- Problemas encontrados
- Próximos passos

O envio fica registrado em histórico para auditoria.
    `,
  })
  @ApiParam({
    name: 'id',
    description: 'ID do Status Report',
    example: 'b8d3b372-352b-4e97-bccd-a1eda43779e9',
  })
  @ApiBody({
    type: SendEmailDto,
    description: 'Lista de destinatários do e-mail',
  })
  @ApiResponse({
    status: 200,
    description: 'Status report enviado com sucesso',
    schema: {
      example: {
        message: 'Status report enviado com sucesso',
        recipients: [
          'stakeholder@email.com',
          'gestor@email.com',
        ],
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Status Report não encontrado',
  })
  async sendEmail(
    @Param('id') statusReportId: string,
    @Body() dto: SendEmailDto,
    @CurrentUser('userId') userId: string
  ) {
    return this.statusReportService.sendEmail(
      statusReportId,
      dto,
      userId
    );
  }
}
