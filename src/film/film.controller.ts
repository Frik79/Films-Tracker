import {Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post} from '@nestjs/common';
import { FilmService } from './film.service';
import {CreateFilmDto} from "../dto/create-film.dto";

@Controller('films')
export class FilmController {
    constructor(private readonly filmService: FilmService) {}

    @Get()
    async getAllFilms() {
        return this.filmService.getAllFilms();
    }

    @Get(':id')
    async getFilmById(@Param('id', ParseIntPipe) id: number) {
        return this.filmService.getFilmById(id);
    }

    @Post()
    async createFilm(@Body() body: CreateFilmDto) {
        return this.filmService.createFilm(body);
    }

    @Patch(':id')
    async updateFilm(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: CreateFilmDto
    ) {
        return this.filmService.updateFilm(id, body);
    }

    @Delete(':id')
    async deleteFilm(@Param('id', ParseIntPipe) id: number) {
        return this.filmService.deleteFilm(id);
    }
}
