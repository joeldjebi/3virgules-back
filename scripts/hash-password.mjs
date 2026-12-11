// Usage : npm run hash-password -- "mon mot de passe"
import { hash } from 'bcryptjs';

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Donnez un mot de passe d\'au moins 12 caractères : npm run hash-password -- "..."');
  process.exit(1);
}
console.log(await hash(password, 12));
