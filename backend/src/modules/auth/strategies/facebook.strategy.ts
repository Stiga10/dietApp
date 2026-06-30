import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-facebook';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(
    configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('FACEBOOK_APP_ID')!,
      clientSecret: configService.get<string>('FACEBOOK_APP_SECRET')!,
      callbackURL: 'http://localhost:3002/api/auth/facebook/callback',
      scope: 'email',
      profileFields: ['emails', 'name', 'displayName'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: any,
  ) {
    const result = await this.authService.findOrCreateSocialUser({
      email: profile.emails[0].value,
      name: profile.displayName,
      provider: 'facebook',
      socialId: profile.id,
    });
    done(null, result);
  }
}
