import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { ItemStatusName } from '../../../core/models/item.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule, MatChipsModule],
  template: `
    <mat-chip-set>
      <mat-chip [ngClass]="getStatusClass()">
        {{ getStatusLabel() }}
      </mat-chip>
    </mat-chip-set>
  `,
  styles: [`
    mat-chip {
      font-size: 12px;
      font-weight: 500;
      min-height: 24px;
    }

    .status-active {
      background-color: #2196F3 !important;
      color: white !important;
    }

    .status-claimed {
      background-color: #4CAF50 !important;
      color: white !important;
    }

    .status-unclaimed {
      background-color: #FF9800 !important;
      color: white !important;
    }

    .status-donated {
      background-color: #9E9E9E !important;
      color: white !important;
    }
  `],
})
export class StatusBadgeComponent {
  @Input() status!: ItemStatusName;

  getStatusLabel(): string {
    switch (this.status) {
      case ItemStatusName.ACTIVE:
        return 'Active';
      case ItemStatusName.CLAIMED:
        return 'Claimed';
      case ItemStatusName.UNCLAIMED:
        return 'Unclaimed';
      case ItemStatusName.DONATED:
        return 'Donated';
      default:
        return 'Unknown';
    }
  }

  getStatusClass(): string {
    return `status-${this.status}`;
  }
}
