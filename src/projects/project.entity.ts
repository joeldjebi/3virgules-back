import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export const CATEGORIES = ['web', 'mobile', 'design', 'perso'] as const;
export type Category = (typeof CATEGORIES)[number];

export const STATUSES = ['en-ligne', 'en-cours', 'prototype', 'termine'] as const;
export type Status = (typeof STATUSES)[number];
export const PLATFORMS = ['ios', 'android', 'web', 'desktop'] as const;
export const LINK_KINDS = ['site', 'app-store', 'play-store', 'demo', 'code', 'autre'] as const;
export const CONTACT_KINDS = ['email', 'telephone', 'whatsapp', 'lien'] as const;

export interface GalleryItem {
  url: string;
  caption: string;
}
export interface TextItem {
  title: string;
  text: string;
  /** Capture d'écran qui illustre l'élément (fonctionnalités). */
  imageUrl?: string | null;
}
export interface StatItem {
  value: string;
  label: string;
}
export interface LinkItem {
  kind: (typeof LINK_KINDS)[number];
  label: string;
  url: string;
}
export interface ContactItem {
  kind: (typeof CONTACT_KINDS)[number];
  label: string;
  value: string;
}
export interface VideoItem {
  url: string;
  caption: string;
  posterUrl: string | null;
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Partie de l'adresse : /projets/<slug>. */
  @Column({ type: 'varchar', length: 80, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'varchar', length: 20 })
  category: Category;

  /** Type affiché, ex. « Application mobile ». */
  @Column({ type: 'varchar', length: 80 })
  type: string;

  @Column({ type: 'varchar', length: 10 })
  year: string;

  @Column({ type: 'varchar', length: 300 })
  summary: string;

  /** Couleur du visuel quand il n'y a pas d'image. */
  @Column({ type: 'varchar', length: 7, default: '#E8E8ED' })
  tint: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  coverUrl: string | null;

  @Column({ type: 'varchar', length: 200, default: '' })
  role: string;

  /** Ville ou pays, ex. « Abidjan, Côte d'Ivoire ». */
  @Column({ type: 'varchar', length: 120, default: '' })
  location: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  status: Status | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  platforms: string[];

  /** À qui s'adresse le projet. */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  audience: TextItem[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  features: TextItem[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  stats: StatItem[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  links: LinkItem[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  contacts: ContactItem[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  videos: VideoItem[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  technologies: string[];

  @Column({ type: 'varchar', length: 500, nullable: true })
  link: string | null;

  @Column({ type: 'text', default: '' })
  context: string;

  @Column({ type: 'text', default: '' })
  solution: string;

  @Column({ type: 'text', default: '' })
  result: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  gallery: GalleryItem[];

  /** Visible sur le site public seulement si publié. */
  @Column({ type: 'boolean', default: false })
  published: boolean;

  /** Ordre d'affichage (0 = en premier). */
  @Column({ type: 'int', default: 0 })
  position: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
