import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EstudianteService } from '../../services/estudiante.service';
import { Estudiante } from '../../models/estudiante.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-estudiante-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './estudiante-form.component.html',
  styleUrl: './estudiante-form.component.css'
})
export class EstudianteFormComponent implements OnInit, OnChanges {
  @Input() estudiante: Estudiante | null = null;
  @Output() onSave = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();

  formulario!: FormGroup;
  isEditing: boolean = false;
  submitting: boolean = false;

  carreras: string[] = [
    'Ing. en Sistemas',
    'Ing. Industrial',
    'Lic. en Informática',
    'Ing. Civil',
    'Lic. en Administración',
    'Ing. Mecánica',
    'Lic. en Derecho',
    'Medicina'
  ];

  constructor(
    private fb: FormBuilder,
    private estudianteService: EstudianteService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['estudiante'] && this.formulario) {
      this.llenarFormulario();
    }
  }

  private initForm(): void {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      carnet: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      carrera: ['', [Validators.required]],
      semestre: [1, [Validators.required, Validators.min(1), Validators.max(12)]],
      estado: ['Activo', [Validators.required]]
    });
    this.llenarFormulario();
  }

  private llenarFormulario(): void {
    if (this.estudiante) {
      this.isEditing = true;
      this.formulario.patchValue({
        nombre: this.estudiante.nombre,
        carnet: this.estudiante.carnet,
        email: this.estudiante.email,
        carrera: this.estudiante.carrera,
        semestre: this.estudiante.semestre,
        estado: this.estudiante.estado
      });
    } else {
      this.isEditing = false;
      this.formulario.reset({ semestre: 1, estado: 'Activo' });
    }
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const datos = this.formulario.value;

    if (this.isEditing && this.estudiante?.id) {
      this.estudianteService.actualizarEstudiante(this.estudiante.id, datos).subscribe({
        next: () => {
          this.submitting = false;
          Swal.fire({
            title: '¡Actualizado!',
            text: 'El estudiante ha sido actualizado correctamente.',
            icon: 'success',
            confirmButtonColor: '#1B3A5C',
            timer: 2000,
            timerProgressBar: true
          });
          this.onSave.emit();
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire('Error', 'No se pudo actualizar el estudiante. ' + (err.error?.error || ''), 'error');
        }
      });
    } else {
      this.estudianteService.crearEstudiante(datos).subscribe({
        next: () => {
          this.submitting = false;
          Swal.fire({
            title: '¡Creado!',
            text: 'El estudiante ha sido creado correctamente.',
            icon: 'success',
            confirmButtonColor: '#1B3A5C',
            timer: 2000,
            timerProgressBar: true
          });
          this.onSave.emit();
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire('Error', 'No se pudo crear el estudiante. ' + (err.error?.error || ''), 'error');
        }
      });
    }
  }

  cancelar(): void {
    this.onCancel.emit();
  }

  get f() {
    return this.formulario.controls;
  }
}
