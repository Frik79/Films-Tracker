import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import {User} from "../../user/entities/user.entity";
import {Film} from "../../film/entities/film.entity";

@Entity('user_films')
export class UserFilm {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.userFilms, { onDelete: "CASCADE"} )
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => Film, film => film.userFilms, { onDelete: "CASCADE" })
    @JoinColumn({ name: 'film_id' })
    film: Film;

    @Column()
    status: string; // planned | watching | completed

    @Column({ type: 'int', nullable: true })
    rating: number | null;

    @Column({ type: 'text', nullable: true })
    review: string | null;

    @Column({ name: 'is_favorite', default: false })
    isFavorite: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
