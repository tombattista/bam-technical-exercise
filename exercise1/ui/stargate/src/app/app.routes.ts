import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  {
    path: '',            // Empty path means "homepage"
    component: HomeComponent
  },
  // Add other routes here, e.g., { path: 'duties', component: DutyComponent }
];
