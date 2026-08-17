import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './expense.entity';

type ExpenseInput = { date: string; amount: number; category: string };

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private expensesRepository: Repository<Expense>,
  ) {}

  // ---------- CRUD ----------
  findAll() {
    return this.expensesRepository.find({
      order: { date: 'DESC', id: 'DESC' },
    });
  }

  create(data: ExpenseInput) {
    return this.expensesRepository.save(data);
  }

  update(id: number, data: Partial<ExpenseInput>) {
    return this.expensesRepository.update(id, data);
  }

  remove(id: number) {
    return this.expensesRepository.delete(id);
  }

  // ---------- 集計（SQL GROUP BY） ----------
  // 日/週/月ごとの合計金額
  async summaryByUnit(unit: 'day' | 'week' | 'month') {
    const period =
      unit === 'day'
        ? "TO_CHAR(e.date, 'YYYY-MM-DD')"
        : unit === 'week'
          ? "TO_CHAR(DATE_TRUNC('week', e.date), 'YYYY-MM-DD')"
          : "TO_CHAR(e.date, 'YYYY-MM')";

    const rows = await this.expensesRepository
      .createQueryBuilder('e')
      .select(period, 'period')
      .addSelect('SUM(e.amount)', 'total')
      .groupBy(period)
      .orderBy('period', 'DESC')
      .getRawMany();

    return rows.map((r) => ({ period: r.period, total: Number(r.total) }));
  }

  // カテゴリ別の（指定月の）合計金額
  async summaryByCategory(month: string) {
    const rows = await this.expensesRepository
      .createQueryBuilder('e')
      .select('e.category', 'category')
      .addSelect('SUM(e.amount)', 'total')
      .where("TO_CHAR(e.date, 'YYYY-MM') = :month", { month })
      .groupBy('e.category')
      .orderBy('total', 'DESC')
      .getRawMany();

    return rows.map((r) => ({ category: r.category, total: Number(r.total) }));
  }
}
