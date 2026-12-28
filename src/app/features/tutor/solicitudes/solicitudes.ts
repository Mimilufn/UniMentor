import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './solicitudes.html',
  styleUrl: './solicitudes.css'
})
export class Solicitudes implements OnInit {
  private router = inject(Router);

  usuario: any = null;
  solicitudes: any[] = [];
  solicitudesFiltradas: any[] = [];
  textoBusqueda = '';

  ngOnInit(): void {
    const sesion = localStorage.getItem('sesionActiva');
    if (!sesion) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario = JSON.parse(sesion);
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    const todas = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    this.solicitudes = todas.filter(
      (s: any) => s.correoTutor === this.usuario.correo
    );
    this.filtrar();
  }

  filtrar(): void {
    const termino = this.textoBusqueda.trim().toLowerCase();
    if (!termino) {
      this.solicitudesFiltradas = [...this.solicitudes];
      return;
    }

    this.solicitudesFiltradas = this.solicitudes.filter(s =>
      (s.alumno || '').toLowerCase().includes(termino) ||
      (s.materia || '').toLowerCase().includes(termino) ||
      (s.modalidad || '').toLowerCase().includes(termino) ||
      (s.estado || '').toLowerCase().includes(termino)
    );
  }

  cambiarEstado(id: number, nuevoEstado: string): void {
    const todas = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    const actualizadas = todas.map((s: any) => {
      if (s.id === id) {
        return { ...s, estado: nuevoEstado };
      }
      return s;
    });

    localStorage.setItem('solicitudes', JSON.stringify(actualizadas));
    this.cargarSolicitudes();
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}