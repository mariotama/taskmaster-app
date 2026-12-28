import { IsInt, Max, Min } from 'class-validator';

/**
 * Query parameters of a paged list
 */
export class PaginationDto {
  @IsInt({ message: 'Page must be a whole number' })
  @Min(1, { message: 'Page must be at least 1' })
  page: number = 1;

  @IsInt({ message: 'Limit must be a whole number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: `Limit can't exceed 100` })
  limit: number = 10;
}
