import { PartialType } from '@nestjs/mapped-types';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  type ValidationArguments,
  Validate,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { CATEGORIES, CONTACT_KINDS, LINK_KINDS, PLATFORMS, STATUSES, type Category, type Status } from './project.entity.js';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
/** Image envoyée depuis la console (/uploads/…) ou adresse https. */
const IMAGE_URL = /^(\/uploads\/[\w.-]+|https:\/\/\S+)$/;

export class GalleryItemDto {
  @Matches(IMAGE_URL, { message: "Adresse d'image invalide." })
  @MaxLength(500)
  url: string;

  @Transform(trim)
  @IsString()
  @MaxLength(200)
  caption: string;
}

/** Vidéo envoyée depuis la console, ou YouTube / Vimeo. */
const VIDEO_URL =
  /^(\/uploads\/[\w-]+\.(mp4|webm|mov)|https:\/\/(www\.)?(youtube\.com\/watch\?v=[\w-]{6,}|youtu\.be\/[\w-]{6,}|vimeo\.com\/\d+)\S*)$/;
const HTTP_URL = /^https?:\/\/[^\s<>"']+$/;
const PHONE = /^\+?[\d\s().-]{6,24}$/;

export class TextItemDto {
  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Chaque élément doit avoir un titre.' })
  @MaxLength(100)
  title: string;

  @Transform(trim)
  @IsString()
  @MaxLength(600)
  text: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @Matches(IMAGE_URL, { message: "Adresse d'image invalide." })
  @MaxLength(500)
  imageUrl?: string | null;
}

export class StatItemDto {
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  value: string;

  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  label: string;
}

export class LinkItemDto {
  @IsIn(LINK_KINDS)
  kind: (typeof LINK_KINDS)[number];

  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  label: string;

  @Matches(HTTP_URL, { message: 'Chaque lien doit commencer par http:// ou https://.' })
  @MaxLength(500)
  url: string;
}

/** Vérifie la valeur d'un contact selon son type (e-mail, téléphone, lien). */
@ValidatorConstraint({ name: 'contactValue' })
class ContactValueConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments) {
    if (typeof value !== 'string') return false;
    const kind = (args.object as ContactItemDto).kind;
    if (kind === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (kind === 'telephone' || kind === 'whatsapp') return PHONE.test(value);
    return HTTP_URL.test(value);
  }
  defaultMessage(args: ValidationArguments) {
    const kind = (args.object as ContactItemDto).kind;
    if (kind === 'email') return 'Adresse e-mail de contact invalide.';
    if (kind === 'telephone' || kind === 'whatsapp') return 'Numéro de contact invalide.';
    return 'Le lien de contact doit commencer par http:// ou https://.';
  }
}

export class ContactItemDto {
  @IsIn(CONTACT_KINDS)
  kind: (typeof CONTACT_KINDS)[number];

  @Transform(trim)
  @IsString()
  @MaxLength(60)
  label: string;

  @Transform(trim)
  @Validate(ContactValueConstraint)
  @MaxLength(254)
  value: string;
}

export class VideoItemDto {
  @Matches(VIDEO_URL, { message: 'Vidéo invalide : envoyez un fichier, ou un lien YouTube ou Vimeo.' })
  @MaxLength(500)
  url: string;

  @Transform(trim)
  @IsString()
  @MaxLength(200)
  caption: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @Matches(IMAGE_URL, { message: "Adresse d'image invalide." })
  @MaxLength(500)
  posterUrl?: string | null;
}

export class CreateProjectDto {
  @Transform(trim)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: "L'adresse ne peut contenir que des minuscules, des chiffres et des tirets.",
  })
  @MaxLength(80)
  slug: string;

  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Le titre est obligatoire.' })
  @MaxLength(120)
  title: string;

  @IsIn(CATEGORIES, { message: 'Catégorie inconnue.' })
  category: Category;

  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Le type est obligatoire.' })
  @MaxLength(80)
  type: string;

  @Transform(trim)
  @Matches(/^\d{4}$/, { message: "L'année doit comporter 4 chiffres." })
  year: string;

  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Le résumé est obligatoire.' })
  @MaxLength(300)
  summary: string;

  @IsOptional()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'Couleur invalide.' })
  tint?: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @Matches(IMAGE_URL, { message: "Adresse d'image invalide." })
  @MaxLength(500)
  coverUrl?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(200)
  role?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  technologies?: string[];

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsIn(STATUSES, { message: 'Statut inconnu.' })
  status?: Status | null;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(PLATFORMS, { each: true, message: 'Plateforme inconnue.' })
  platforms?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => TextItemDto)
  audience?: TextItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => TextItemDto)
  features?: TextItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => StatItemDto)
  stats?: StatItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => LinkItemDto)
  links?: LinkItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ContactItemDto)
  contacts?: ContactItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => VideoItemDto)
  videos?: VideoItemDto[];

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @Matches(/^https?:\/\/\S+$/, { message: 'Le lien doit commencer par http:// ou https://.' })
  @MaxLength(500)
  link?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  context?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  solution?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  result?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(24)
  @ValidateNested({ each: true })
  @Type(() => GalleryItemDto)
  gallery?: GalleryItemDto[];

  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class ReorderProjectsDto {
  @IsArray()
  @ArrayMaxSize(500)
  @IsString({ each: true })
  ids: string[];
}
