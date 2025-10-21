import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { DetailedScreeningService } from './detailed_screening.service';
import { CreateTriagemDto } from './dto/create_triagem.dto';
import { UpdateTriagemDto } from './dto/update-triagem.dto';
import { ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { CurrentUser } from 'src/decorators/current-user.decorator';


@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('detailed-screening')
export class DetailedScreeningController {
    constructor(private readonly detailedScreeningService: DetailedScreeningService) { }

    @Post(':challengeId')
    @Roles('MANAGER', 'ADMINISTRATOR')
    @ApiBody({ type: CreateTriagemDto })
    @ApiParam({ name: 'challengeId', description: 'ID do desafio', example: '123e4567-e89b-12d3-a456-426614174000' })
    async createTriagem01(
        @Body() createTriagemDto: CreateTriagemDto,
        @Param('challengeId') challengeId: string,
        @CurrentUser('userId') userId: string
    ) {
        return this.detailedScreeningService.create(createTriagemDto, userId, challengeId);
    }

    @Get()
    findAll() {
        return this.detailedScreeningService.findAll();
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateTriagemDto: UpdateTriagemDto) {
        return this.detailedScreeningService.update(id, updateTriagemDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.detailedScreeningService.remove(id);
    }
}

