import { Controller, Get, Param } from '@nestjs/common';
import { ServiceStartup } from './startup.service';

@Controller('startup')
export class startupController {
    constructor(private readonly service: ServiceStartup) { }
    @Get()
    async findAll() {
        return await this.service.findAll()
    }
}