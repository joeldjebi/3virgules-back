import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CreateProjectDto } from './project.dto.js';

const valid = { slug: 'mon-projet', title: 'Mon projet', category: 'web', type: 'Site', year: '2026', summary: 'Résumé' };
const errors = (data: object) =>
  validateSync(plainToInstance(CreateProjectDto, data)).map((e) => e.property);

describe('CreateProjectDto', () => {
  it('accepte un projet valide', () => {
    expect(errors(valid)).toEqual([]);
  });

  it('refuse une adresse avec majuscules ou espaces', () => {
    expect(errors({ ...valid, slug: 'Mon Projet' })).toContain('slug');
  });

  it("n'accepte que des images envoyées ou en https", () => {
    expect(errors({ ...valid, coverUrl: '/uploads/abc.jpg' })).toEqual([]);
    expect(errors({ ...valid, coverUrl: null })).toEqual([]);
    expect(errors({ ...valid, coverUrl: 'javascript:alert(1)' })).toContain('coverUrl');
    expect(errors({ ...valid, coverUrl: '/uploads/../.env' })).toContain('coverUrl');
    expect(errors({ ...valid, gallery: [{ url: 'http://x.fr/a.jpg', caption: '' }] })).toContain('gallery');
  });

  it('refuse une catégorie inconnue', () => {
    expect(errors({ ...valid, category: 'video' })).toContain('category');
  });
});

describe('CreateProjectDto — détails', () => {
  it('vérifie chaque contact selon son type', () => {
    const ok = { ...valid, contacts: [
      { kind: 'email', label: 'Support', value: 'support@exemple.ci' },
      { kind: 'whatsapp', label: 'WhatsApp', value: '+225 07 07 07 07 07' },
      { kind: 'lien', label: 'Formulaire', value: 'https://exemple.ci/contact' },
    ] };
    expect(errors(ok)).toEqual([]);
    expect(errors({ ...valid, contacts: [{ kind: 'email', label: '', value: 'pas-un-email' }] })).toContain('contacts');
    expect(errors({ ...valid, contacts: [{ kind: 'telephone', label: '', value: 'javascript:alert(1)' }] })).toContain('contacts');
    expect(errors({ ...valid, contacts: [{ kind: 'lien', label: '', value: 'javascript:alert(1)' }] })).toContain('contacts');
  });

  it("n'accepte que des vidéos envoyées, YouTube ou Vimeo", () => {
    const video = (url: string) => errors({ ...valid, videos: [{ url, caption: '' }] });
    expect(video('/uploads/abc-123.mp4')).toEqual([]);
    expect(video('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual([]);
    expect(video('https://youtu.be/dQw4w9WgXcQ')).toEqual([]);
    expect(video('https://vimeo.com/123456')).toEqual([]);
    expect(video('https://exemple.com/video.mp4')).toContain('videos');
    expect(video('/uploads/abc.html')).toContain('videos');
  });

  it('refuse un lien qui ne commence pas par http', () => {
    expect(errors({ ...valid, links: [{ kind: 'site', label: 'Site', url: 'javascript:alert(1)' }] })).toContain('links');
  });

  it('refuse une plateforme ou un statut inconnus', () => {
    expect(errors({ ...valid, platforms: ['ios', 'tv'] })).toContain('platforms');
    expect(errors({ ...valid, status: 'archive' })).toContain('status');
    expect(errors({ ...valid, status: null, platforms: ['ios', 'web'] })).toEqual([]);
  });
});

describe('CreateProjectDto — image des fonctionnalités', () => {
  it("accepte une capture envoyée et refuse une adresse douteuse", () => {
    expect(errors({ ...valid, features: [{ title: 'Carte', text: '', imageUrl: '/uploads/a.png' }] })).toEqual([]);
    expect(errors({ ...valid, features: [{ title: 'Carte', text: '', imageUrl: null }] })).toEqual([]);
    expect(errors({ ...valid, features: [{ title: 'Carte', text: '', imageUrl: 'javascript:alert(1)' }] })).toContain('features');
  });
});
