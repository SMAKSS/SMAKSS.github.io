import { DurableObject } from 'cloudflare:workers';
import { ASK_MAX_DAILY_LIMIT } from '../src/features/ask-max/ask-max.constants';

const MILLISECONDS_PER_DAY = 86_400_000;

/**
 * Keeps a shared, persistent budget for all Ask about Max visitors.
 */
export class AskMaxQuota extends DurableObject {
  /**
   * Reserves one inference or returns the wait until the next UTC day in seconds.
   */
  reserve() {
    const now = Date.now();
    const day = Math.floor(now / MILLISECONDS_PER_DAY);
    const budget = this.ctx.storage.kv.get('budget');
    const count = budget?.day === day ? budget.count : 0;

    if (count >= ASK_MAX_DAILY_LIMIT) {
      return Math.ceil(((day + 1) * MILLISECONDS_PER_DAY - now) / 1000);
    }

    this.ctx.storage.kv.put('budget', { day, count: count + 1 });
    return 0;
  }
}
