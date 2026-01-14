// import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
// import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
// import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
// import { PrismaService } from 'src/prisma/prisma.service';

// @Injectable()
// export class PreScreeningService {

//   constructor(private prisma: PrismaService) { }

//   //*votar na etapa de pre triagem de um desafio
//   async voteChallenge(
//     userId: string,
//     challengeId: string,
//     scores: { strategicAlignment: number; innovativePotential: number; businessRelevance: number }
//   ) {

//     const [challenge, user] = await Promise.all([
//       this.prisma.challenge.findUnique({
//         where: { id: challengeId },
//         select: { enterpriseId: true },
//       }),
//       this.prisma.users.findUnique({
//         where: { id: userId },
//         select: { enterpriseId: true },
//       }),
//     ]);

//     if (!challenge) throw new NotFoundException('Desafio não encontrado.');
//     if (!user) throw new NotFoundException('Usuário não encontrado.');

//     // Verifica se o usuário pertence à mesma empresa do desafio
//     if (challenge.enterpriseId !== user.enterpriseId) throw new ForbiddenException('Usuário não autorizado a votar neste desafio.');


//     const existingVote = await this.prisma.challengeVote.findFirst({
//       where: { userId, challengeId },
//     });

//     if (existingVote) throw new BadRequestException('Você já votou neste desafio.');


//     const { strategicAlignment, innovativePotential, businessRelevance } = scores;

//     if (
//       strategicAlignment < 1 || strategicAlignment > 5 ||
//       innovativePotential < 1 || innovativePotential > 5 ||
//       businessRelevance < 1 || businessRelevance > 5
//     ) {
//       throw new BadRequestException('As notas devem estar entre 1 e 5.');
//     }

//     return this.prisma.challengeVote.create({
//       data: {
//         challengeId,
//         userId,
//         strategicAlignmentScore: strategicAlignment,
//         innovativePotentialScore: innovativePotential,
//         businessRelevanceScore: businessRelevance,
//       },
//     });
//   }

//   //*calculo e retorno em porcentagem da votação de pre triagem
//   async calculateChallengePercentage(challengeId: string, userId: string) {
//     const votes = await this.prisma.challengeVote.findMany({
//       where: { challengeId },
//       select: {
//         strategicAlignmentScore: true,
//         innovativePotentialScore: true,
//         businessRelevanceScore: true,
//         users: {
//           select: {
//             id: true,
//             name: true,
//             image: true
//           },
//         },
//       },
//     });

//     if (votes.length === 0) {
//       return {
//         percentage: 0,
//         voters: [],
//       };
//     }

//     // Soma dos votos
//     const totalScore = votes.reduce(
//       (sum, v) =>
//         sum +
//         v.strategicAlignmentScore +
//         v.innovativePotentialScore +
//         v.businessRelevanceScore,
//       0,
//     );

//     //Máximo possível (3 critérios × nota 5 × número de votos)
//     const maxScore = votes.length * 3 * 5;

//     //Porcentagem final
//     const percentage = Number(((totalScore / maxScore) * 100).toFixed(2));

//     //Lista de usuários que votaram
//     const voters = votes.map((v) => ({
//       user: v.users,
//       strategicAlignmentScore: v.strategicAlignmentScore,
//       innovativePotentialScore: v.innovativePotentialScore,
//       businessRelevanceScore: v.businessRelevanceScore,
//     }));

//     const myVote = votes.find(v => v.users.id === userId) || null;

//     return { percentage, voters, myVote };
//   }
// }
