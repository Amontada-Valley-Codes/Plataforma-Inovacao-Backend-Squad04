import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBody, ApiProperty } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';

@Controller('challenge')
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService){}

    @Post()
    @ApiBody({type:createChallengeDto})
    async createChallenge(@Body() data: createChallengeDto){
        return this.challengeService.createChallenge(data)
    }

    @ApiProperty({description:"listar os desafios cadastrados"})
    @Get()
    async getChallenge(){
        return this.challengeService.findAll()
    }

    @Get(':id')
    async findUnique(@Param('id') id:string){
        return this.challengeService.findChallenge(id)
    }

    @Put(':id')
    async UpdateChallenge(@Param('id') id: string,@Body() data:UpdateChallengeDto){
        return this.challengeService.updateChallege(id,data)
    }

    @Delete(':id')
    async deleteChallenge(@Param('id') id:string){
        return this.challengeService.deleteChallenge(id)
    }

    
}
