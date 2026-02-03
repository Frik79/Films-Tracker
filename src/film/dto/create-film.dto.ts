import {IsArray, IsOptional, IsString} from "class-validator";

export class CreateFilmDto {
    @IsString()
    title: string;

    @IsOptional()
    @IsArray()
    genreIds?: number[];
}
