import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';

@Component({
  selector: 'app-user-filters',
  standalone: true,
  imports: [FormsModule, TranslocoPipe, MatFormFieldModule, MatSelectModule, SearchBoxComponent],
  template: `
    <div class="filters-bar">
      <app-search-box
        class="search-grow"
        placeholderKey="users.searchPlaceholder"
        [value]="search()"
        (valueChange)="searchChange.emit($event)">
      </app-search-box>

      <mat-form-field appearance="outline" class="role-select">
        <mat-label>{{ 'users.roleFilter' | transloco }}</mat-label>
        <mat-select [ngModel]="role() || 'All'" (ngModelChange)="roleChange.emit($event)">
          @for (r of roleKeys; track r.value) {
            <mat-option [value]="r.value">{{ r.key | transloco }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; gap: 16px; align-items: flex-start; flex-wrap: wrap; }
    .search-grow { flex: 1; min-width: 240px; display: block; }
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

  roleKeys = [
    { key: 'role.all',      value: 'All'      },
    { key: 'role.customer', value: 'Customer' },
    { key: 'role.coach',    value: 'Coach'    },
    { key: 'role.admin',    value: 'Admin'    },
  ];
}
