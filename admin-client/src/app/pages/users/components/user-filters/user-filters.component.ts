import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';

@Component({
  selector: 'app-user-filters',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatSelectModule, SearchBoxComponent],
  template: `
    <div class="filters-bar">
      <app-search-box
        class="search-grow"
        placeholder="Search by name, email or username..."
        [value]="search()"
        (valueChange)="searchChange.emit($event)">
      </app-search-box>

      <mat-form-field appearance="outline" class="role-select">
        <mat-label>Role</mat-label>
        <mat-select [ngModel]="role() || 'All'" (ngModelChange)="roleChange.emit($event)">
          @for (r of roleOptions; track r) {
            <mat-option [value]="r">{{ r }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    </div>
  `,
  styles: [`
    .filters-bar {
      display: flex; gap: 16px; align-items: flex-start; flex-wrap: wrap;
    }
    .search-grow {
      flex: 1; min-width: 240px; display: block;
    }
    .role-select {
      width: 160px;
      ::ng-deep .mat-mdc-form-field-subscript-wrapper { display: none; }
    }
  `]
})
export class UserFiltersComponent {
  search = input<string>('');
  role   = input<string>('');

  searchChange = output<string>();
  roleChange   = output<string>();

  roleOptions = ['All', 'Customer', 'Coach', 'Admin'];
}
