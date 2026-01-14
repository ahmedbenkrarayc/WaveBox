import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/pages/mainpage/mainpage').then(c => c.Mainpage)  
    }
];
