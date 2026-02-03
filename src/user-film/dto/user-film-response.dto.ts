export class UserFilmResponseDto {
    id: number;
    userId: number;
    filmId: number;
    status: string;
    rating: number | null;
    review: string | null;
    isFavorite: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
