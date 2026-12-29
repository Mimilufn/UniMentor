import { Component, inject,ChangeDetectorRef  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // Campos base
  tipo = '';
  nombre = '';
  apellidos = '';
  correo = '';
  password = '';
  confirmarPassword = '';

  // Campos específicos
  universidad = '';
  carrera = '';
  semestre: number | string = '';
  materia = '';
  modalidad = '';
  precio: number | string = '';

  // Estados de UI / UX
  cargando = false;
  errorMsg = '';
  mostrarModalExito = false;
  mostrarPassword = false;
  mostrarConfirmarPassword = false;

  // Helpers de validación en tiempo real
  get correoValido(): boolean {
    if (!this.correo) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim());
  }

  get passwordValida(): boolean {
    if (!this.password) return true;
    return this.password.length >= 8;
  }

  get passwordsCoinciden(): boolean {
    if (!this.confirmarPassword) return true;
    return this.password === this.confirmarPassword;
  }

  get formularioListo(): boolean {
    const baseOk =
      !!this.tipo &&
      !!this.nombre.trim() &&
      !!this.apellidos.trim() &&
      !!this.correo.trim() &&
      this.correoValido &&
      this.password.length >= 8 &&
      this.password === this.confirmarPassword &&
      !!this.universidad.trim() &&
      !!this.carrera.trim();

    if (!baseOk) return false;

    if (this.tipo === 'alumno') {
      return !!this.semestre;
    }

    if (this.tipo === 'tutor') {
      return !!this.materia.trim() && !!this.modalidad && !!this.precio;
    }

    return false;
  }

  async onSubmit(): Promise<void> {
    this.errorMsg = '';

    if (!this.formularioListo) {
      this.errorMsg = 'Revisa que todos los campos obligatorios estén completos y sean válidos.';
      return;
    }

    const nombreLimpio = this.nombre.trim();
    const apellidosLimpio = this.apellidos.trim();
    const correoLimpio = this.correo.trim();

    this.cargando = true;
    this.cdr.detectChanges();

    try {
      // 1. Crear usuario en Supabase Auth (contraseña cifrada con bcrypt)
      const { data: authData, error: authError } = await this.supabaseService.supabase.auth.signUp({
        email: correoLimpio,
        password: this.password
      });

      if (authError) throw authError;

      const userId = authData.user?.id;
      if (!userId) {
        throw new Error('No se pudo obtener el ID del usuario.');
      }

      // 2. Guardar en public.perfiles
      const { error: perfilError } = await this.supabaseService.supabase
        .from('perfiles')
        .insert({
          id: userId,
          tipo: this.tipo,
          nombre: nombreLimpio,
          apellidos: apellidosLimpio,
          correo: correoLimpio,
          universidad: this.universidad.trim(),
          carrera: this.carrera.trim(),
          semestre: this.semestre ? Number(this.semestre) : null
        });

      if (perfilError) throw perfilError;

      // 3. Si es tutor, guardar en tutores_info y materias_tutor
      if (this.tipo === 'tutor') {
        const { error: tutorError } = await this.supabaseService.supabase
          .from('tutores_info')
          .insert({
            id: userId,
            modalidad: this.modalidad,
            precio_hora: Number(this.precio),
            aprobado: true
          });

        if (tutorError) throw tutorError;

        const { error: materiaError } = await this.supabaseService.supabase
          .from('materias_tutor')
          .insert({
            tutor_id: userId,
            nombre: this.materia.trim(),
            precio_hora: Number(this.precio),
            modalidad: this.modalidad,
            activa: true
          });

        if (materiaError) throw materiaError;
      }

      // Mostrar modal personalizado en lugar de alert()
      this.mostrarModalExito = true;
    } catch (err: any) {
      console.error('Error al registrar:', err);
      if (err.message?.includes('already registered')) {
        this.errorMsg = 'Ya existe una cuenta registrada con este correo electrónico.';
      } else {
        this.errorMsg = err.message || 'Ocurrió un error al crear la cuenta.';
      }
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  irALogin(): void {
    this.mostrarModalExito = false;
    this.router.navigate(['/login']);
  }
}