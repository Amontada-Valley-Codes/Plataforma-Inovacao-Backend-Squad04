import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('/gestor')
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'Obter métricas do gestor', description: 'Retorna as principais métricas relacionadas à empresa do gestor autenticado.', })
    async getMetrics(@CurrentUser() user: { enterpriseId: string }) {
        return this.dashboardService.getManagerMetrics(user.enterpriseId);
    }
}

