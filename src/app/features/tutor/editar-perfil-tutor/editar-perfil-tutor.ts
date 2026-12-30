import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { PerfilService } from '../../../services/perfil.service';
import { TutoresService } from '../../../services/tutores.service';
import { ModalidadTutoria, Perfil } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';

@Component({
  selector: 'app-editar-perfil-tutor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AppLayout],
  templateUrl: './editar-perfil-tutor.html',
  styleUrl: './editar-perfil-tutor.css'
})
export class EditarPerfilTutor implements OnInit {
  private authService = inject(AuthService);
  private perfilService = inject(PerfilService);
  private tutoresService = inject(TutoresService);
  private cdr = inject(ChangeDetectorRef);

  usuario: Perfil | null = null;
  materiaId: string | null = null;
  editando = false;

  nombre = '';
  apellidos = '';
  correo = '';
  telefono = '';
  universidad = '';
  carrera = '';
  semestre: number | string = '';

  materia = '';
  modalidad: ModalidadTutoria = 'Presencial';
  precio: number | string = '';
  descripcion = '';
  experiencia = '';

  private original = {
    nombre: '',
    apellidos: '',
    telefono: '',
    materia: '',
    modalidad: 'Presencial' as ModalidadTutoria,
    precio: '',
    descripcion: '',
    experiencia: ''
  };

  cargando = true;
  guardando = false;
  errorMsg = '';
  exitoMsg = '';

  get formularioValido(): boolean {
    const precioNum = Number(this.precio);
    return (
      !!this.nombre.trim() &&
      !!this.apellidos.trim() &&
      !!this.materia.trim() &&
      !!this.modalidad &&
      this.precio !== '' &&
      !Number.isNaN(precioNum) &&
      precioNum >= 0
    );
  }

  get hayCambios(): boolean {
    return (
      this.nombre.trim() !== this.original.nombre ||
      this.apellidos.trim() !== this.original.apellidos ||
      this.telefono.trim() !== this.original.telefono ||
      this.materia.trim() !== this.original.materia ||
      this.modalidad !== this.original.modalidad ||
      String(this.precio).trim() !== this.original.precio ||
      this.descripcion.trim() !== this.original.descripcion ||
      this.experiencia.trim() !== this.original.experiencia
    );
  }

  async ngOnInit(): Promise<void> {
    await this.cargarPerfil();
  }

  async cargarPerfil(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      const userId = await this.authService.getUsuarioActualId();
      if (!userId) return;

      const perfil = await this.perfilService.obtenerPorId(userId);
      const detalle = await this.tutoresService.obtenerDetalleTutor(userId);
      const matPrincipal = detalle.materiasDetalle[0] ?? null;

      this.usuario = perfil;
      this.materiaId = matPrincipal?.id || null;

      this.nombre = perfil.nombre || '';
      this.apellidos = perfil.apellidos || '';
      this.correo = perfil.correo || '';
      this.telefono = perfil.telefono || '';
      this.universidad = perfil.universidad || '';
      this.carrera = perfil.carrera || '';
      this.semestre = perfil.semestre ?? '';

      this.materia = matPrincipal?.nombre || '';
      this.modalidad = detalle.modalidad;
      this.precio = detalle.precio || '';
      this.descripcion = detalle.descripcion || '';
      this.experiencia = detalle.experiencia || '';

      this.guardarCopiaOriginal();
    } catch (err: any) {
      console.error('Error al cargar perfil del tutor:', err);
      this.errorMsg = err?.message || 'Ocurrió un error al cargar tu perfil.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  private guardarCopiaOriginal(): void {
    this.original = {
      nombre: this.nombre.trim(),
      apellidos: this.apellidos.trim(),
      telefono: this.telefono.trim(),
      materia: this.materia.trim(),
      modalidad: this.modalidad,
      precio: String(this.precio).trim(),
      descripcion: this.descripcion.trim(),
      experiencia: this.experiencia.trim()
    };
  }

  activarEdicion(): void {
    this.errorMsg = '';
    this.exitoMsg = '';
    this.editando = true;
  }

  cancelarEdicion(): void {
    this.nombre = this.original.nombre;
    this.apellidos = this.original.apellidos;
    this.telefono = this.original.telefono;
    this.materia = this.original.materia;
    this.modalidad = this.original.modalidad;
    this.precio = this.original.precio;
    this.descripcion = this.original.descripcion;
    this.experiencia = this.original.experiencia;
    this.errorMsg = '';
    this.editando = false;
  }

  async guardarCambios(): Promise<void> {
    if (!this.usuario) return;
    this.errorMsg = '';
    this.exitoMsg = '';

    if (!this.formularioValido) {
      this.errorMsg = 'Revisa que todos los campos editables sean válidos.';
      return;
    }

    if (!this.hayCambios) {
      this.editando = false;
      return;
    }

    this.guardando = true;
    this.cdr.detectChanges();

    try {
      const userId = this.usuario.id;
      const precioNum = Number(this.precio);

      this.usuario = await this.perfilService.actualizarTutorBase(userId, {
        nombre: this.nombre,
        apellidos: this.apellidos,
        telefono: this.telefono
      });

      await this.tutoresService.guardarInfoTutor(userId, {
        modalidad: this.modalidad,
        precio_hora: precioNum,
        descripcion: this.descripcion.trim() || undefined,
        experiencia: this.experiencia.trim() || undefined
      });

      this.materiaId = await this.tutoresService.guardarMateriaPrincipal(
        userId,
        this.materiaId,
        {
          nombre: this.materia,
          modalidad: this.modalidad,
          precio_hora: precioNum
        }
      );

      this.guardarCopiaOriginal();
      this.editando = false;
      this.exitoMsg = 'Tu perfil de tutor fue actualizado correctamente.';
    } catch (err: any) {
      console.error('Error al actualizar perfil del tutor:', err);
      this.errorMsg = err?.message || 'No se pudieron guardar los cambios.';
    } finally {
      this.guardando = false;
      this.cdr.detectChanges();
    }
  }
}