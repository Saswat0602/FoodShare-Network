import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SustainabilityService } from './sustainability.service';

@Controller('api/v1/sustainability')
@UseGuards(JwtAuthGuard)
export class SustainabilityController {
  constructor(private readonly sustainabilityService: SustainabilityService) {}

  @Get('impact-stats')
  async getImpactStats() {
    return this.sustainabilityService.getImpactStats();
  }

  @Get('carbon-saved')
  async getCarbonSaved() {
    return this.sustainabilityService.getCarbonSaved();
  }

  @Get('food-waste-prevented')
  async getFoodWastePrevented() {
    return this.sustainabilityService.getFoodWastePrevented();
  }

  @Post('calculate-impact')
  async calculateImpact(@Body() data: { donationId: string }) {
    return this.sustainabilityService.calculateImpact(data.donationId);
  }
}
