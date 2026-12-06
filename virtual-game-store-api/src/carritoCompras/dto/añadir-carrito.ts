import {
  IsOptional,
  IsNotEmpty,
  IsString,
  MaxLength,
  IsInt,
  IsNumber,
} from 'class-validator';
export class AnadirCarritoDto {
  @IsInt()
  @IsOptional()
  idUsuario: number;

  @IsNumber()
  @IsNotEmpty()
  total: number;
}
