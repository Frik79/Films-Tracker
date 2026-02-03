import {Column, Entity, PrimaryGeneratedColumn, OneToMany} from "typeorm";
import {UserFilm} from "../../user-film/entities/user-film.entity";

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    email: string;

    @Column()
    googleId: string;

    @Column()
    name: string;

    @OneToMany(() => UserFilm, userFilm => userFilm.user)
    userFilms: UserFilm[];
}
