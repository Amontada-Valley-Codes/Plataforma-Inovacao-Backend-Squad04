import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsJSON, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateExperimentationDto {
    // @ApiProperty({
    //     example: 'Validar integração com sensores IoT',
    //     description: 'Objetivo principal da fase de experimentação.',
    // })
    // @IsString()
    // objective: string;

    // @ApiProperty({
    //     example: 'Protótipo funcional entregue até o final do trimestre',
    //     description: 'Descrição da entrega mínima esperada.',
    // })
    // @IsString()
    // minDelivery: string;

    // @ApiProperty({
    //     example: '2025-12-15',
    //     description: 'Prazo limite para a experimentação.',
    // })
    // @IsString()
    // deadline: string;

    // @ApiProperty({
    //     example: 'Ambiente interno de testes da empresa',
    //     description: 'Local ou ambiente onde a experimentação será executada.',
    // })
    // @IsString()
    // testEnvironment: string;

    // @ApiProperty({
    //     example: 4,
    //     description: 'Nível de maturidade atual do experimento (1 a 5).',
    //     minimum: 1,
    //     maximum: 5,
    // })
    // @IsNumber()
    // maturityLevel: number;

    // @ApiProperty({
    //     example: [
    //         { "empresa": "Maria Silva", "startup": "Gerente" }
    //     ],
    //     description: 'Responsáveis',
    // })
    // @IsArray()
    // responsible: Record<string, any>[];

}
