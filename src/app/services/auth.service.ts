import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';
import { Perfil } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private supabaseService = inject(SupabaseService);

  get client() {
    return this.supabaseService.supabase;
  }

  async getSession() {
    const { data, error } = await this.client.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async getUsuarioActualId(): Promise<string | null> {
    const session = await this.getSession();
    return session?.user?.id ?? null;
  }

  async getPerfilActual(): Promise<Perfil | null> {
    const userId = await this.getUsuarioActualId();
    if (!userId) return null;

    const { data, error } = await this.client
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) return null;
    return data as Perfil;
  }

  async iniciarSesion(email: string, password: string) {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) throw error;
    return data;
  }

  async registrarAuth(email: string, password: string) {
    const { data, error } = await this.client.auth.signUp({
      email: email.trim(),
      password
    });
    if (error) throw error;
    return data;
  }

  async recuperarPassword(email: string): Promise<void> {
    const { error } = await this.client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`
    });
    if (error) throw error;
  }

  async cambiarPassword(nuevaPassword: string): Promise<void> {
    const { error } = await this.client.auth.updateUser({
      password: nuevaPassword
    });
    if (error) throw error;
  }

  async cerrarSesion(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
  }
}