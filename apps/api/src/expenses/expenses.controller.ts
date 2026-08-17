import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ExpensesService } from './expenses.service';

type ExpenseInput = { date: string; amount: number; category: string };

@Controller('expenses')
export class ExpensesController {
  constructor(private expensesService: ExpensesService) {}

  // ---------- 集計（/expenses/summary/...）----------
  @Get('summary/daily')
  summaryDaily() {
    return this.expensesService.summaryByUnit('day');
  }

  @Get('summary/weekly')
  summaryWeekly() {
    return this.expensesService.summaryByUnit('week');
  }

  @Get('summary/monthly')
  summaryMonthly() {
    return this.expensesService.summaryByUnit('month');
  }

  @Get('summary/category')
  summaryCategory(@Query('month') month?: string) {
    const target = month ?? new Date().toISOString().slice(0, 7);
    return this.expensesService.summaryByCategory(target);
  }

  // ---------- CRUD ----------
  @Get()
  findAll() {
    return this.expensesService.findAll();
  }

  @Post()
  create(@Body() body: ExpenseInput) {
    return this.expensesService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() body: Partial<ExpenseInput>) {
    return this.expensesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.expensesService.remove(id);
  }
}
