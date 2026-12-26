import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Pool } from 'pg';

@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);

  constructor(private readonly pool: Pool) {}

  @Cron(CronExpression.EVERY_HOUR)
  async sendOverdueReminders() {
    const { rows } = await this.pool.query(`
      SELECT id, user_id, equipment_id, due_date
      FROM loans
      WHERE status = 'checked_out'
        AND due_date < NOW()
        AND overdue_reminded_at IS NULL
    `);

    for (const loan of rows) {
      await this.pool.query(
        `UPDATE loans SET overdue_reminded_at = NOW() WHERE id = $1 AND overdue_reminded_at IS NULL`,
        [loan.id],
      );
      this.logger.log(`Overdue reminder queued for loan ${loan.id} (user ${loan.user_id})`);
    }
  }
}