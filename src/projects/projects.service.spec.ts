import { ConflictException } from '@nestjs/common';
import { ProjectsService } from './projects.service.js';

function makeRepo(over: Record<string, unknown> = {}) {
  return {
    exists: vi.fn().mockResolvedValue(false),
    find: vi.fn().mockResolvedValue([{ position: 4 }]),
    findOne: vi.fn().mockResolvedValue({ id: 'a', slug: 'vite', title: 'VITE' }),
    create: vi.fn((d) => d),
    save: vi.fn(async (d) => d),
    ...over,
  };
}
const dto = { slug: 'vite', title: 'VITE', category: 'mobile' as const, type: 'App', year: '2026', summary: 'x' };

describe('ProjectsService', () => {
  it('place un nouveau projet après le dernier', async () => {
    const repo = makeRepo();
    const saved = await new ProjectsService(repo as never, {} as never).create(dto);
    expect(saved).toMatchObject({ slug: 'vite', position: 5 });
  });

  it('refuse une adresse déjà utilisée', async () => {
    const repo = makeRepo({ exists: vi.fn().mockResolvedValue(true) });
    await expect(new ProjectsService(repo as never, {} as never).create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it("ne vérifie pas l'adresse quand elle ne change pas", async () => {
    const repo = makeRepo();
    await new ProjectsService(repo as never, {} as never).update('a', { slug: 'vite', title: 'VITE 2' });
    expect(repo.exists).not.toHaveBeenCalled();
    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ title: 'VITE 2' }));
  });
});
