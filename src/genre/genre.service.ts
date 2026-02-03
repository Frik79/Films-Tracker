import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from './entities/genre.entity';
import { CreateGenreDto } from './dto/create-genre.dto';
import { GenreResponseDto } from './dto/genre-response.dto';
import { GenreWithFilmsResponseDto } from './dto/genre-with-films-response.dto';

@Injectable()
export class GenreService {
    constructor(
        @InjectRepository(Genre)
        private readonly genreRepository: Repository<Genre>,
    ) {}

    async getAllGenres(): Promise<GenreResponseDto[]> {
        return this.genreRepository.find({
            order: { name: 'ASC' },
        });
    }

    async getGenreById(id: number): Promise<GenreResponseDto> {
        const genre = await this.genreRepository.findOne({
            where: { id },
        });

        if (!genre) {
            throw new NotFoundException(`Жанр з ID ${id} не знайдено`);
        }

        return genre;
    }

    async getFilmsByGenre(id: number): Promise<GenreWithFilmsResponseDto> {
        const genre = await this.genreRepository.findOne({
            where: { id },
            relations: ['films', 'films.genres'],
        });

        if (!genre) {
            throw new NotFoundException(`Жанр з ID ${id} не знайдено`);
        }

        return {
            id: genre.id,
            name: genre.name,
            films: genre.films.map(film => ({
                id: film.id,
                title: film.title,
                genres: film.genres?.map(g => ({ id: g.id, name: g.name })) || [],
            })),
        };
    }

    async createGenre(createGenreDto: CreateGenreDto): Promise<GenreResponseDto> {
        const { name } = createGenreDto;

        const existingGenre = await this.genreRepository.findOne({
            where: { name },
        });

        if (existingGenre) {
            throw new ConflictException(`Жанр "${name}" вже існує`);
        }

        const genre = this.genreRepository.create({ name });
        return this.genreRepository.save(genre);
    }

    async deleteGenre(id: number): Promise<{ message: string }> {
        const genre = await this.genreRepository.findOne({
            where: { id },
        });

        if (!genre) {
            throw new NotFoundException(`Жанр з ID ${id} не знайдено`);
        }

        const genreName = genre.name;
        await this.genreRepository.remove(genre);
        return { message: `Жанр "${genreName}" успішно видалено` };
    }
}