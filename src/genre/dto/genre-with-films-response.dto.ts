export class GenreWithFilmsResponseDto {
    id: number;
    name: string;
    films: {
        id: number;
        title: string;
        genres: { id: number; name: string }[];
    }[];
}
