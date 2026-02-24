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


    private validateGenerationToPreScreening(challenge, user: Users) { // GENERATION->PRE_SCREENING
        if (user.type_user !== 'INNOVATION_TEAM' && !this.isManager(user))
            throw new ForbiddenException('Apenas o Time de Inovação pode avançar');

        if (!challenge.strategicObjective.length)
            throw new BadRequestException('Defina um objetivo estratégico');

        if (!challenge.problemDescription)
            throw new BadRequestException('Descrição do problema obrigatória');

        if (!challenge.expectedImpacts)
            throw new BadRequestException('Impactos esperados obrigatórios');

        if (!challenge.involvedAreas.length)
            throw new BadRequestException('Informe áreas envolvidas');
    }

    private validatePreScreeningToDetailed(challenge, user: Users) {    //'PRE_SCREENING->DETAILED_SCREENING'
        if (user.type_user !== 'TRANSFORMATION_OFFICE' && !this.isManager(user))
            throw new ForbiddenException('Somente Escritório de Transformação pode validar pré-triagem');


        if (!challenge.preScreenings?.length) {
            throw new BadRequestException(
                'Match ainda não foi realizada para este desafio',
            );
        }

        const decision = challenge.preScreeningDecisions?.[0];

        if (!decision) return;

        if (decision.status === 'DISAPPROVE') {
            throw new BadRequestException('Desafio reprovado na pré-triagem');
        }

        if (decision.status === 'CHANGES_REQUESTED') {
            throw new BadRequestException('Desafio em ajustes pela pré-triagem');
        }

    }

    private validateDetailedToMaterialization(challenge, user: Users) { //'DETAILED_SCREENING->MATERIALIZATION'
        if (user.type_user !== 'INNOVATION_TEAM' && !this.isManager(user))
            throw new ForbiddenException('Somente o Time de inovação pode avançar');

        const detailedScreening = challenge.DetailedScreening[0]

        console.log(detailedScreening);


        if (!detailedScreening) {
            throw new BadRequestException(
                'Triagem detalhada ainda não foi realizada',
            );
        }

        const immersionDocument = detailedScreening.immersionDocument
        console.log(immersionDocument);

        if (!immersionDocument.length) throw new BadRequestException('Contexto da ideia e/ou Triagem incompleta');

        const conception = detailedScreening.conceptionDocument
        console.log(conception);
        if (!conception.length) throw new BadRequestException('Conception incompleta');

    }

    private validateMaterializationToExperimentation(challenge, user: Users) { //'MATERIALIZATION->EXPERIMENTATION'
        if (user.type_user !== 'INNOVATION_TEAM' && !this.isManager(user))
            throw new ForbiddenException('Somente inovação pode liberar PoC');
        console.log(challenge.sponsor)
        if (!challenge.sponsor)
            throw new BadRequestException('Sponsor obrigatório');

        const hasMvp = challenge.MvpCanvas
        console.log(hasMvp)
        if (!hasMvp.length)
            throw new BadRequestException('Para salvar o MVP, clique no botão SALVAR.');

        if (
            !hasMvp.targetAudience?.trim() ||
            !hasMvp.valueProposal?.trim() ||
            !hasMvp.features?.length ||
            !hasMvp.resources ||
            (typeof hasMvp.resources === 'object' && Object.keys(hasMvp.resources).length === 0)
        ) {
            throw new BadRequestException(
                'Todos os campos do MVP devem ser preenchidos.'
            );
        }

    }


    private validateExperimentationToScale(challenge, user: Users) { //'EXPERIMENTATION->SCALE'
        if (user.type_user !== 'STEERING_COMMITTEE' && !this.isManager(user))
            throw new ForbiddenException('Somente sponsor pode aprovar');

        const exp = challenge.experimentation[0];

        console.log(exp.poc)

        if (!exp.poc)
            throw new BadRequestException('PoC não registrada');
    }

    private validateScaleToApprove(challenge, user: Users) { //'SCALE->APPROVE'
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
            !scale.stakeholders?.length
        ) {
            throw new BadRequestException('Plano de escala incompleto');
        }
    }
}
