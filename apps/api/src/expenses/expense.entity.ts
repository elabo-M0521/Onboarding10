import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Expense {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'date' })
  date!: string; // YYYY-MM-DD

  @Column({ type: 'int' })
  amount!: number;

  @Column()
  category!: string;
}
