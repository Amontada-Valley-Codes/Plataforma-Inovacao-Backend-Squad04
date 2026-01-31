import { Body, Controller, Param, Post } from "@nestjs/common";
import { ResultService } from "./result.service";
import { createResultto } from "../dto/result.dto";
import { ApiBody } from "@nestjs/swagger";

@Controller('experimentation')
export class ResultController {
    constructor(private readonly service: ResultService) { }

    @Post('poc/result/:pocId')
    @ApiBody({ type: createResultto })
    async create(@Param('pocId') pocId: string, @Body() data: createResultto) {
        return this.service.create(pocId, data)
    }

}