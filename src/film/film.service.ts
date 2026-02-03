import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Film } from './entities/film.entity';
import { Genre } from '../genre/entities/genre.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';
import { PaginatedResponseDto } from './dto/paginated-response.dto';

@Injectable()
export class FilmService {
    constructor(
        @InjectRepository(Film)
        private readonly filmRepository: Repository<Film>,
        @InjectRepository(Genre)
        private readonly genreRepository: Repository<Genre>,
    ) {}

    async getAllFilms(page: number, limit: number): Promise<PaginatedResponseDto<FilmResponseDto>> {
        const skip = (page - 1) * limit;

        const [films, total] = await this.filmRepository.findAndCount({
            relations: ['genres'],
            skip,
            take: limit,
            order: { id: 'DESC' },
        });

        const items: FilmResponseDto[] = films.map(film => ({
            id: film.id,
            title: film.title,
            genres: film.genres?.map(g => ({ id: g.id, name: g.name })) || [],
        }));

        return {
            items,
            total,
            page,
            limit,
        };
    }

    async createFilm(createFilmDto: CreateFilmDto): Promise<FilmResponseDto> {
        const { title, genreIds } = createFilmDto;

        const film = this.filmRepository.create({ title });

        if (genreIds && genreIds.length > 0) {
            const genres = await this.genreRepository.findBy({
                id: In(genreIds),
            });

            if (genres.length !== genreIds.length) {
                throw new NotFoundException('Один або кілька жанрів не знайдено');
            }

            film.genres = genres;
        }

        const savedFilm = await this.filmRepository.save(film);

        return {
            id: savedFilm.id,
            title: savedFilm.title,
            genres: savedFilm.genres?.map(g => ({ id: g.id, name: g.name })) || [],
        };
    }

    async getFilmById(id: number): Promise<FilmResponseDto> {
        const film = await this.filmRepository.findOne({
            where: { id },
            relations: ['genres'],
        });

        if (!film) {
            throw new NotFoundException(`Фільм з ID ${id} не знайдено`);
        }

        return {
            id: film.id,
            title: film.title,
            genres: film.genres?.map(g => ({ id: g.id, name: g.name })) || [],
        };
    }

    async updateFilm(id: number, updateFilmDto: CreateFilmDto): Promise<FilmResponseDto> {
        const film = await this.filmRepository.findOne({
            where: { id },
            relations: ['genres'],
        });

        if (!film) {
            throw new NotFoundException(`Фільм з ID ${id} не знайдено`);
        }

        if (updateFilmDto.title) {
            film.title = updateFilmDto.title;
        }

        if (updateFilmDto.genreIds !== undefined) {
            if (updateFilmDto.genreIds.length > 0) {
                const genres = await this.genreRepository.findBy({
                    id: In(updateFilmDto.genreIds),
                });

                if (genres.length !== updateFilmDto.genreIds.length) {
                    throw new NotFoundException('Один або декілька жанрів не знайдено');
                }

                film.genres = genres;
            } else {
                film.genres = [];
            }
        }

        const savedFilm = await this.filmRepository.save(film);

        return {
            id: savedFilm.id,
            title: savedFilm.title,
            genres: savedFilm.genres?.map(g => ({ id: g.id, name: g.name })) || [],
        };
    }

    async deleteFilm(id: number) {
        const film = await this.filmRepository.findOne({ where: { id } });

        if (!film) {
            throw new NotFoundException(`Фільм з ID ${id} не знайдено`);
        }

        await this.filmRepository.remove(film);

        return {
            message: `Фільм "${film.title}" успішно видалено`,
            id,
        };
    }
}
