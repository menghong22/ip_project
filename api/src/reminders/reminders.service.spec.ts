import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RemindersService } from './reminders.service.js';

describe('RemindersService', () => {
  const mockPool = {
    query: vi.fn(),
  };

  let service: RemindersService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new RemindersService(mockPool as never);
  });

  it('marks unreminded overdue loans once and skips already-reminded ones', async () => {
    mockPool.query
      .mockResolvedValueOnce({
        rows: [{ id: 10, user_id: 2, equipment_id: 5, due_date: '2026-12-01T00:00:00Z' }],
      })
      .mockResolvedValueOnce({ rowCount: 1 });

    await service.sendOverdueReminders();

    expect(mockPool.query).toHaveBeenCalledTimes(2);
    expect(mockPool.query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('UPDATE loans SET overdue_reminded_at = NOW()'),
      [10],
    );
  });

  it('does nothing when no overdue loans need reminders', async () => {
    mockPool.query.mockResolvedValueOnce({ rows: [] });

    await service.sendOverdueReminders();

    expect(mockPool.query).toHaveBeenCalledTimes(1);
  });
});