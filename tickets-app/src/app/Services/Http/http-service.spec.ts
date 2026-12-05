import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { HttpService } from './http-service';
import { UserData } from '../../Models/interfaces';

const API = 'http://localhost:8000/api/';

const mockUser: UserData = {
  id: 1,
  email: 'ana@example.com',
  is_superuser: 'false',
  username: 'ana',
  first_name: 'Ana',
  last_name: 'Pérez',
  profile: { role: 'USER', image: '' },
};

/**
 * Storage en memoria: evita depender del localStorage del entorno de test
 * (Node >= 25 expone su propio `localStorage` global, que oculta el de jsdom).
 */
class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length() { return this.data.size; }
  clear() { this.data.clear(); }
  getItem(key: string) { return this.data.get(key) ?? null; }
  key(i: number) { return Array.from(this.data.keys())[i] ?? null; }
  removeItem(key: string) { this.data.delete(key); }
  setItem(key: string, value: string) { this.data.set(key, String(value)); }
}

describe('HttpService (autenticación)', () => {
  let service: HttpService;
  let httpMock: HttpTestingController;

  function createService(): void {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(HttpService);
    httpMock = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => {
    vi.stubGlobal('localStorage', new MemoryStorage());
  });

  afterEach(() => {
    httpMock?.verify();
    vi.unstubAllGlobals();
  });

  describe('estado inicial', () => {
    it('no tiene usuario si localStorage está vacío', () => {
      createService();
      expect(service.currentUserValue).toBeNull();
    });

    it('restaura el usuario guardado en localStorage', () => {
      localStorage.setItem('user_data', JSON.stringify(mockUser));
      createService();
      expect(service.currentUserValue).toEqual(mockUser);
    });

    it('ignora datos corruptos en localStorage', () => {
      localStorage.setItem('user_data', '{no es json');
      createService();
      expect(service.currentUserValue).toBeNull();
    });
  });

  describe('login', () => {
    beforeEach(() => createService());

    it('envía las credenciales con cookies y guarda el usuario', async () => {
      const emitted: (UserData | null)[] = [];
      service.currentUser$.subscribe((u) => emitted.push(u));

      const result = firstValueFrom(service.login('ana', 'secreta123'));

      const req = httpMock.expectOne(`${API}authentication/login/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ username: 'ana', password: 'secreta123' });
      expect(req.request.withCredentials).toBe(true);
      req.flush({ user: mockUser });

      await expect(result).resolves.toEqual({ user: mockUser });
      expect(service.currentUserValue).toEqual(mockUser);
      expect(JSON.parse(localStorage.getItem('user_data')!)).toEqual(mockUser);
      expect(emitted).toEqual([null, mockUser]);
    });

    it('no guarda nada si el login falla', async () => {
      const result = firstValueFrom(service.login('ana', 'mala'));

      httpMock
        .expectOne(`${API}authentication/login/`)
        .flush({ non_field_errors: ['Credenciales inválidas'] }, { status: 400, statusText: 'Bad Request' });

      await expect(result).rejects.toMatchObject({ status: 400 });
      expect(service.currentUserValue).toBeNull();
      expect(localStorage.getItem('user_data')).toBeNull();
    });
  });

  describe('register', () => {
    beforeEach(() => createService());

    it('mapea nombre y apellidos a firstName/lastName', () => {
      service.register('ana', 'p1', 'p1', 'ana@example.com', 'Ana', 'Pérez').subscribe();

      const req = httpMock.expectOne(`${API}registration/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        username: 'ana',
        password1: 'p1',
        password2: 'p1',
        email: 'ana@example.com',
        firstName: 'Ana',
        lastName: 'Pérez',
      });
      req.flush({});

      // Con verificación de email obligatoria el backend no devuelve usuario
      expect(service.currentUserValue).toBeNull();
    });
  });

  describe('logout', () => {
    it('borra el usuario de memoria y de localStorage', () => {
      localStorage.setItem('user_data', JSON.stringify(mockUser));
      createService();

      service.logout().subscribe();

      const req = httpMock.expectOne(`${API}authentication/logout/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.withCredentials).toBe(true);
      req.flush({});

      expect(service.currentUserValue).toBeNull();
      expect(localStorage.getItem('user_data')).toBeNull();
    });
  });

  describe('verify_session', () => {
    beforeEach(() => createService());

    it('devuelve true si el backend reconoce la sesión', async () => {
      const result = firstValueFrom(service.verify_session());
      httpMock.expectOne(`${API}authentication/user/`).flush(mockUser);
      await expect(result).resolves.toBe(true);
    });

    it('devuelve false (sin lanzar error) si la sesión no es válida', async () => {
      const result = firstValueFrom(service.verify_session());
      httpMock
        .expectOne(`${API}authentication/user/`)
        .flush({}, { status: 401, statusText: 'Unauthorized' });
      await expect(result).resolves.toBe(false);
    });
  });

  describe('refreshToken', () => {
    it('pide un nuevo token usando la cookie de refresh', () => {
      createService();
      service.refreshToken().subscribe();

      const req = httpMock.expectOne(`${API}authentication/token/refresh/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.withCredentials).toBe(true);
      req.flush({});
    });
  });

  describe('google_login', () => {
    it('envía el token de Google y guarda el usuario devuelto', () => {
      createService();
      service.google_login('google-id-token').subscribe();

      const req = httpMock.expectOne(`${API}google/login/`);
      expect(req.request.body).toEqual({
        access_token: 'google-id-token',
        id_token: 'google-id-token',
      });
      req.flush({ user: mockUser });

      expect(service.currentUserValue).toEqual(mockUser);
    });
  });
});
