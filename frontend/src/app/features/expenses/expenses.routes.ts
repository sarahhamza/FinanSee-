import { Routes } from '@angular/router';
import { ExpensesComponent } from './expenses.component';
import { ExpenseFormComponent } from './components/expense-form.component';
import { ExpensesListComponent } from './components/expenses-list.component';
import { AnomaliesDashboardComponent } from './components/anomalies-dashboard.component';
import { ExpenseReportingComponent } from './components/expense-reporting.component';
import { CategoriesManagementComponent } from './components/categories-management.component';

export const EXPENSES_ROUTES: Routes = [
  {
    path: '',
    component: ExpensesComponent,
    children: [
      {
        path: '',
        component: ExpensesListComponent,
      },
      {
        path: 'create',
        component: ExpenseFormComponent,
      },
      {
        path: 'anomalies',
        component: AnomaliesDashboardComponent,
      },
      {
        path: 'reporting',
        component: ExpenseReportingComponent,
      },
      {
        path: 'categories',
        component: CategoriesManagementComponent,
      },
    ],
  },
];
