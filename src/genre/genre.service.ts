import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from '../entity/genre.entity';
import { CreateGenreDto } from '../dto/create-genre.dto';

@Injectable()
export class GenreService {
    constructor(
        @InjectRepository(Genre)
        private readonly genreRepository: Repository<Genre>,
    ) {}

    async getAllGenres() {
        return this.genreRepository.find({
            order: { name: 'ASC' },
        });
    }

    async getGenreById(id: number) {
        const genre = await this.genreRepository.findOne({
            where: { id },
        });

        if (!genre) {
            throw new NotFoundException(`Жанр с ID ${id} не найден`);
        }

        return genre;
    }

    async getFilmsByGenre(id: number) {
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
                genres: film.genres || [],
            })),
        };
    }

    async createGenre(createGenreDto: CreateGenreDto) {
        const { name } = createGenreDto;

        const existingGenre = await this.genreRepository.findOne({
            where: { name },
        });

        if (existingGenre) {
            throw new ConflictException(`Жанр "${name}" уже существует`);
        }

        const genre = this.genreRepository.create({ name });
        return this.genreRepository.save(genre);
    }

    async deleteGenre(id: number) {
        const genre = await this.getGenreById(id);
        await this.genreRepository.remove(genre);
        return { message: `Жанр "${genre.name}" успешно удалён` };
    }
}