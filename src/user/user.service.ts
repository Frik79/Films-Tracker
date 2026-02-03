import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import {UserFilm} from "../user-film/entities/user-film.entity";
import { UserResponseDto } from './dto/user-response.dto';
import { UserFilmSummaryDto } from './dto/user-film-summary.dto';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(UserFilm)
        private readonly userFilmRepository: Repository<UserFilm>,
    ) {}

    async findById(userId: number): Promise<UserResponseDto> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('Користувача не знайдено');
        }

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            googleId: user.googleId,
        };
    }

    async getUserFilms(userId: number): Promise<UserFilmSummaryDto[]> {
        const userFilms = await this.userFilmRepository.find({
            where: { user: { id: userId} },
            relations: ['film'],
        });

        return userFilms.map(uf => ({
            id: uf.film.id,
            title: uf.film.title,
            status: uf.status,
            rating: uf.rating,
            review: uf.review,
            isFavorite: uf.isFavorite,
        }));
    }
}
