import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { FacebookStrategy } from './strategies/facebook.strategy';
import { User, UserSchema } from '../../schemas/user.schema';

const optionalProviders = [];
if (process.env.GOOGLE_CLIENT_ID) optionalProviders.push(GoogleStrategy);
if (process.env.FACEBOOK_APP_ID) optionalProviders.push(FacebookStrategy);

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    PassportModule,
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy, ...optionalProviders],
  exports: [AuthService],
})
export class AuthModule {}
