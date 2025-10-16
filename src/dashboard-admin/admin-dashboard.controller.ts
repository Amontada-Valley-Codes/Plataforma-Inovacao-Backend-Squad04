import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDashboardService } from './admin-dashboard.service';

@ApiTags('Admin Dashboard')
@Controller('admin/dashboard')
export class AdminDashboardController {
  constructor(private readonly dashboardService: AdminDashboardService) {}

  @Get()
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
