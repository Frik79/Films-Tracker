import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { GenreService } from './genre.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('genres')
export class GenreController {
    constructor(private readonly genreService: GenreService) {}

    @Get()
    async getAllGenres() {
        return this.genreService.getAllGenres();
    }

    @Get(':id')
    async getGenreById(@Param('id', ParseIntPipe) id: number) {
        return this.genreService.getGenreById(id);
    }

    @Get(':id/films')
    async getFilmsByGenre(@Param('id', ParseIntPipe) id: number) {
        return this.genreService.getFilmsByGenre(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async createGenre(@Body() createGenreDto: CreateGenreDto) {
        return this.genreService.createGenre(createGenreDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async deleteGenre(@Param('id', ParseIntPipe) id: number) {
        return this.genreService.deleteGenre(id);
    }
}
