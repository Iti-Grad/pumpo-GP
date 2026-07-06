import { Component, Input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [MatIconModule, RouterModule, NgTemplateOutlet],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss'
})
export class StatCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: string | number;
  @Input({ required: true }) icon!: string;
  @Input() trend?: { value: number; isPositive: boolean };
  /** Route to navigate to when the card is clicked. Card renders as a plain div when omitted. */
  @Input() link?: string;
  @Input() queryParams?: Record<string, string>;
}
