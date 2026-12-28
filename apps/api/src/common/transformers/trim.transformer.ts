import { Transform } from 'class-transformer';

/**
 * Removes the spaces around a text field, so a blank one counts as empty
 */
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
