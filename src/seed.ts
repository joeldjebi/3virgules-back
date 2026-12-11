/**
 * Données de départ : crée ou met à jour les projets ci-dessous.
 * Usage : npm run build && npm run seed
 * Relancer ne crée pas de doublon (repérage par le slug) ; attention, cela
 * remplace les textes modifiés depuis la console pour ces projets.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { CreateProjectDto } from './projects/project.dto.js';
import { ProjectsService } from './projects/projects.service.js';
import { uploadsDir } from './uploads/uploads.config.js';

/** Média du dossier uploads/ : renvoyé seulement s'il existe sur cette machine. */
const media = (file: string) => (existsSync(join(uploadsDir(), file)) ? `/uploads/${file}` : null);
const gallery = (items: [string, string][]) =>
  items.flatMap(([file, caption]) => (media(file) ? [{ url: media(file)!, caption }] : []));
const video = (file: string, caption: string, poster: string) =>
  media(file) ? [{ url: media(file)!, caption, posterUrl: media(poster) }] : [];

const RESULTAT_A_COMPLETER =
  '[À compléter : ce que le projet a changé. Chiffres réels si vous en avez (courses, utilisateurs, structures), retours des utilisateurs.]';

const PROJETS: CreateProjectDto[] = [
  {
    slug: 'vite',
    title: 'VITE',
    category: 'mobile',
    type: 'Plateforme de livraison',
    year: '2026',
    summary:
      'La livraison à Abidjan, suivie en direct : une app pour les clients et les livreurs, un back-office pour les entreprises de livraison.',
    tint: '#FFE6A8',
    role: 'Conception, design et développement',
    technologies: ['Flutter', 'NestJS', 'PostgreSQL', 'React', 'Socket.IO', 'OpenStreetMap'],
    context:
      "VITE (projet Leto) organise la livraison à Abidjan entre trois acteurs : les clients et les boutiques qui envoient des colis, les livreurs qui effectuent les courses, et les entreprises de livraison qui les emploient et encaissent les paiements à la livraison.",
    solution:
      "Une seule app Flutter pour les clients et les livreurs, au design inspiré des apps Apple. Une course peut compter jusqu'à 10 adresses, dans un ordre de passage optimisé ; chaque destinataire reçoit un code à 4 chiffres, partagé sur WhatsApp. Le client voit la moto du livreur avancer en temps réel, et une absence n'est validée qu'avec des preuves : position GPS, temps d'attente et photo. Un back-office React permet aux entreprises et à l'administrateur de gérer courses, litiges, encaissements et tarifs. La page d'accueil raconte une livraison sur une carte 3D d'Abidjan, au fil du défilement.",
    result: RESULTAT_A_COMPLETER,
    coverUrl: media('vite-cover.jpg'),
    location: "Abidjan, Côte d'Ivoire",
    status: 'en-ligne',
    platforms: ['android', 'ios', 'web'],
    audience: [
      { title: 'Clients et boutiques', text: "Envoient un ou plusieurs colis, suivent le livreur en direct et partagent un code avec chaque destinataire." },
      { title: 'Livreurs', text: 'Reçoivent les courses disponibles, proposent leur prix et suivent leur tournée arrêt par arrêt.' },
      { title: 'Entreprises de livraison', text: 'Gèrent leurs livreurs, leurs courses, les litiges et les paiements encaissés à la livraison.' },
    ],
    features: [
      { title: "Jusqu'à 10 adresses", text: 'Une seule course pour plusieurs destinataires, dans un ordre de passage optimisé.' },
      { title: 'Un code par destinataire', text: 'Un code à 4 chiffres, partagé sur WhatsApp, confirme chaque remise.' },
      { title: 'Suivi en direct', text: 'La moto du livreur avance sur la carte et les statuts arrivent instantanément.', imageUrl: media('vite-accueil.jpg') },
      { title: 'Absence prouvée', text: 'Position GPS, temps d’attente obligatoire et photo avant de déclarer une absence.' },
      { title: 'Prix proposés', text: 'Les livreurs peuvent proposer leur prix ; le client accepte ou refuse.' },
      { title: 'Back-office complet', text: 'Courses, carte en direct, litiges, encaissements, tarifs et entreprises partenaires.' },
    ],
    stats: [
      { value: '10', label: 'adresses maximum par course' },
      { value: '3', label: 'profils : client, livreur, entreprise' },
    ],
    links: [{ kind: 'site', label: 'Site de VITE', url: 'https://vite.ci' }],
    contacts: [
      { kind: 'whatsapp', label: 'WhatsApp', value: '+225 07 58 75 46 62' },
      { kind: 'telephone', label: 'Téléphone', value: '+225 07 58 75 46 62' },
      { kind: 'email', label: 'E-mail', value: 'jo.djebi@gmail.com' },
    ],
    videos: video('vite-presentation.mp4', 'VITE en une minute', 'vite-cover.jpg'),
    gallery: gallery([
      ['vite-accueil.jpg', 'La page d’accueil : une livraison racontée sur une carte 3D d’Abidjan.'],
      ['vite-mobile.jpg', 'La même page, pensée pour le téléphone.'],
    ]),
    published: true,
  },
  {
    slug: 'performx',
    title: 'PerformX',
    category: 'web',
    type: 'Suivi des équipes terrain',
    year: '2026',
    summary:
      'Pilotez vos équipes terrain : positions en temps réel, zones, missions et formulaires, sur le web et sur mobile.',
    tint: '#D6E8FF',
    role: 'Conception, design et développement',
    technologies: ['NestJS', 'PostgreSQL / PostGIS', 'Redis', 'React', 'Flutter', 'Socket.IO', 'Leaflet'],
    context:
      "Les structures qui emploient des agents de terrain doivent savoir qui travaille où, répartir les zones entre les équipes et suivre l'avancement des missions, journée après journée.",
    solution:
      "Une plateforme web pour les administrateurs et les chefs d'équipe : carte en temps réel avec alertes (signal perdu, hors zone, position simulée), zones dessinées sur la carte, demandes de zone à valider, missions avec formulaires personnalisés et historique des journées. Une app Flutter pour les agents et les chefs d'équipe : journée de travail (début, pauses, fin), missions et formulaires, fonctionnement hors connexion avec envoi différé, et suivi de position limité aux heures de travail. Chaque structure personnalise l'app à ses couleurs.",
    result: RESULTAT_A_COMPLETER,
    coverUrl: media('performx-cover.png'),
    location: "Abidjan, Côte d'Ivoire",
    status: 'en-ligne',
    platforms: ['web', 'android', 'ios'],
    audience: [
      { title: 'Administrateurs', text: 'Organisent la structure : agents, groupes, zones, missions et paramètres.' },
      { title: "Chefs d'équipe", text: 'Suivent leurs agents en direct, valident les demandes de zone et contrôlent les formulaires.' },
      { title: 'Agents de terrain', text: 'Démarrent leur journée, choisissent leur zone et remplissent leurs missions, même sans réseau.' },
    ],
    features: [
      { title: 'Carte en temps réel', text: 'Alertes de signal perdu, de sortie de zone et de position simulée.', imageUrl: media('performx-cover.png') },
      { title: 'Zones dessinées', text: 'Tracées sur la carte, avec capacité, zones sensibles ou réservées.', imageUrl: media('performx-zones.png') },
      { title: 'Missions et formulaires', text: 'Formulaires personnalisés, progression par agent et par équipe.', imageUrl: media('performx-missions.png') },
      { title: 'Hors connexion', text: 'Positions et formulaires partent dès que le réseau revient, sans doublon.' },
      { title: 'Suivi respectueux', text: 'La position n’est partagée que pendant la journée de travail.', imageUrl: media('performx-app-journee.png') },
      { title: 'Aux couleurs de la structure', text: 'Nom, couleur, logo et message d’accueil de l’app.' },
    ],
    stats: [{ value: '3', label: "rôles : administrateur, chef d'équipe, agent" }],
    links: [{ kind: 'site', label: 'Site de PerformX', url: 'https://performx.online' }],
    contacts: [],
    videos: video('performx-presentation.mp4', 'PerformX en vidéo', 'performx-cover.png'),
    gallery: gallery([
      ['performx-missions.png', 'Les missions et leur avancement, sur le web.'],
      ['performx-app-journee.png', "L'app de l'agent : sa journée, sa zone et son suivi."],
      ['performx-zones.png', 'Les zones, dessinées directement sur la carte.'],
      ['performx-app-carte.png', "Le chef d'équipe suit ses agents sur la carte."],
      ['performx-statistiques.png', 'Les statistiques de la structure.'],
      ['performx-app-alertes.png', "Les alertes, regroupées pour le chef d'équipe."],
    ]),
    published: true,
  },
];

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
const projects = app.get(ProjectsService);
for (const dto of PROJETS) {
  const project = await projects.upsertBySlug(dto);
  console.log(`✓ ${project.title} (/projets/${project.slug})`);
}
await app.close();
