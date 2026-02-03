import {Column, Entity, ManyToMany, PrimaryGeneratedColumn} from "typeorm";
import {Film} from "../../film/entities/film.entity";

@Entity('genres')
export class Genre {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    name: string;

    @ManyToMany(() => Film, film => film.genres)
    films: Film[];
}
