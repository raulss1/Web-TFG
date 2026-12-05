import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import Swal from 'sweetalert2';

import { TicketExtractPage } from './ticket-extract';
import { HttpService } from '../../Services/Http/http-service';
import { Ticket } from '../../Models/interfaces';

const extractedTicket = (overrides: Partial<Ticket> = {}): Ticket => ({
  uuid: '7f1c2a8e-0000-4000-8000-000000000001',
  id: 42,
  image: 'https://res.cloudinary.com/demo/ticket.jpg',
  company_name: 'Mercadona S.A.',
  total: 14.95,
  date: '2025-02-14',
  igic: 0.98,
  base_amount: 13.97,
  cif: 'A46103834',
  invoice_number: 'F-2025-001',
  ...overrides,
});

describe('TicketExtractPage (formulario de validación de tickets)', () => {
  let fixture: ComponentFixture<TicketExtractPage>;
  let component: TicketExtractPage;
  let el: HTMLElement;
  let http: {
    getTicketInfo: ReturnType<typeof vi.fn>;
    update_ticket_info: ReturnType<typeof vi.fn>;
  };
  let swalFire: ReturnType<typeof vi.spyOn>;

  const file = new File(['fake-image'], 'ticket.jpg', { type: 'image/jpeg' });

  /** Campos del formulario, en el orden en que aparecen en la plantilla. */
  const inputs = () => {
    const [company, total, date, cif, invoice, igic, base] = Array.from(
      el.querySelectorAll<HTMLInputElement>('.ticket-data input'),
    );
    return { company, total, date, cif, invoice, igic, base };
  };

  const button = (text: string) =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes(text),
    )!;

  async function render(): Promise<void> {
    // App zoneless: hay que marcar la vista como sucia tras cambiar el estado desde el test
    fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** Simula que el usuario ya ha subido un ticket y la IA ha respondido. */
  async function showExtractedTicket(ticket: Ticket): Promise<void> {
    http.getTicketInfo.mockReturnValue(of(ticket));
    component.selectedFile = file;
    component.uploadTicket();
    await render();
  }

  beforeEach(async () => {
    http = {
      getTicketInfo: vi.fn(),
      update_ticket_info: vi.fn(),
    };
    swalFire = vi.spyOn(Swal, 'fire').mockResolvedValue({} as any);

    await TestBed.configureTestingModule({
      imports: [TicketExtractPage],
      providers: [{ provide: HttpService, useValue: http }],
    })
      // Header y menú tienen sus propias dependencias; aquí solo probamos el formulario
      .overrideComponent(TicketExtractPage, {
        set: { imports: [CommonModule, FormsModule], schemas: [CUSTOM_ELEMENTS_SCHEMA] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TicketExtractPage);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    await render();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('subida', () => {
    it('deshabilita "Procesar con IA" hasta que se selecciona una imagen', async () => {
      expect(button('Procesar con IA').disabled).toBe(true);

      component.selectedFile = file;
      await render();

      expect(button('Procesar con IA').disabled).toBe(false);
    });

    it('no llama a la API si no hay archivo', () => {
      component.uploadTicket();
      expect(http.getTicketInfo).not.toHaveBeenCalled();
    });

    it('muestra el estado de carga mientras la IA procesa el ticket', async () => {
      const response$ = new Subject<Ticket>();
      http.getTicketInfo.mockReturnValue(response$);
      component.selectedFile = file;

      component.uploadTicket();
      await render();

      expect(http.getTicketInfo).toHaveBeenCalledWith(file);
      expect(el.querySelector('.loading-state')).not.toBeNull();
      expect(el.querySelector('.upload-card')).toBeNull();

      response$.next(extractedTicket());
      response$.complete();
      await render();

      expect(el.querySelector('.loading-state')).toBeNull();
      expect(el.querySelector('.results-card')).not.toBeNull();
    });

    it('avisa al usuario y vuelve al formulario de subida si la extracción falla', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      http.getTicketInfo.mockReturnValue(throwError(() => new Error('IA caída')));
      component.selectedFile = file;

      component.uploadTicket();
      await render();

      expect(component.isLoading).toBe(false);
      expect(component.ticketResult).toBeNull();
      expect(swalFire).toHaveBeenCalledWith(expect.objectContaining({ icon: 'error' }));
      expect(el.querySelector('.upload-card')).not.toBeNull();
    });
  });

  describe('validación de los datos extraídos', () => {
    it('rellena el formulario con los datos devueltos por la IA', async () => {
      await showExtractedTicket(extractedTicket());
      const f = inputs();

      expect(f.company.value).toBe('Mercadona S.A.');
      expect(f.total.value).toBe('14.95');
      expect(f.date.value).toBe('2025-02-14');
      expect(f.cif.value).toBe('A46103834');
      expect(f.invoice.value).toBe('F-2025-001');
      expect(f.igic.value).toBe('0.98');
      expect(f.base.value).toBe('13.97');
      expect(el.querySelectorAll('.ticket-data input.missing-data').length).toBe(0);
    });

    it('marca como pendientes de revisar los campos que la IA no detectó', async () => {
      await showExtractedTicket(
        extractedTicket({ company_name: null, cif: null, date: null, total: null }),
      );
      const f = inputs();

      expect(f.company.classList).toContain('missing-data');
      expect(f.cif.classList).toContain('missing-data');
      expect(f.date.classList).toContain('missing-data');
      expect(f.total.classList).toContain('missing-data');
      expect(f.invoice.classList).not.toContain('missing-data');
      expect(f.company.placeholder).toBe('No detectado');
    });

    it('quita el aviso cuando el usuario completa un campo vacío', async () => {
      await showExtractedTicket(extractedTicket({ company_name: null }));
      const { company } = inputs();
      expect(company.classList).toContain('missing-data');

      company.value = 'Spar Gran Canaria';
      company.dispatchEvent(new Event('input'));
      await render();

      expect(component.ticketResult!.company_name).toBe('Spar Gran Canaria');
      expect(inputs().company.classList).not.toContain('missing-data');
    });
  });

  describe('guardar cambios', () => {
    it('envía los datos corregidos sin la imagen ni el uuid', async () => {
      http.update_ticket_info.mockReturnValue(of({}));
      const ticket = extractedTicket({ cif: null });
      await showExtractedTicket(ticket);

      const { cif, total } = inputs();
      cif.value = 'B35000000';
      cif.dispatchEvent(new Event('input'));
      total.value = '15.20';
      total.dispatchEvent(new Event('input'));
      await render();

      button('Guardar Cambios').click();

      expect(http.update_ticket_info).toHaveBeenCalledTimes(1);
      const [payload, uuid] = http.update_ticket_info.mock.calls[0];
      expect(uuid).toBe(ticket.uuid);
      expect(payload).not.toHaveProperty('image');
      expect(payload).not.toHaveProperty('uuid');
      expect(payload).toMatchObject({ cif: 'B35000000', total: '15.20', company_name: 'Mercadona S.A.' });
      expect(swalFire).toHaveBeenCalledWith(expect.objectContaining({ icon: 'success' }));
    });

    it('informa del error si el backend rechaza los cambios', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      http.update_ticket_info.mockReturnValue(
        throwError(() => ({ status: 400, error: { date: ['Formato de fecha no válido'] } })),
      );
      await showExtractedTicket(extractedTicket());

      button('Guardar Cambios').click();

      expect(swalFire).toHaveBeenCalledWith(expect.objectContaining({ icon: 'error' }));
    });

    it('no hace nada si no hay ticket cargado', () => {
      component.guardarCambios();
      expect(http.update_ticket_info).not.toHaveBeenCalled();
    });
  });

  it('"Subir otro" limpia el formulario y vuelve a la pantalla de subida', async () => {
    await showExtractedTicket(extractedTicket());

    button('Subir otro').click();
    await render();

    expect(component.ticketResult).toBeNull();
    expect(component.selectedFile).toBeNull();
    expect(component.imagePreview).toBeNull();
    expect(el.querySelector('.results-card')).toBeNull();
    expect(el.querySelector('.upload-card')).not.toBeNull();
  });
});
