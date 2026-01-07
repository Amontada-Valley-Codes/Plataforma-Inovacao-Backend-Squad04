import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDashboardService } from './admin-dashboard.service';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Admin Dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('admin/dashboard')
export class AdminDashboardController {
  constructor(private readonly dashboardService: AdminDashboardService) { }

  @Get()
  @Roles('ADMINISTRATOR')
  @ApiOperation({
    summary: 'Obtém dados consolidados da dashboard administrativa',
    description:
      'Retorna totais de empresas, desafios, ideias, e gráficos de desempenho e participação.',
  })
  @ApiResponse({
    status: 200,
    description: 'Dados da dashboard retornados com sucesso.',
  })
  async getDashboard() {
    return this.dashboardService.getAdminDashboard();
  }
}
