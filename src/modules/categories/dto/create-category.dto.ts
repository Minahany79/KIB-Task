import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateCategoryDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  titleEn: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  titleAr: string;
}
