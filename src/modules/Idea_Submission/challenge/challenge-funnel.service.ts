import { BadRequestException, ForbiddenException, Injectable } from "@nestjs/common";
import { ChallengeStatus, Users } from "@prisma/client";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class ChallengeFunnelService {
    constructor(private prisma: PrismaService) { }

    private isManager(user: Users) {
        return user.type_user === 'MANAGER';
    }

    async validateTransition(
        challenge: any,
        from: ChallengeStatus,
        to: ChallengeStatus,
        user: Users,
    ) {
        if (from === to) return;

        switch (`${from}->${to}`) {
            case 'GENERATION->PRE_SCREENING':
                return this.validateGenerationToPreScreening(challenge, user);

            case 'PRE_SCREENING->DETAILED_SCREENING':
                return this.validatePreScreeningToDetailed(challenge, user);

            case 'DETAILED_SCREENING->MATERIALIZATION':
                return this.validateDetailedToMaterialization(challenge, user);

            case 'MATERIALIZATION->EXPERIMENTATION':
                return this.validateMaterializationToExperimentation(challenge, user);

            case 'EXPERIMENTATION->SCALE':
                return this.validateExperimentationToScale(challenge, user);

            case 'SCALE->APPROVE':
                return this.validateScaleToApprove(challenge, user);

            default:
                throw new BadRequestException(
                    `Transição inválida: ${from} → ${to}`,
                );
        }
    }


    private validateGenerationToPreScreening(challenge, user: Users) {
        if (user.type_user !== 'INNOVATION_TEAM' && !this.isManager(user))
            throw new ForbiddenException('Apenas o Time de Inovação pode avançar');

        if (!challenge.strategicObjective?.length)
            throw new BadRequestException('Defina pelo menos um objetivo estratégico');

        if (!challenge.problemDescription)
            throw new BadRequestException('Descrição do problema obrigatória');

        if (!challenge.expectedImpacts)
            throw new BadRequestException('Impactos esperados obrigatórios');

        if (!challenge.involvedAreas?.length)
            throw new BadRequestException('Informe áreas envolvidas');
    }

    private validatePreScreeningToDetailed(challenge, user: Users) {
        if (user.type_user !== 'TRANSFORMATION_OFFICE' && !this.isManager(user))
            throw new ForbiddenException('Somente Escritório de Transformação pode validar pré-triagem');

        const decision = challenge.preScreeningDecisions?.[0];

        if (!decision)
            throw new BadRequestException('Pré-triagem não realizada');

        if (decision.status === 'DISAPPROVE')
            throw new BadRequestException('Desafio reprovado');
    }

    private validateDetailedToMaterialization(challenge, user: Users) {
        if (user.type_user !== 'INNOVATION_TEAM' && !this.isManager(user))
            throw new ForbiddenException('Somente inovação pode avançar');

        // const screening = challenge.DetailedScreening?.[0];

        // if (!screening) throw new BadRequestException('Triagem detalhada incompleta');

        // if (!screening.immersionDocument?.length)
        //     throw new BadRequestException('Documento de imersão obrigatório');

        // if (!screening.conceptionDocument?.length)
        //     throw new BadRequestException('Documento de concepção obrigatório');

        const mvp = challenge.MvpCanvas?.[0];

        if (!mvp) {
            throw new BadRequestException('Canvas MVP é obrigatório para avançar');
        }

        if (!mvp.targetAudience?.trim()) {
            throw new BadRequestException('Público-alvo é obrigatório');
        }

        if (!mvp.valueProposal?.trim()) {
            throw new BadRequestException('Proposta de valor é obrigatória');
        }

        if (!Array.isArray(mvp.features) || mvp.features.length === 0) {
            throw new BadRequestException('Funcionalidades são obrigatórias');
        }

        if (!mvp.resources || Object.keys(mvp.resources).length === 0) {
            throw new BadRequestException('Recursos são obrigatórios');
        }
    }

    private validateMaterializationToExperimentation(challenge, user: Users) {
        if (user.type_user !== 'INNOVATION_TEAM' && !this.isManager(user))
            throw new ForbiddenException('Somente inovação pode liberar PoC');

        if (!challenge.sponsor)
            throw new BadRequestException('Sponsor obrigatório');

        const hasMvp = challenge.MvpCanvas?.length;
        const hasBuy = challenge.buyMaterializations?.length;

        if (!hasMvp && !hasBuy)
            throw new BadRequestException('MVP ou Edital obrigatório');

        if (hasMvp) {
            const mvp = challenge.MvpCanvas[0];

            if (
                !mvp.targetAudience ||
                !mvp.valueProposal ||
                !mvp.features?.length ||
                !mvp.kpis?.length ||
                !mvp.resources
            ) {
                throw new BadRequestException('Canvas MVP incompleto');
            }
        }
    }

    private validateExperimentationToScale(challenge, user: Users) {
        if (user.type_user !== 'STEERING_COMMITTEE' && !this.isManager(user))
            throw new ForbiddenException('Somente sponsor pode aprovar');

        const exp = challenge.experimentation?.[0];

        if (!exp?.poc)
            throw new BadRequestException('PoC não registrada');
    }

    private validateScaleToApprove(challenge, user: Users) {
        if (user.type_user !== 'STEERING_COMMITTEE' && !this.isManager(user))
            throw new ForbiddenException('Somente comitê pode aprovar');

        const scale = challenge.solutionScales;

        if (!scale)
            throw new BadRequestException('Business case obrigatório');

        if (
            !scale.totalCost ||
            !scale.expectedFinancialBenefit ||
            !scale.risksAndMitigations?.length ||
            !scale.rolloutScope ||
            !scale.executiveSummary ||
            !scale.stakeholders?.length
        ) {
            throw new BadRequestException('Plano de escala incompleto');
        }
    }
}
