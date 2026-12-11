import { WaitlistService } from './waitlist.service.js';

function makeRepo(existing: unknown = null) {
  return {
    findOne: vi.fn().mockResolvedValue(existing),
    create: vi.fn((data) => data),
    save: vi.fn().mockResolvedValue(undefined),
  };
}

describe('WaitlistService.join', () => {
  it('enregistre une nouvelle adresse', async () => {
    const repo = makeRepo();
    const service = new WaitlistService(repo as never);
    await service.join({ email: 'a@b.fr', name: 'Ana' });
    expect(repo.save).toHaveBeenCalledWith({ email: 'a@b.fr', name: 'Ana' });
  });

  it('ne crée pas de doublon pour une adresse déjà inscrite', async () => {
    const repo = makeRepo({ id: '1', email: 'a@b.fr' });
    const service = new WaitlistService(repo as never);
    await service.join({ email: 'a@b.fr' });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('ignore les robots qui remplissent le champ piège', async () => {
    const repo = makeRepo();
    const service = new WaitlistService(repo as never);
    await service.join({ email: 'a@b.fr', website: 'http://spam' });
    expect(repo.findOne).not.toHaveBeenCalled();
    expect(repo.save).not.toHaveBeenCalled();
  });
});
