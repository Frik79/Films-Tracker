export class UserFilmSummaryDto {
    id: number;
    title: string;
    status: string;
    rating: number | null;
    review: string | null;
    isFavorite: boolean;
}
