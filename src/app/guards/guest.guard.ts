import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../services/supabase';

export const guestGuard: CanActivateFn = async () => {
  const supabaseService = inject(SupabaseService);
  const router = inject(Router);

  const { data: { session } } = await supabaseService.supabase.auth.getSession();

  if (session?.user) {
    const { data: perfil } = await supabaseService.supabase
      .from('perfiles')
      .select('tipo')
      .eq('id', session.user.id)
      .single();

    if (perfil?.tipo === 'alumno') {
      return router.createUrlTree(['/alumno/dashboard']);
    } else if (perfil?.tipo === 'tutor') {
      return router.createUrlTree(['/tutor/dashboard']);
    }
  }

  return true;
};