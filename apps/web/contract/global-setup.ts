import { rmSync } from 'node:fs';
import { CONTRACT_FILE } from './contract-file';

export default () => {
  // Pact sends usage statistics unless told not to
  process.env['PACT_DO_NOT_TRACK'] = 'true';
  // Pact adds to an existing file, so calls the web no longer makes would stay
  rmSync(CONTRACT_FILE, { force: true });
};
