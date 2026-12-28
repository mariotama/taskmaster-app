import { resolve } from 'node:path';

export const CONSUMER = 'taskmaster-web';
export const PROVIDER = 'taskmaster-api';
export const CONTRACTS_DIR = resolve(import.meta.dirname, '../../../contracts');
export const CONTRACT_FILE = resolve(
  CONTRACTS_DIR,
  `${CONSUMER}-${PROVIDER}.json`
);
