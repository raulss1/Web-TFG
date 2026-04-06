import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, tap, of } from 'rxjs';
import { Ticket, UserData } from '../../Models/interfaces';
import Cookies from 'js-cookie';
import { catchError, map } from 'rxjs/operators';

// Definimos una interfaz auxiliar para la respuesta del Login de dj-rest-auth
// Normalmente devuelve: { key: '...', user: { ... } } o tokens + user
interface LoginResponse {
  user: UserData;
  access?: string;
  refresh?: string;
}

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  
  private api_provider = "http://localhost:8000/api/";

  // Inicializamos el estado leyendo del localStorage
  private currentUserSubject = new BehaviorSubject<UserData | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private notificacionesBuzon = new BehaviorSubject<number>(0);
  public notificacionesBuzon$ = this.notificacionesBuzon.asObservable();

  private respuestasUsuario = new BehaviorSubject<any[]>([]);
  public respuestasUsuario$ = this.respuestasUsuario.asObservable();
  
  constructor(private http: HttpClient){}

  register(username:string, password1:string, password2:string, email:string, name:string, lastname:string): Observable<LoginResponse>{
      const api_url = `${this.api_provider}registration/`;
      const body = {
        username, 
        password1, 
        password2, 
        email, 
        firstName: name, 
        lastName: lastname
      };

      return this.http.post<LoginResponse>(api_url, body)
        .pipe(
          tap((response) => {
            if (response.user){
              this.saveUserToStorage(response.user)
            }
          })
        )
  }

  login(username:string, password:string): Observable<LoginResponse>{
    const api_url = `${this.api_provider}authentication/login/`;
    const body = { username, password };

    return this.http.post<LoginResponse>(api_url, body, { withCredentials: true })
      .pipe(
        tap((response) => {
          if (response.user) {
            this.saveUserToStorage(response.user);
          }
        })
      );
  }

  getTicketInfo(ticket: File): Observable<Ticket>{
    const api_url = `${this.api_provider}tickets/`;
    const formData = new FormData();
    
    formData.append('image', ticket);

    const csrfToken = Cookies.get('csrftoken'); 

    return this.http.post<Ticket>(api_url, formData, { 
        withCredentials: true,
        headers: {
            'X-CSRFToken': csrfToken || '' 
        }
    });
  }

  getAllUserTickets(): Observable<Ticket>{
    const api_url = `${this.api_provider}my-tickets/`;

    return this.http.get<Ticket>(api_url, {withCredentials: true});
  }

  getUserTicket(ticket_uuid: string): Observable<Ticket>{
    const api_url = `${this.api_provider}my-tickets/ticketdetail/${ticket_uuid}/`;

    return this.http.get<Ticket>(api_url, {withCredentials: true});
  }

  deleteUserTicket(ticket_uuid: string){
    const api_url = `${this.api_provider}delete/${ticket_uuid}/`;

    return this.http.delete(api_url, {withCredentials: true});
  }

  getUserInfo(): Observable<UserData>{
    const api_url = `${this.api_provider}authentication/userdetails/`;

    return this.http.get<UserData>(api_url, {withCredentials: true});
  }

  refreshToken(): Observable<any> {
    const api_url = `${this.api_provider}authentication/token/refresh/`;
    
    return this.http.post(api_url, {}, { withCredentials: true });
  }

  logout() {
    const api_url = `${this.api_provider}authentication/logout/`;

    return this.http.post(api_url, {}, { withCredentials: true })
      .pipe(
        tap(() => {
          this.removeUserFromStorage();
        })
      );
  }

  verifyEmail(key: string) {
    const api_url = `${this.api_provider}registration/verify-email/`;

    return this.http.post(api_url, { key: key });
  }

  get_expenses_per_month(year: number): Observable<Ticket[]>{
    const api_url = `${this.api_provider}getExpensesMonth/`;

    const body = { year: year }; 

    return this.http.post<Ticket[]>(api_url, body, { withCredentials: true });
  }

  get_expenses_per_company(year: number): Observable<Ticket[]>{
    const api_url = `${this.api_provider}getExpensesCompany/`;

    const body = { year: year }; 

    return this.http.post<Ticket[]>(api_url, body, { withCredentials: true });
  }

  get_group_expenses(group_uuid: string): Observable<any> {
    const api_url = `${this.api_provider}getExpensesPerEmployee/${group_uuid}/`;

    return this.http.get(api_url, { withCredentials: true });
  }

  get_employee_expenses_per_month(user_id: string, year: number): Observable<any>{
    const api_url = `${this.api_provider}getExpensesEmployeePerMonth/`

    const body = {
      'user_id': user_id,
      'year': year
    }

    return this.http.post(api_url, body, { withCredentials:true })
  }

  get_employee_expenses_per_company(user_id: string, year: number): Observable<any>{
    const api_url = `${this.api_provider}getExpensesEmployeePerCompany/`

    const body = {
      'user_id': user_id,
      'year': year
    }

    return this.http.post(api_url, body, { withCredentials:true })
  }

  verify_session(): Observable<boolean> {
    // dj-rest-auth usa este endpoint por defecto para devolver los datos del usuario logueado
    const api_url = `${this.api_provider}authentication/user/`; 

    return this.http.get(api_url, { withCredentials: true }).pipe(
      map(() => true), // Si Django responde 200 OK, devolvemos true (está logueado)
      catchError(() => of(false)) // Si Django responde error (ej. 401), devolvemos false
    );
  }

  update_ticket_info(ticket: Ticket, ticket_uuid: string): Observable<any>{
    const api_url = `${this.api_provider}updateTicket/${ticket_uuid}/`;

    return this.http.patch(api_url, ticket, { withCredentials: true });
  }

  update_profile_picture(formData: FormData): Observable<any>{
    const api_url = `${this.api_provider}profile/updateImage/`;

    return this.http.patch(api_url, formData, { withCredentials: true }).pipe(
      tap((res: any) => {
        const current = this.currentUserSubject.value;
        if (current && res.nueva_url) {
          const updated = { 
            ...current, 
            profile: { ...current.profile, image: res.nueva_url } 
          };
          this.saveUserToStorage(updated);
        }
      })
    );
  }

  update_profile_info(username: string, first_name: string, last_name: string): Observable<any> {
    const api_url = `${this.api_provider}profile/updateInfo/`;

    const body = {
      'last_name': last_name,
      'first_name': first_name,
      'username': username,
    };

    return this.http.patch(api_url, body, { withCredentials: true }).pipe(
      tap(() => {
        const current = this.currentUserSubject.value;
        if (current) {
          const updated = { ...current, username, first_name, last_name };
          this.saveUserToStorage(updated);
        }
      })
    );
  }

  supervisor_request(): Observable<any>{
    const api_url = `${this.api_provider}roleRequest/`;

    return this.http.post(api_url, {}, { withCredentials: true });
  }

  get_supervisor_request(): Observable<any>{
    const api_url = `${this.api_provider}getRoleRequests/`;

    return this.http.get(api_url, { withCredentials: true });
  }

  count_supervisor_request(): Observable<any>{
    const api_url = `${this.api_provider}countRoleRequests/`;

    return this.http.get(api_url, { withCredentials: true });
  }

  actualizarConteoBuzon() {
    this.count_supervisor_request().subscribe({
      next: (res: any) => {
        // Emitimos el nuevo número por el canal de radio
        this.notificacionesBuzon.next(res.count); 
      },
      error: (err) => {
        console.error("Error al actualizar conteo", err);
      }
    });
  }

  getMyRoleRequests(): Observable<any[]>{
    const api_url = `${this.api_provider}getMyRoleRequests/`;
    return this.http.get<any[]>(api_url, { withCredentials: true });
  }

  accept_request(id: number): Observable<any> {
    const api_url = `${this.api_provider}acceptRoleRequest/`;

    const body = { id: id };
    return this.http.patch(api_url, body, { withCredentials:true });
  }

  reject_request(id: number): Observable<any> {
    const api_url = `${this.api_provider}rejectRoleRequest/`;

    const body = { id: id };
    return this.http.patch(api_url, body, { withCredentials:true });
  }

  actualizarRespuestasUsuario() {
    this.getMyRoleRequests().subscribe({
      next: (res: any[]) => {
        // Emitimos la lista completa
        this.respuestasUsuario.next(res);
      },
      error: (err) => {
        console.error("Error al obtener mis peticiones", err);
      }
    });
  }

  create_group(name: string): Observable<any>{
    const api_url = `${this.api_provider}createGroup/`;

    const body = {
      'name': name,
    };

    return this.http.post(api_url, body, { withCredentials:true });
  }

  delete_group(uuid: string): Observable<any>{
    const api_url = `${this.api_provider}deleteGroup/`;

    const body = {
      'uuid': uuid,
    };

    return this.http.post(api_url, body, { withCredentials:true });
  }

  invite_member(group_uuid: string, email:string): Observable<any>{
    const api_url = `${this.api_provider}inviteMember/`;

    const body = {
      'group_uuid': group_uuid,
      'email': email,
    };

    return this.http.post(api_url, body, { withCredentials:true });
  }

  get_supervisor_dashboard(): Observable<any>{
    const api_url = `${this.api_provider}getSupervisorDashboard/`;

    return this.http.get(api_url, { withCredentials:true });
  }

  get_group_details(group_uuid: string): Observable<any>{
    const api_url = `${this.api_provider}getGroupDetails/${group_uuid}/`;

    return this.http.get(api_url, { withCredentials:true });
  }

  accept_group_invitation(id:number): Observable<any>{
    const api_url = `${this.api_provider}accepGroupInvitation/`;

    const body = {
      'id': id
    }

    return this.http.patch(api_url, body, { withCredentials:true });
  }

  reject_group_invitation(id:number): Observable<any>{
    const api_url = `${this.api_provider}rejectGroupInvitation/`;

    const body = {
      'id': id
    }

    return this.http.patch(api_url, body, { withCredentials:true });
  }

  count_group_invitation(): Observable<any>{
    const api_url = `${this.api_provider}countInvitations/`;

    return this.http.get(api_url, { withCredentials:true });
  }

  get_user_invitations(): Observable<any>{
    const api_url = `${this.api_provider}getUserInvitation/`;

    return this.http.get(api_url, { withCredentials:true });
  }

  get_user_groups(): Observable<any>{ //Devuelve todos los grupos, tanto los que supervisa como los que está unido
    const api_url = `${this.api_provider}getUserGroups/`;

    return this.http.get(api_url, { withCredentials:true });
  }

  google_login(idToken: string): Observable<any>{
    const api_url = `${this.api_provider}google/login/`;

    const body = {
      access_token: idToken, 
      id_token: idToken      
    };

    return this.http.post<any>(api_url, body, { withCredentials: true })
      .pipe(
        tap((response) => {
          if (response && response.user) {
            this.saveUserToStorage(response.user);
          }
        })
      );
  }

  // saber el valor actual del usuario sin suscribirse
  public get currentUserValue(): UserData | null {
    return this.currentUserSubject.value;
  }

  private saveUserToStorage(user: UserData) {
    localStorage.setItem('user_data', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private getUserFromStorage(): UserData | null {
    const data = localStorage.getItem('user_data');
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    }
    return null;
  }

  private removeUserFromStorage() {
    localStorage.removeItem('user_data');
    this.currentUserSubject.next(null);
  }
}