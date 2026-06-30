import { Module } from '@nestjs/common';
import { AiAgentsService } from './ai-agents.service';
import { DieticianAgent } from './agents/dietician.agent';
import { CulinaryAgent } from './agents/culinary.agent';
import { FitnessAgent } from './agents/fitness.agent';

@Module({
  providers: [AiAgentsService, DieticianAgent, CulinaryAgent, FitnessAgent],
  exports: [AiAgentsService, FitnessAgent],
})
export class AiAgentsModule {}
