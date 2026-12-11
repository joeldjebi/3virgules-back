import { UnauthorizedException } from '@nestjs/common';
import { hashSync } from 'bcryptjs';
import { AuthService } from './auth.service.js';

const HASH = hashSync('un-bon-mot-de-passe', 4);

function makeService() {
  const config = {
    getOrThrow: (key: string) =>
      ({ ADMIN_EMAIL: 'Admin@3virgules.fr', ADMIN_PASSWORD_HASH: HASH })[key],
  };
  const jwt = { signAsync: vi.fn().mockResolvedValue('jeton') };
  return { service: new AuthService(config as never, jwt as never), jwt };
}

describe('AuthService.login', () => {
  it('renvoie un jeton avec les bons identifiants (e-mail sans tenir compte de la casse)', async () => {
    const { service, jwt } = makeService();
    await expect(service.login('admin@3virgules.fr', 'un-bon-mot-de-passe')).resolves.toEqual({
      token: 'jeton',
    });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'admin@3virgules.fr', role: 'admin' });
  });

  it('refuse un mauvais mot de passe', async () => {
    const { service } = makeService();
    await expect(service.login('admin@3virgules.fr', 'faux')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('refuse un e-mail inconnu', async () => {
    const { service } = makeService();
    await expect(service.login('autre@x.fr', 'un-bon-mot-de-passe')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
