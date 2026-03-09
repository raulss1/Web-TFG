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
import { SupervisorPage } from './Pages/supervisor-request/supervisor';
import { AdminSolicitudesPage } from './Pages/admin-solicitudes/admin-solicitudes';
import { MisRespuestasPage } from './Pages/mis-respuestas/mis-respuestas';
import { GroupsPage } from './Pages/groups/groups';
import { GroupDetailsPage } from './Pages/group-details/group-details';
import { DashboardGroupMemberPage } from './Pages/dashboard-group-member/dashboard-group-member';

export const routes: Routes = [
    {path: 'login', component: LoginPage},
    {path: 'register', component: RegisterPage},
    {path: '', component: Home, canActivate: [AuthGuard], children: [
        {path: '', component: DashboardPage},
        {path: 'uploadTicket', component: TicketExtractPage},
        {path: 'history', component: HistoryPage},
        {path: 'history/ticket/:id', component: TicketNumPage},
        {path: 'perfil', component: PerfilPage},
        {path: 'supervisor', component: SupervisorPage},
        {path: 'request', component: AdminSolicitudesPage},
        {path: 'mis-respuestas', component: MisRespuestasPage},
        {path: 'groups', component: GroupsPage},
        {path: 'groups/:group_uuid', component: GroupDetailsPage},
        { path: 'empleado/:user_id', component: DashboardGroupMemberPage },
    ]},
    {path: 'confirmar-correo/:key', component: ConfirmarCorreoPage}
];
