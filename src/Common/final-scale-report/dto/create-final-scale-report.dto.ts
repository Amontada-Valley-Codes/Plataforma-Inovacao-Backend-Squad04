import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateFinalScaleReportDto {
  @ApiProperty({
    description: 'Executive summary of the final scale decision',
    maxLength: 1000,
    example: 'This project is ready to scale based on positive KPIs...',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  executiveSummary: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  committeeApproved: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  businessCaseOk: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  operationalViable: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  strategicAligned: boolean;
}
