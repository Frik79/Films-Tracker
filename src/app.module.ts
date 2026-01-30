import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {TypeOrmModule} from "@nestjs/typeorm";
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from "@nestjs/config";
import { UserModule } from './user/user.module';
import { FilmModule } from './film/film.module';
import { GenreModule } from './genre/genre.module';
import { UserFilmModule } from './user-film/user-film.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST,
            port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
            autoLoadEntities: true,
            synchronize: true
        }),
        AuthModule,
        UserModule,
        FilmModule,
        GenreModule,
        UserFilmModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
