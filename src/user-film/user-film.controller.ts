import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Request,
    UseGuards
} from '@nestjs/common';
import { UserFilmService } from './user-film.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AddFilmToUserDto } from '../dto/add-film-to-user.dto';
import { UpdateUserFilmDto } from '../dto/update-user-film.dto';

@Controller('user-films')
@UseGuards(JwtAuthGuard)
export class UserFilmController {
    constructor(private readonly userFilmService: UserFilmService) {}

    @Post()
    async addFilmToUser(@Request() req, @Body() addFilmDto: AddFilmToUserDto) {
        const userId = req.user.userId;
        return this.userFilmService.addFilmToUser(userId, addFilmDto);
    }

    @Patch(':id')
    async updateUserFilm(
        @Param('id', ParseIntPipe) id: number,
        @Request() req,
        @Body() updateDto: UpdateUserFilmDto,
    ) {
        const userId = req.user.userId;
        return this.userFilmService.updateUserFilm(id, userId, updateDto);
    }

    @Get('my')
    async getMyFilms(@Request() req) {
        const userId = req.user.userId;
        return this.userFilmService.getMyFilms(userId);
    }

    @Get('favorites')
    async getFavoriteFilms(@Request() req) {
        const userId = req.user.userId;
        return this.userFilmService.getFavoriteFilms(userId);
    }

    @Delete(':id')
    async deleteUserFilm(@Param('id', ParseIntPipe) id: number, @Request() req) {
        const userId = req.user.userId;
        return this.userFilmService.deleteUserFilm(id, userId);
    }
}
