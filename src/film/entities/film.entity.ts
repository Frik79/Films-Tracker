import {Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn} from "typeorm";
import {UserFilm} from "../../user-film/entities/user-film.entity";
import {Genre} from "../../genre/entities/genre.entity";

@Entity('films')
export class Film {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @OneToMany(() => UserFilm, userFilm => userFilm.film)
    userFilms: UserFilm[];

    @ManyToMany(() => Genre, genre => genre.films)
    @JoinTable({
        name: 'films_genres',
        joinColumn: {name: 'film_id', referencedColumnName: 'id'},
        inverseJoinColumn: {name: 'genre_id', referencedColumnName: 'id'},
    })
    genres: Genre[];
}
