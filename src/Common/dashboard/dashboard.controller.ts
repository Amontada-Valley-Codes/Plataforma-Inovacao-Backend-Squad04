import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('/gestor')
    @Roles('MANAGER', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE')
    @ApiOperation({ summary: 'Obter métricas do gestor', description: 'Retorna as principais métricas relacionadas à empresa do gestor autenticado.', })
    async getMetrics(@CurrentUser() user: { enterpriseId: string }) {
        return this.dashboardService.getManagerMetrics(user.enterpriseId);
    }
}

