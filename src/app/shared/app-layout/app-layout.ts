import { Component, EventEmitter, Input, Output, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RolUsuario } from '../../models';
import { ModalConfirmacion } from '../modal-confirmacion/modal-confirmacion';

interface MenuItem {
  label: string;
  icon: string;
  ruta: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, ModalConfirmacion],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css'
})
export class AppLayout {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  @Input() rol: RolUsuario = 'alumno';
  @Input() placeholderBusqueda = 'Buscar materias, tutores...';
  @Input() busqueda = '';
  @Output() busquedaChange = new EventEmitter<string>();
  @Output() buscar = new EventEmitter<string>();

  sidebarAbierto = false;
  menuPerfilAbierto = false;
  mostrarModalLogout = false;
  cerrandoSesion = false;

  get menuItems(): MenuItem[] {
    if (this.rol === 'tutor') {
      return [
        { label: 'Inicio', icon: 'bi-house-door-fill', ruta: '/tutor/dashboard' },
        { label: 'Solicitudes', icon: 'bi-calendar-check', ruta: '/tutor/solicitudes' },
        { label: 'Mi perfil', icon: 'bi-person-circle', ruta: '/tutor/editar-perfil' }
      ];
    }

    return [
      { label: 'Inicio', icon: 'bi-house-door-fill', ruta: '/alumno/dashboard' },
      { label: 'Buscar tutores', icon: 'bi-search', ruta: '/alumno/buscar-tutores' },
      { label: 'Mis tutorías', icon: 'bi-calendar-check', ruta: '/alumno/mis-tutorias' },
      { label: 'Mi perfil', icon: 'bi-person-circle', ruta: '/alumno/perfil' }
    ];
  }

  get rutaPerfil(): string {
    return this.rol === 'tutor' ? '/tutor/editar-perfil' : '/alumno/perfil';
  }

  get rutaHistorial(): string {
    return this.rol === 'tutor' ? '/tutor/solicitudes' : '/alumno/mis-tutorias';
  }

  toggleSidebar(): void {
    this.sidebarAbierto = !this.sidebarAbierto;
  }

  cerrarSidebar(): void {
    this.sidebarAbierto = false;
  }

  toggleMenuPerfil(): void {
    this.menuPerfilAbierto = !this.menuPerfilAbierto;
  }

  onBusquedaInput(valor: string): void {
    this.busqueda = valor;
    this.busquedaChange.emit(valor);
  }

  onBuscarSubmit(): void {
    this.buscar.emit(this.busqueda.trim());
  }

  abrirModalLogout(): void {
    this.menuPerfilAbierto = false;
    this.mostrarModalLogout = true;
  }

  cancelarLogout(): void {
    if (!this.cerrandoSesion) {
      this.mostrarModalLogout = false;
    }
  }

  async confirmarLogout(): Promise<void> {
    this.cerrandoSesion = true;
    this.cdr.detectChanges();
    try {
      await this.authService.cerrarSesion();
      this.router.navigate(['/login']);
    } finally {
      this.cerrandoSesion = false;
      this.mostrarModalLogout = false;
      this.cdr.detectChanges();
    }
  }
}