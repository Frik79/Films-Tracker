import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getCurrentUser(@Request() req) {
        const user = await this.userService.findById(req.user.userId);

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            googleId: user.googleId,
        };
    }

    @Get('me/films')
    @UseGuards(JwtAuthGuard)
    async getMyFilms(@Request() req) {
        const  userId = req.user.userId;
        return this.userService.getUserFilms(userId);
    }
}
