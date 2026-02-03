import {Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards} from '@nestjs/common';
import { FilmService } from './film.service';
import {CreateFilmDto} from "./dto/create-film.dto";
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('films')
export class FilmController {
    constructor(private readonly filmService: FilmService) {}

    @Get()
    async getAllFilms(
        @Query('page') page = '1',
        @Query('limit') limit = '10',
    ) {
        const pageNumber = Math.max(1, Number(page) || 1);
        const limitNumber = Math.max(1, Math.min(100, Number(limit) || 10));

        return this.filmService.getAllFilms(pageNumber, limitNumber);
    }

    @Get(':id')
    async getFilmById(@Param('id', ParseIntPipe) id: number) {
        return this.filmService.getFilmById(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async createFilm(@Body() body: CreateFilmDto) {
        return this.filmService.createFilm(body);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    async updateFilm(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: CreateFilmDto
    ) {
        return this.filmService.updateFilm(id, body);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async deleteFilm(@Param('id', ParseIntPipe) id: number) {
        return this.filmService.deleteFilm(id);
    }
}
