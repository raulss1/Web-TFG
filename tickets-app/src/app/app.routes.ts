import { Routes } from '@angular/router';
import { LoginPage } from './Pages/login/login';
import { RegisterPage } from './Pages/register/register';
import { TicketExtractPage } from './Pages/ticket-extract/ticket-extract';
import { HistoryPage } from './Pages/history/history';
import { TicketNumPage } from './Pages/ticket-num/ticket-num';
import { PerfilPage } from './Pages/perfil/perfil';
import { ConfirmarCorreoPage } from './Pages/confirmar-correo/confirmar-correo';
import { DashboardPage } from './Pages/dashboard/dashboard';
import { AuthGuard } from './Guards/AuthGuard.guard';
import { Home } from './Pages/home/home';

export const routes: Routes = [
    {path: 'login', component: LoginPage},
    {path: 'register', component: RegisterPage},
    {path: '', component: Home, canActivate: [AuthGuard], children: [
        {path: '', component: DashboardPage},
        {path: 'UploadTicket', component: TicketExtractPage},
        {path: 'history', component: HistoryPage},
        {path: 'history/ticket/:id', component: TicketNumPage},
        {path: 'perfil', component: PerfilPage},
    ]},
    {path: 'confirmar-correo/:key', component: ConfirmarCorreoPage}
];
