import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);

  correo = '';
  password = '';
  rememberMe = false;

  // Estados de UI / UX
  cargando = false;
  errorMsg = '';
  mostrarPassword = false;

  get correoValido(): boolean {
    if (!this.correo) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim());
  }

  get formularioListo(): boolean {
    return !!this.correo.trim() && this.correoValido && !!this.password;
  }

  async onSubmit(): Promise<void> {
    this.errorMsg = '';

    const correoLimpio = this.correo.trim();

    if (!this.formularioListo) {
      this.errorMsg = 'Completa tu correo y contraseña correctamente.';
      return;
    }

    this.cargando = true;

    try {
      // 1. Iniciar sesión en Supabase Auth
      const { data: authData, error: authError } =
        await this.supabaseService.supabase.auth.signInWithPassword({
          email: correoLimpio,
          password: this.password
        });

      if (authError) throw authError;

      const userId = authData.user?.id;
      if (!userId) {
        throw new Error('No se pudo obtener la información del usuario.');
      }

      // 2. Consultar su rol (tipo) en public.perfiles
      const { data: perfil, error: perfilError } =
        await this.supabaseService.supabase
          .from('perfiles')
          .select('tipo, nombre, apellidos')
          .eq('id', userId)
          .single();

      if (perfilError || !perfil) {
        throw new Error('No se encontró el perfil asociado a esta cuenta.');
      }

      // 3. Redirigir según el rol
      if (perfil.tipo === 'alumno') {
        this.router.navigate(['/alumno/dashboard']);
      } else {
        this.router.navigate(['/tutor/dashboard']);
      }
    } catch (err: any) {
      console.error('Error al iniciar sesión:', err);
      const msg: string = err.message || '';

      if (msg.includes('Invalid login credentials')) {
        this.errorMsg = 'Correo electrónico o contraseña incorrectos.';
      } else if (msg.includes('Email not confirmed')) {
        this.errorMsg = 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
      } else {
        this.errorMsg = msg || 'Ocurrió un error al iniciar sesión. Intenta de nuevo.';
      }
    } finally {
      this.cargando = false;
    }
  }
}