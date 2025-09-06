import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { MatchFeedbackDto } from '../dto/match-feedback.dto';

@Injectable()
export class MatchingActionsService {
  constructor(private prisma: PrismaService) {}

  async likeMatch(userId: string, donationId: string) {
    // Check if donation exists
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Check if already liked
    const existingLike = await this.prisma.matchLike.findFirst({
      where: {
        userId,
        donationId,
      },
    });

    if (existingLike) {
      throw new BadRequestException('Match already liked');
    }

    // Create like
    const like = await this.prisma.matchLike.create({
      data: {
        userId,
        donationId,
      },
      include: {
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    return {
      like,
      message: 'Match liked successfully',
    };
  }

  async unlikeMatch(userId: string, donationId: string) {
    // Check if like exists
    const existingLike = await this.prisma.matchLike.findFirst({
      where: {
        userId,
        donationId,
      },
    });

    if (!existingLike) {
      throw new NotFoundException('Like not found');
    }

    // Delete like
    await this.prisma.matchLike.delete({
      where: { id: existingLike.id },
    });

    return {
      message: 'Match unliked successfully',
    };
  }

  async saveMatch(userId: string, donationId: string) {
    // Check if donation exists
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Check if already saved
    const existingSave = await this.prisma.savedMatch.findFirst({
      where: {
        userId,
        donationId,
      },
    });

    if (existingSave) {
      throw new BadRequestException('Match already saved');
    }

    // Create saved match
    const savedMatch = await this.prisma.savedMatch.create({
      data: {
        userId,
        donationId,
      },
      include: {
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
            images: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    return {
      savedMatch,
      message: 'Match saved successfully',
    };
  }

  async unsaveMatch(userId: string, donationId: string) {
    // Check if saved match exists
    const existingSave = await this.prisma.savedMatch.findFirst({
      where: {
        userId,
        donationId,
      },
    });

    if (!existingSave) {
      throw new NotFoundException('Saved match not found');
    }

    // Delete saved match
    await this.prisma.savedMatch.delete({
      where: { id: existingSave.id },
    });

    return {
      message: 'Match unsaved successfully',
    };
  }

  async getSavedMatches(userId: string) {
    const savedMatches = await this.prisma.savedMatch.findMany({
      where: { userId },
      include: {
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
            images: {
              orderBy: { order: 'asc' },
            },
            claims: {
              include: {
                claimant: {
                  include: {
                    profile: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      savedMatches,
      totalSaved: savedMatches.length,
    };
  }

  async provideMatchFeedback(
    userId: string,
    donationId: string,
    feedbackDto: MatchFeedbackDto,
  ) {
    // Check if donation exists
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Create or update feedback
    const feedback = await this.prisma.matchFeedback.upsert({
      where: {
        userId_donationId: {
          userId,
          donationId,
        },
      },
      update: {
        rating: feedbackDto.rating,
        feedback: feedbackDto.feedback,
        categories: feedbackDto.categories || [],
        helpful: feedbackDto.helpful,
        wouldClaimAgain: feedbackDto.wouldClaimAgain,
        suggestions: feedbackDto.suggestions,
      },
      create: {
        userId,
        donationId,
        rating: feedbackDto.rating,
        feedback: feedbackDto.feedback,
        categories: feedbackDto.categories || [],
        helpful: feedbackDto.helpful,
        wouldClaimAgain: feedbackDto.wouldClaimAgain,
        suggestions: feedbackDto.suggestions,
      },
    });

    return {
      feedback,
      message: 'Match feedback provided successfully',
    };
  }

  async getMatchFeedback(userId: string, donationId: string) {
    const feedback = await this.prisma.matchFeedback.findUnique({
      where: {
        userId_donationId: {
          userId,
          donationId,
        },
      },
    });

    return {
      feedback,
    };
  }

  async getLikedMatches(userId: string) {
    const likedMatches = await this.prisma.matchLike.findMany({
      where: { userId },
      include: {
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
            images: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      likedMatches,
      totalLiked: likedMatches.length,
    };
  }

  async getMatchHistory(userId: string) {
    const matchHistory = await this.prisma.matchInteraction.findMany({
      where: { userId },
      include: {
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      matchHistory,
      totalInteractions: matchHistory.length,
    };
  }

  async trackMatchInteraction(
    userId: string,
    donationId: string,
    interactionType: string,
  ) {
    // Check if donation exists
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Create interaction record
    const interaction = await this.prisma.matchInteraction.create({
      data: {
        userId,
        donationId,
        interactionType,
      },
    });

    return {
      interaction,
      message: 'Match interaction tracked successfully',
    };
  }
}
