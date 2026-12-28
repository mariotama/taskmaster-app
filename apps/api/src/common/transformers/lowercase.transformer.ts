import { Transform } from 'class-transformer';

/**
 * Stores and compares a text field in lowercase
 */
export const Lowercase = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.toLowerCase() : value,
  );
