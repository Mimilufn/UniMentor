import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../services/supabase';

export const authGuard: CanActivateFn = async (route, state) => {
  const supabaseService = inject(SupabaseService);
  const router = inject(Router);

  // 1. Verificar si existe un token JWT activo en Supabase
  const { data: { session } } = await supabaseService.supabase.auth.getSession();

  if (!session) {
    return router.createUrlTree(['/login']);
  }

  // 2. Validar el rol si la ruta lo exige (alumno o tutor)
  const rolRequerido = route.data?.['rol'] as 'alumno' | 'tutor' | undefined;

  if (rolRequerido) {
    const { data: perfil, error } = await supabaseService.supabase
      .from('perfiles')
      .select('tipo')
      .eq('id', session.user.id)
      .single();

    if (error || !perfil) {
      return router.createUrlTree(['/login']);
    }

    if (perfil.tipo !== rolRequerido) {
      const destino = perfil.tipo === 'alumno' ? '/alumno/dashboard' : '/tutor/dashboard';
      return router.createUrlTree([destino]);
    }
  }

  return true;
};