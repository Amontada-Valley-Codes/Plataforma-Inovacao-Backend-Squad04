import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import { PocService } from "./poc.service";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { createPocDto, createPocHypothesesDto, createPocIndicatorDto, UpdatePocDto, UpdatePocHypothesesDto, UpdatePocIndicatorDto } from "../dto/poc.dto";
import { JwtAuthGuard } from "src/Common/auth/guards/jwt.guard";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { Roles } from "src/Common/decorators/roles.decorator";

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('experimentation')
export class PocController {
  constructor(private readonly service: PocService) { }

  //*Cria Poc com informações iniciais
  @Post('poc/:experimentationId')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({
    summary: 'Criar Canvas da PoC',
    description: 'Cria o Canvas da PoC vinculado a uma experimentação',
  })
  @ApiParam({
    name: 'experimentationId',
    description: 'ID da experimentação',
    example: 'b5a1f5f2-7d4c-4c62-bf1c-9d9a6fbd1234',
  })
  @ApiBody({ type: createPocDto })
  @ApiResponse({
    status: 201, description: 'PoC criada com sucesso.', schema: {
      example: {
        "id": "d95e424f-747b-4210-a2c1-fd75bfb05551",
        "objective": "Validar a viabilidade da solução em ambiente controlado",
        "scope": "A PoC irá testar a solução com um grupo restrito de usuários...",
        "createdAt": "2026-01-28T01:36:11.547Z",
        "updatedAt": "2026-01-28T01:36:11.547Z",
        "experimentationId": "d1800da8-1e43-43f3-8b9d-f63d280bc58c"
      }
    },
  })
  @ApiResponse({ status: 404, description: 'Experimentação não encontrada.' })
  @ApiResponse({ status: 409, description: 'Já existe PoC vinculada à experimentação.' })
  async createPoc(@Param('experimentationId') experimentationId: string, @Body() data: createPocDto) {
    return this.service.createPoc(experimentationId, data);
  }

  //*atualiza dados iniciais da poc
  @Put('poc/:id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Atualizar dados iniciais da PoC' })
  @ApiParam({
    name: 'id',
    description: 'ID da PoC',
    example: '9c8d7e6f-1234-5678-9101-abcdefabcdef',
  })
  @ApiBody({ type: UpdatePocDto })
  @ApiResponse({ status: 200, description: 'PoC atualizada com sucesso.' })
  @ApiResponse({ status: 404, description: 'PoC não encontrada.' })
  async updatePoc(@Param('id') id: string, @Body() data: UpdatePocDto) {
    return this.service.updatePoc(id, data);
  }

  //*retorna dados referente a poc
  @Get('poc/:id')
  @ApiOperation({ summary: 'Buscar Canvas da PoC', description: 'Retorna a PoC com hipóteses e indicadores' })
  @ApiParam({ name: 'id', description: 'ID da PoC' })
  @ApiResponse({
    status: 200, description: 'PoC encontrada.', schema: {
      example: {
        "id": "d95e424f-747b-4210-a2c1-fd75bfb05551",
        "objective": "Validar a viabilidade da solução em ambiente controlado",
        "scope": "A PoC irá testar a solução com um grupo restrito de usuários...",
        "createdAt": "2026-01-28T01:36:11.547Z",
        "updatedAt": "2026-01-28T01:36:11.547Z",
        "experimentationId": "d1800da8-1e43-43f3-8b9d-f63d280bc58c",
        "pocHypotheses": [],
        "poCIndicators": []
      }
    },
  })
  @ApiResponse({ status: 404, description: 'PoC não encontrada.' })
  async findUniquePoc(@Param('id') id: string) {
    return this.service.findUniquePoc(id);
  }

  //*deleta poc
  @Delete('poc/:id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Excluir Canvas da PoC' })
  @ApiParam({ name: 'id', description: 'ID da PoC' })
  @ApiResponse({ status: 200, description: 'PoC deletada com sucesso.' })
  @ApiResponse({ status: 404, description: 'PoC não encontrada.' })
  deletePoc(@Param('id') id: string) {
    return this.service.deletePoc(id);
  }

  //!--------- hipótese da poc---------

  //*cria hipótese da poc
  @Post('poc/:pocId/hypotheses')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Criar hipótese da PoC' })
  @ApiParam({ name: 'pocId', description: 'ID da PoC' })
  @ApiBody({ type: createPocHypothesesDto })
  @ApiResponse({
    status: 201, description: 'Hipótese criada com sucesso.', schema: {
      example: {
        "id": "6d67cf0e-1850-47a7-9384-3844bc98d0ff",
        "description": "Usuários irão aderir à solução com facilidade",
        "status": "PENDING",
        "pocId": "d95e424f-747b-4210-a2c1-fd75bfb05551"
      }
    },
  })
  @ApiResponse({ status: 404, description: 'PoC não encontrada.' })
  async createPocHypotheses(@Param('pocId') pocId: string, @Body() data: createPocHypothesesDto) {
    return this.service.createPocHypotheses(pocId, data);
  }

  //*atualiza hipótese da poc
  @Put('poc/:id/hypotheses')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Atualizar hipótese da PoC' })
  @ApiParam({ name: 'id', description: 'ID da hipótese', example: 'aa3b2c10-91e2-4f93-b70f-123456789abc' })
  @ApiBody({ type: UpdatePocHypothesesDto })
  @ApiResponse({ status: 200, description: 'Hipótese atualizada.' })
  @ApiResponse({ status: 404, description: 'Hipótese não encontrada.' })
  async updateHypothesis(@Param('id') id: string, @Body() data: UpdatePocHypothesesDto) {
    return this.service.updateHypoheses(id, data);
  }

  //*deleta hipótese pelo ID
  @Delete('poc/:id/hypotheses')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Excluir hipótese da PoC' })
  @ApiParam({ name: 'id', description: 'ID da hipótese', example: 'aa3b2c10-91e2-4f93-b70f-123456789abc' })
  @ApiResponse({ status: 200, description: 'Hipótese deletada.' })
  @ApiResponse({ status: 404, description: 'Hipótese não encontrada.' })
  async deleteHypothesis(@Param('id') id: string) {
    return this.service.deleteHypohese(id);
  }

  //!--------- indicadores da poc---------

  //*cria indicadores da poc
  @Post('poc/:pocId/indicators')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Adicionar indicador à PoC', description: 'Adiciona indicador próprio ou reutiliza KPI existente' })
  @ApiParam({ name: 'pocId', description: 'ID da PoC', example: '13e43b51-ea36-4a19-b4ee-3c02e66b86d2' })
  @ApiBody({ type: createPocIndicatorDto })
  @ApiResponse({
    status: 201, description: 'Indicador criado com sucesso.', schema: {
      example: {
        "id": "e9775566-7ed0-43e1-b3f6-73cc83445ac6",
        "name": "Taxa de adesão",
        "target": "80%",
        "pocId": "d95e424f-747b-4210-a2c1-fd75bfb05551",
        "kpiId": null,
        "createdAt": "2026-01-28T01:40:05.022Z"
      }
    },
  })
  @ApiResponse({ status: 404, description: 'PoC não encontrada.' })
  async createPoCIndicator(@Param('pocId') pocId: string, @Body() data: createPocIndicatorDto) {
    return this.service.createPoCIndicator(pocId, data);
  }

  //*atualizar indicador
  @Put('poc/:id/indicators')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Atualizar indicador da PoC' })
  @ApiParam({ name: 'id', description: 'ID do indicador', example: 'bb3b2c10-91e2-4f93-b70f-987654321abc' })
  @ApiBody({ type: UpdatePocIndicatorDto })
  @ApiResponse({ status: 200, description: 'Indicador atualizado.' })
  @ApiResponse({ status: 404, description: 'Indicador não encontrado.' })
  async updateIndicator(@Param('id') id: string, @Body() data: UpdatePocIndicatorDto) {
    return this.service.updatePocIndicator(id, data);
  }

  //*deleta indicador pelo ID
  @Delete('poc/:id/indicators')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
  @ApiOperation({ summary: 'Excluir indicador da PoC' })
  @ApiParam({ name: 'id', description: 'ID do indicador', example: 'bb3b2c10-91e2-4f93-b70f-987654321abc' })
  @ApiResponse({ status: 200, description: 'Indicador deletado.' })
  @ApiResponse({ status: 404, description: 'Indicador não encontrado.' })
  deleteIndicator(@Param('id') id: string) {
    return this.service.deleteIndicador(id);
  }
}
