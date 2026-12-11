import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hashSync } from 'bcryptjs';

/** Hash factice, comparé quand l'e-mail est inconnu, pour que la réponse prenne le même temps. */
const DUMMY_HASH = hashSync('mot-de-passe-factice', 12);

export interface AdminPayload {
  sub: string;
  role: 'admin';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<{ token: string }> {
    const adminEmail = this.config.getOrThrow<string>('ADMIN_EMAIL').trim().toLowerCase();
    const adminHash = this.config.getOrThrow<string>('ADMIN_PASSWORD_HASH');

    const emailMatches = email.trim().toLowerCase() === adminEmail;
    const passwordMatches = await compare(password, emailMatches ? adminHash : DUMMY_HASH);

    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect.');
    }

    const payload: AdminPayload = { sub: adminEmail, role: 'admin' };
    return { token: await this.jwt.signAsync(payload) };
  }

  verify(token: string): Promise<AdminPayload> {
    return this.jwt.verifyAsync<AdminPayload>(token);
  }
}
