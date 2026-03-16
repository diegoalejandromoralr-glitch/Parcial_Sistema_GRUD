import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { EstudianteService } from '../../services/estudiante.service';
import { Estudiante } from '../../models/estudiante.model';
import { EstudianteFormComponent } from '../estudiante-form/estudiante-form.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-estudiante-list',
  standalone: true,
  imports: [CommonModule, FormsModule, EstudianteFormComponent],
  templateUrl: './estudiante-list.component.html',
  styleUrl: './estudiante-list.component.css'
})
export class EstudianteListComponent implements OnInit, OnDestroy {
  estudiantes: Estudiante[] = [];
  searchTerm: string = '';
  currentPage: number = 1;
  limit: number = 5;
  totalRegistros: number = 0;
  totalPages: number = 0;
  loading: boolean = true;

  showForm: boolean = false;
  estudianteEditar: Estudiante | null = null;

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private estudianteService: EstudianteService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.searchTerm = term;
      this.currentPage = 1;
      this.cargarEstudiantes();
    });

    this.cargarEstudiantes(); // Llamada inicial explícita
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarEstudiantes(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.estudianteService.getEstudiantes(this.currentPage, this.limit, this.searchTerm)
      .subscribe({
        next: (response) => {
          this.estudiantes = response.data || [];
          this.totalRegistros = response.total || 0;
          this.totalPages = Math.ceil(this.totalRegistros / this.limit);
          this.loading = false;
          if (this.sortColumn) {
            this.sortLocal();
          }
          this.cdr.detectChanges(); // Forzar actualización de vista al obtener datos
        },
        error: (err) => {
          this.loading = false;
          this.cdr.detectChanges();
          console.error('Error al cargar estudiantes:', err);
          Swal.fire('Error', 'No se pudieron cargar los estudiantes. Verifica que el backend esté corriendo.', 'error');
        }
      });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
  }

  cambiarPagina(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.cargarEstudiantes();
    }
  }

  cambiarLimit(event: Event): void {
    this.limit = +(event.target as HTMLSelectElement).value;
    this.currentPage = 1;
    this.cargarEstudiantes();
  }

  abrirFormulario(estudiante?: Estudiante): void {
    this.estudianteEditar = estudiante || null;
    this.showForm = true;
  }

  cerrarFormulario(): void {
    this.showForm = false;
    this.estudianteEditar = null;
  }

  onFormSubmit(): void {
    this.cerrarFormulario();
    this.cargarEstudiantes();
  }

  eliminarEstudiante(estudiante: Estudiante): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Deseas eliminar al estudiante ${estudiante.nombre}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1B3A5C',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed && estudiante.id) {
        this.estudianteService.eliminarEstudiante(estudiante.id).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Eliminado!',
              text: 'El estudiante ha sido eliminado correctamente.',
              icon: 'success',
              confirmButtonColor: '#1B3A5C',
              timer: 2000,
              timerProgressBar: true
            });
            this.cargarEstudiantes();
          },
          error: () => {
            Swal.fire('Error', 'No se pudo eliminar el estudiante.', 'error');
          }
        });
      }
    });
  }

  ordenarPor(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortLocal();
  }

  private sortLocal(): void {
    this.estudiantes.sort((a: any, b: any) => {
      let valA = a[this.sortColumn];
      let valB = b[this.sortColumn];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getSortIcon(column: string): string {
    if (this.sortColumn !== column) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  getEstadoClass(estado: string): string {
    return estado?.toLowerCase() === 'activo' ? 'badge-activo' : 'badge-inactivo';
  }
}
