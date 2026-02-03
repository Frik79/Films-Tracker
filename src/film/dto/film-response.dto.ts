export class FilmResponseDto {
    id: number;
    title: string;

    genres: { id: number; name: string }[];
}
