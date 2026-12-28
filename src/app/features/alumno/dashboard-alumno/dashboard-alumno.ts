import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-alumno',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-alumno.html',
  styleUrl: './dashboard-alumno.css'
})
export class DashboardAlumno implements OnInit {
  private router = inject(Router);

  usuario: any = null;
  pendientes = 0;
  gasto = 0;

  ngOnInit(): void {
    const sesion = localStorage.getItem('sesionActiva');
    if (!sesion) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario = JSON.parse(sesion);

    const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');

    this.pendientes = solicitudes.filter(
      (s: any) => s.correoAlumno === this.usuario.correo && s.estado === 'Pendiente'
    ).length;

    let totalGasto = 0;
    solicitudes.forEach((s: any) => {
      if (
        s.correoAlumno === this.usuario.correo &&
        (s.estado === 'Aceptada' || s.estado === 'Finalizada')
      ) {
        totalGasto += Number(s.precio || 0);
      }
    });

    this.gasto = totalGasto;
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}