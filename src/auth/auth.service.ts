import { Injectable } from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {JwtService} from "@nestjs/jwt";
import {User} from "../user/entities/user.entity";
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
    constructor(@InjectRepository(User) private usersRepo: Repository<User>, private jwtService: JwtService) {}

    async googleLogin(googleUser: { googleId: string; email: string; name: string }): Promise<AuthResponseDto> {
        let user = await this.usersRepo.findOne({
            where: { googleId: googleUser.googleId },
        });

        if (!user) {
            user = this.usersRepo.create({
                googleId: googleUser.googleId,
                email: googleUser.email,
                name: googleUser.name,
            });
            await this.usersRepo.save(user);
        }

        const payload = { sub: user.id, email: user.email };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                googleId: user.googleId,
            },
        };
    }
}
