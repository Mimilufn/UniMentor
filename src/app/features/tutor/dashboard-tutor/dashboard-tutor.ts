import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-tutor',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-tutor.html',
  styleUrl: './dashboard-tutor.css'
})
export class DashboardTutor implements OnInit {
  private router = inject(Router);

  usuario: any = null;
  misSolicitudes: any[] = [];
  pendientes = 0;
  aceptadas = 0;
  ingresos = 0;

  ngOnInit(): void {
    const sesion = localStorage.getItem('sesionActiva');
    if (!sesion) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario = JSON.parse(sesion);
    this.cargarDatos();
  }

  cargarDatos(): void {
    const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    this.misSolicitudes = solicitudes.filter(
      (s: any) => s.correoTutor === this.usuario.correo
    );

    const listaPendientes = this.misSolicitudes.filter(s => s.estado === 'Pendiente');
    const listaAceptadas = this.misSolicitudes.filter(s => s.estado === 'Aceptada');

    this.pendientes = listaPendientes.length;
    this.aceptadas = listaAceptadas.length;

    let totalIngresos = 0;
    listaAceptadas.forEach(s => {
      totalIngresos += Number(s.precio || 0);
    });
    this.ingresos = totalIngresos;
  }

  cambiarEstado(id: number, nuevoEstado: string): void {
    let solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    solicitudes = solicitudes.map((s: any) => {
      if (s.id === id) {
        s.estado = nuevoEstado;
      }
      return s;
    });

    localStorage.setItem('solicitudes', JSON.stringify(solicitudes));
    this.cargarDatos();
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}