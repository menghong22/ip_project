import { Module } from '@nestjs/common';
import { Pool } from 'pg';
import { RemindersService } from './reminders.service.js';

export const BOUND_POOL = 'BoundPool'; // only if your service uses a string/custom token

@Module({
  providers: [
    {
      provide: Pool, // or the BoundPool class/token your service injects
      useFactory: () => new Pool({ connectionString: process.env.DATABASE_URL }),
    },
    RemindersService,
  ],
  exports: [RemindersService],
})
export class RemindersModule {}