import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ItemsService } from '../items.service';

@Injectable()
export class ItemsTasksService {
  private readonly logger = new Logger(ItemsTasksService.name);

  constructor(private itemsService: ItemsService) {}

  // Run daily at midnight to check for overdue items
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleOverdueItems() {
    this.logger.log('Running scheduled task: Mark overdue items as unclaimed');

    try {
      const count = await this.itemsService.markOverdueAsUnclaimed();
      this.logger.log(`Successfully marked ${count} items as unclaimed`);
    } catch (error) {
      this.logger.error('Error marking items as unclaimed', error.stack);
    }
  }

  // Manual trigger endpoint for testing or immediate execution
  async triggerManually() {
    this.logger.log('Manually triggered: Mark overdue items as unclaimed');
    const count = await this.itemsService.markOverdueAsUnclaimed();
    return { message: `Marked ${count} items as unclaimed` };
  }
}
