// import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
// import { PreScreeningService } from './pre_screening.service';
// import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
// import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
// import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
// import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
// import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
// import { Roles } from 'src/Common/decorators/roles.decorator';
// import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
// import { VoteChallengeDto } from './dto/vote-challenge.dto';

// @Controller('pre-screening')
// export class PreScreeningController {
//   constructor(private readonly preScreeningService: PreScreeningService) { }

//   //*Votar em um desafio na etapa de pre-triagem
//   @Post('vote/:id/pre-screening')
//   @UseGuards(JwtAuthGuard, RolesGuard)
//   @ApiBearerAuth()
//   @ApiBody({ type: VoteChallengeDto })
//   @Roles('MANAGER','COLLABORATOR')
//   @ApiResponse({ status: 200, description: 'Votação registrada com sucesso.' })
//   @ApiOperation({ summary: 'votação da etapa de PRE TRIAGEM' })
//   async vote(
//     @Param('id') id: string,
//     @Body() body: { strategicAlignment: number; innovativePotential: number; businessRelevance: number },
//     @CurrentUser('userId') userId: string
//   ) {
//     return this.preScreeningService.voteChallenge(userId, id, body);
//   }

//   //*resultado da votação de etapa de pre triagem
//   @Get('result/:id/pre-screening')
//   @UseGuards(JwtAuthGuard, RolesGuard)
//   @ApiBearerAuth()
//   @ApiResponse({ status: 200, description: 'Dados retornados com sucesso.' })
//   @ApiOperation({ summary: 'Retorna a porcentagem e usuarios que votaram na etapa de PRE TRIAGEM' })
//   @Roles('MANAGER','COLLABORATOR')
//   async result(@Param('id') id: string, @CurrentUser() users: { userId: string }) {
//     return this.preScreeningService.calculateChallengePercentage(id, users.userId);
//   }
// }
