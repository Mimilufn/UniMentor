import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { PerfilService } from '../../../services/perfil.service';
import { Perfil } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';

@Component({
  selector: 'app-perfil-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AppLayout],
  templateUrl: './perfil-alumno.html',
  styleUrl: './perfil-alumno.css'
})
export class PerfilAlumno implements OnInit {
  private authService = inject(AuthService);
  private perfilService = inject(PerfilService);
  private cdr = inject(ChangeDetectorRef);

  usuario: Perfil | null = null;
  editando = false;

  nombre = '';
  apellidos = '';
  correo = '';
  telefono = '';
  universidad = '';
  carrera = '';
  semestre: number | string = '';

  private original = {
    nombre: '',
    apellidos: '',
    telefono: '',
    universidad: '',
    carrera: '',
    semestre: ''
  };

  cargando = true;
  guardando = false;
  errorMsg = '';
  exitoMsg = '';

  get formularioValido(): boolean {
    return !!this.nombre.trim() && !!this.apellidos.trim();
  }

  get hayCambios(): boolean {
    return (
      this.nombre.trim() !== this.original.nombre ||
      this.apellidos.trim() !== this.original.apellidos ||
      this.telefono.trim() !== this.original.telefono ||
      this.universidad.trim() !== this.original.universidad ||
      this.carrera.trim() !== this.original.carrera ||
      String(this.semestre).trim() !== this.original.semestre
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
      this.usuario = perfil;

      this.nombre = perfil.nombre || '';
      this.apellidos = perfil.apellidos || '';
      this.correo = perfil.correo || '';
      this.telefono = perfil.telefono || '';
      this.universidad = perfil.universidad || '';
      this.carrera = perfil.carrera || '';
      this.semestre = perfil.semestre ?? '';

      this.guardarCopiaOriginal();
    } catch (err: any) {
      console.error('Error al cargar perfil del alumno:', err);
      this.errorMsg = err?.message || 'No se pudo cargar tu perfil.';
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
      universidad: this.universidad.trim(),
      carrera: this.carrera.trim(),
      semestre: String(this.semestre).trim()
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
    this.universidad = this.original.universidad;
    this.carrera = this.original.carrera;
    this.semestre = this.original.semestre;
    this.errorMsg = '';
    this.editando = false;
  }

  async guardarCambios(): Promise<void> {
    if (!this.usuario) return;
    this.errorMsg = '';
    this.exitoMsg = '';

    if (!this.formularioValido) {
      this.errorMsg = 'El nombre y los apellidos son obligatorios.';
      return;
    }

    if (!this.hayCambios) {
      this.editando = false;
      return;
    }

    this.guardando = true;
    this.cdr.detectChanges();

    try {
      this.usuario = await this.perfilService.actualizarAlumno(this.usuario.id, {
        nombre: this.nombre,
        apellidos: this.apellidos,
        telefono: this.telefono,
        universidad: this.universidad,
        carrera: this.carrera,
        semestre: this.semestre !== '' ? Number(this.semestre) : null
      });

      this.guardarCopiaOriginal();
      this.editando = false;
      this.exitoMsg = 'Tu perfil fue actualizado correctamente.';
    } catch (err: any) {
      console.error('Error al actualizar perfil alumno:', err);
      this.errorMsg = err?.message || 'No se pudieron guardar los cambios.';
    } finally {
      this.guardando = false;
      this.cdr.detectChanges();
    }
  }
}