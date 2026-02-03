export class UserFilmWithDetailsResponseDto {
    id: number;
    film: {
        id: number;
        title: string;
        genres: { id: number; name: string }[];
    };
    status: string;
    rating: number | null;
    review: string | null;
    isFavorite: boolean;
    createdAt: Date;
    updatedAt: Date;
}
