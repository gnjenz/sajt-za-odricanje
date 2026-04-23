import { Routes } from '@angular/router';
import { CatalogComponent } from './catalog/catalog.component';
import { HomeComponent } from './home/home.component';
import { StartComponent } from './start/start.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'zapocni', component: StartComponent },
  { path: 'katalog-odricanja', component: CatalogComponent }
];
