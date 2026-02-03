import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserFilm } from './entities/user-film.entity';
import { Film } from '../film/entities/film.entity';
import { AddFilmToUserDto } from './dto/add-film-to-user.dto';
import { UpdateUserFilmDto } from './dto/update-user-film.dto';

@Injectable()
export class UserFilmService {
    constructor(
        @InjectRepository(UserFilm)
        private readonly userFilmRepository: Repository<UserFilm>,
        @InjectRepository(Film)
        private readonly filmRepository: Repository<Film>,
    ) {}

    async addFilmToUser(userId: number, addFilmDto: AddFilmToUserDto) {
        const { filmId, status, rating, review, isFavorite } = addFilmDto;

        const film = await this.filmRepository.findOne({
            where: { id: filmId },
        });

        if (!film) {
            throw new NotFoundException(`Фильм с ID ${filmId} не найден`);
        }

        const existingUserFilm = await this.userFilmRepository.findOne({
            where: {
                user: { id: userId },
                film: { id: filmId },
            },
        });

        if (existingUserFilm) {
            throw new ConflictException('Этот фильм уже добавлен в ваш список');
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

    async updateUserFilm(userFilmId: number, userId: number, updateDto: UpdateUserFilmDto) {
        const userFilm = await this.userFilmRepository.findOne({
            where: { id: userFilmId },
            relations: ['user', 'film'],
        });

        if (!userFilm) {
            throw new NotFoundException('Запись не найдена');
        }

        if (userFilm.user.id !== userId) {
            throw new ForbiddenException('Вы не можете изменять чужие фильмы');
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

    async getMyFilms(userId: number) {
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
                genres: uf.film.genres || [],
            },
            status: uf.status,
            rating: uf.rating,
            review: uf.review,
            isFavorite: uf.isFavorite,
            createdAt: uf.createdAt,
            updatedAt: uf.updatedAt,
        }));
    }

    async getFavoriteFilms(userId: number) {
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
                genres: uf.film.genres || [],
            },
            status: uf.status,
            rating: uf.rating,
            review: uf.review,
            isFavorite: uf.isFavorite,
            createdAt: uf.createdAt,
            updatedAt: uf.updatedAt,
        }));
    }

    async deleteUserFilm(userFilmId: number, userId: number) {
        const userFilm = await this.userFilmRepository.findOne({
            where: { id: userFilmId },
            relations: ['user', 'film'],
        });

        if (!userFilm) {
            throw new NotFoundException('Запись не найдена');
        }

        if (userFilm.user.id !== userId) {
            throw new ForbiddenException('Вы не можете удалять чужие фильмы');
        }

        await this.userFilmRepository.remove(userFilm);

        return {
            message: `Фильм "${userFilm.film.title}" удалён из вашего списка`,
        };
    }
}