import { Injectable } from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {JwtService} from "@nestjs/jwt";
import {User} from "../user/entities/user.entity";

@Injectable()
export class AuthService {
    constructor(@InjectRepository(User) private usersRepo: Repository<User>, private jwtService: JwtService) {}

    async googleLogin(googleUser: { googleId: string; email: string; name: string }) {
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
            user,
        };
    }
}
