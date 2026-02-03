import { Module } from '@nestjs/common';
import { UserFilmService } from './user-film.service';
import { UserFilmController } from './user-film.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserFilm } from './entities/user-film.entity';
import { Film } from '../film/entities/film.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserFilm, Film])],
  controllers: [UserFilmController],
  providers: [UserFilmService],
})
export class UserFilmModule {}
