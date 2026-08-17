import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  findAll() {
    return this.categoriesRepository.find({ order: { id: 'ASC' } });
  }

  async create(name: string) {
    // 同名があればそれを返す（重複エラー防止）
    const existing = await this.categoriesRepository.findOne({ where: { name } });
    if (existing) return existing;
    return this.categoriesRepository.save({ name });
  }

  remove(id: number) {
    return this.categoriesRepository.delete(id);
  }
}
