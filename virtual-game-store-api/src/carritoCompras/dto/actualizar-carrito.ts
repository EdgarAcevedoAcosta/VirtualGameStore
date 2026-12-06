import {
  IsOptional,
  IsNotEmpty,
  IsNumber,
  MaxLength,
  IsInt,
} from 'class-validator';
export class ActualizarCarritoDto {
  @IsInt()
  @IsOptional()
  idUsuario?: number;

  @IsNumber()
  @IsNotEmpty()
  total?: number;
}
