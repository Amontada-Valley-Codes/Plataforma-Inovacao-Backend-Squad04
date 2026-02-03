import { IsString, IsUUID } from "class-validator";

export class CreateChallengeGovernanceDto {
    @IsUUID()
    @IsString()
    challengeId: string;

    @IsUUID()
    @IsString()
    sponsorId: string;
}
