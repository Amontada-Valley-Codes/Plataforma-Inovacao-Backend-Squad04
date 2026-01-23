import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { CompanySector, TreeType } from "@prisma/client";
import { Transform, Type } from "class-transformer";
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsOptional, IsString, MaxLength, ValidateNested } from "class-validator";

// DTO para os itens da Árvore (Recursivo)
export class ProblemTreeNodeDTO {
    @ApiProperty({
        description: 'Descrição do nó da árvore (o problema, a causa ou o efeito).',
        example: 'Baixa eficiência no atendimento ao cidadão',
    })
    @IsString()
    description: string;

    @ApiProperty({
        description: 'Define a função do nó na estrutura hierárquica.',
        enum: TreeType,
        example: TreeType.PROBLEM,
    })
    @IsEnum(TreeType)
    type: TreeType

    @ApiPropertyOptional({
        type: () => [ProblemTreeNodeDTO],
        description: 'Lista de sub-nós (filhos).',
        // Exemplo completo para o Swagger renderizar corretamente
        example: [
            {
                description: 'Sistemas de TI obsoletos',
                type: 'CAUSE',
                children: [
                    {
                        description: 'Falta de verba para atualização de hardware',
                        type: 'CAUSE',
                        children: []
                    }
                ]
            },
            {
                description: 'Aumento no tempo de espera nas filas',
                type: 'EFFECT',
                children: []
            }
        ]
    })
    @IsOptional()
    @IsArray()
    @Type(() => ProblemTreeNodeDTO)
    @ValidateNested({ each: true })
    children?: ProblemTreeNodeDTO[];
}

export class ProblemTreeNodeDTOUpdate extends PartialType(ProblemTreeNodeDTO) { }

// DTO para o Mapa da Empatia
export class MapEmpathyDTO {
    @ApiPropertyOptional({
        description: 'O que o usuário escuta de pessoas próximas, mídia ou ambiente',
        example: 'Colegas reclamam da falta de apoio psicológico na empresa',
        maxLength: 500,
    })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    listen?: string

    @ApiPropertyOptional({
        description: 'O que o usuário vê no seu dia a dia e no ambiente ao redor',
        example: 'Ambiente de trabalho com alta pressão e metas agressivas',
        maxLength: 500,
    })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    see?: string

    @ApiPropertyOptional({
        description: 'O que o usuário fala e faz no cotidiano',
        example: 'Diz que está tudo bem, mas apresenta sinais de estresse',
        maxLength: 500,
    })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    speakAndDo?: string

    @ApiProperty({
        description: 'Principais dores, frustrações e obstáculos do usuário',
        example: 'Burnout, ansiedade, falta de apoio emocional',
        maxLength: 500,
    })
    @IsString()
    @MaxLength(500)
    pains: string

    @ApiProperty({
        description: 'Principais ganhos, desejos e necessidades do usuário',
        example: 'Bem-estar, equilíbrio emocional, reconhecimento profissional',
        maxLength: 500,
    })
    @IsString()
    @MaxLength(500)
    gains: string
}
export class MapEmpathyUpdateDto extends PartialType(MapEmpathyDTO) { }

export class CreateImmersionDocumentDto {
    @ApiProperty({
        description: 'Ponto de Vista (Point of View) - Definição clara do problema baseado no usuário, necessidade e insight.',
        example: 'O jovem empreendedor precisa de uma forma simples de gerir finanças porque se sente sobrecarregado com planilhas complexas.',
        maxLength: 2000,
    })
    @IsString()
    @MaxLength(2000, { message: 'POV deve ter no máximo 2.000 caracteres' })
    POV: string;

    @ApiProperty({
        description: 'Como Poderíamos (How Might We) - Pergunta que transforma o problema em uma oportunidade de solução.',
        example: 'Como poderíamos simplificar o fluxo de caixa para que novos empreendedores gastem menos de 10 minutos por dia nisso?',
        maxLength: 1500,
    })
    @IsString()
    @MaxLength(1500, { message: 'HMW deve ter no máximo 1.500 caracteres' })
    HMW: string;


    // Stakeholders: IDs das áreas para o connect do Prisma
    @ApiProperty({
        description: 'Áreas envolvidas (Stakeholders). No formato multipart/form-data, pode ser enviado como string separada por vírgulas.',
        enum: CompanySector,
        isArray: true,
        example: [CompanySector.FINANCIAL, CompanySector.MARKETING],
    })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            return value.split(',');
        }
        return value;
    })
    @IsArray()
    @IsEnum(CompanySector, { each: true })
    @ArrayMaxSize(15, { message: 'Limite de 15 seleções de áreas envolvidas' })
    @ArrayMinSize(1)
    stakeholder: CompanySector[];
    // Adicionado para evitar o erro de validação (mesmo que não seja usado diretamente)
    @ApiPropertyOptional({
        description: 'Arquivos de evidência (Imagens, PDFs, Vídeos).',
        type: 'array',
        items: {
            type: 'string',
            format: 'binary',
        },
    })
    @IsOptional()
    @IsArray()
    evidenceObject?: any[];
}

export class ImmersionDocumentUpdate extends PartialType(CreateImmersionDocumentDto) { }