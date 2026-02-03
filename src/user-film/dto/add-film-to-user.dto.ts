import {IsBoolean, IsIn, IsNumber, IsOptional, IsString, Max, Min} from "class-validator";

export class AddFilmToUserDto {
    @IsNumber()
    filmId: number;

    @IsString()
    @IsIn(['planned', 'watching', 'completed'], {
        message: 'status має бути одним з: planned, watching, completed'
    })
    status: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(10)
    rating?: number;

    @IsOptional()
    @IsString()
    review?: string;

    @IsOptional()
    @IsBoolean()
    isFavorite?: boolean;
}
