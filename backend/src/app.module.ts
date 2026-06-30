import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DietModule } from './modules/diet/diet.module';
import { RecipesModule } from './modules/recipes/recipes.module';
import { AiAgentsModule } from './modules/ai-agents/ai-agents.module';
import { FitnessModule } from './modules/fitness/fitness.module';
import { SummaryModule } from './modules/summary/summary.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      useFactory: async () => {
        const uri = process.env.MONGODB_URI;
        if (uri) {
          return { uri };
        }
        // Persistent in-memory MongoDB — data survives restarts via dbPath
        const dbPath = '/tmp/dietapp-mongo';
        const mongod = await MongoMemoryServer.create({
          instance: { dbPath, storageEngine: 'wiredTiger' },
        });
        console.log(`MongoDB started (persistent at ${dbPath}): ${mongod.getUri()}`);
        return { uri: mongod.getUri() };
      },
    }),
    AuthModule,
    UsersModule,
    DietModule,
    RecipesModule,
    AiAgentsModule,
    FitnessModule,
    SummaryModule,
    SeedModule,
  ],
})
export class AppModule {}
