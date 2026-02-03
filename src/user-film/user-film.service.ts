import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserFilm } from './entities/user-film.entity';
import { Film } from '../film/entities/film.entity';
import { AddFilmToUserDto } from './dto/add-film-to-user.dto';
import { UpdateUserFilmDto } from './dto/update-user-film.dto';
import { UserFilmResponseDto } from './dto/user-film-response.dto';
import { UserFilmWithDetailsResponseDto } from './dto/user-film-with-details-response.dto';

@Injectable()
export class UserFilmService {
    constructor(
        @InjectRepository(UserFilm)
        private readonly userFilmRepository: Repository<UserFilm>,
        @InjectRepository(Film)
        private readonly filmRepository: Repository<Film>,
    ) {}

    async addFilmToUser(userId: number, addFilmDto: AddFilmToUserDto): Promise<UserFilmResponseDto> {
        const { filmId, status, rating, review, isFavorite } = addFilmDto;

        const film = await this.filmRepository.findOne({
            where: { id: filmId },
        });

        if (!film) {
            throw new NotFoundException(`Фільм з ID ${filmId} не знайдено`);
        }

        const existingUserFilm = await this.userFilmRepository.findOne({
            where: {
                user: { id: userId },
                film: { id: filmId },
            },
        });

        if (existingUserFilm) {
            throw new ConflictException('Цей фільм вже доданий до вашого списку');
        }

        const userFilm = new UserFilm();
        userFilm.user = { id: userId } as any;
        userFilm.film = film;
        userFilm.status = status;
        userFilm.rating = rating ?? null;
        userFilm.review = review ?? null;
        userFilm.isFavorite = isFavorite ?? false;

        const saved = await this.userFilmRepository.save(userFilm);

        return {
            id: saved.id,
            userId,
            filmId,
            status: saved.status,
            rating: saved.rating,
            review: saved.review,
            isFavorite: saved.isFavorite,
        };
    }

    async updateUserFilm(userFilmId: number, userId: number, updateDto: UpdateUserFilmDto): Promise<UserFilmResponseDto> {
        const userFilm = await this.userFilmRepository.findOne({
            where: { id: userFilmId },
            relations: ['user', 'film'],
        });

        if (!userFilm) {
            throw new NotFoundException('Запис не знайдено');
        }

        if (userFilm.user.id !== userId) {
            throw new ForbiddenException('Ви не можете змінювати чужі фільми');
        }

        if (updateDto.status !== undefined) {
            userFilm.status = updateDto.status;
        }
        if (updateDto.rating !== undefined) {
            userFilm.rating = updateDto.rating;
        }
        if (updateDto.review !== undefined) {
            userFilm.review = updateDto.review;
        }
        if (updateDto.isFavorite !== undefined) {
            userFilm.isFavorite = updateDto.isFavorite;
        }

        const updated = await this.userFilmRepository.save(userFilm);

        return {
            id: updated.id,
            userId: updated.user.id,
            filmId: updated.film.id,
            status: updated.status,
            rating: updated.rating,
            review: updated.review,
            isFavorite: updated.isFavorite,
        };
    }

    async getMyFilms(userId: number): Promise<UserFilmWithDetailsResponseDto[]> {
        const userFilms = await this.userFilmRepository.find({
            where: { user: { id: userId } },
            relations: ['film', 'film.genres'],
            order: { createdAt: 'DESC' },
        });

        return userFilms.map(uf => ({
            id: uf.id,
            film: {
                id: uf.film.id,
                title: uf.film.title,
                genres: uf.film.genres?.map(g => ({ id: g.id, name: g.name })) || [],
            },
            status: uf.status,
            rating: uf.rating,
            review: uf.review,
            isFavorite: uf.isFavorite,
            createdAt: uf.createdAt,
            updatedAt: uf.updatedAt,
        }));
    }

    async getFavoriteFilms(userId: number): Promise<UserFilmWithDetailsResponseDto[]> {
        const userFilms = await this.userFilmRepository.find({
            where: {
                user: { id: userId },
                isFavorite: true,
            },
            relations: ['film', 'film.genres'],
            order: { createdAt: 'DESC' },
        });

        return userFilms.map(uf => ({
            id: uf.id,
            film: {
                id: uf.film.id,
                title: uf.film.title,
                genres: uf.film.genres?.map(g => ({ id: g.id, name: g.name })) || [],
            },
            status: uf.status,
            rating: uf.rating,
            review: uf.review,
            isFavorite: uf.isFavorite,
            createdAt: uf.createdAt,
            updatedAt: uf.updatedAt,
        }));
    }

    async deleteUserFilm(userFilmId: number, userId: number): Promise<{ message: string }> {
        const userFilm = await this.userFilmRepository.findOne({
            where: { id: userFilmId },
            relations: ['user', 'film'],
        });

        if (!userFilm) {
            throw new NotFoundException('Запис не знайдено');
        }

        if (userFilm.user.id !== userId) {
            throw new ForbiddenException('Ви не можете видаляти чужі фільми');
        }

        await this.userFilmRepository.remove(userFilm);

        return {
            message: `Фільм "${userFilm.film.title}" видалено з вашого списку`,
        };
    }
}