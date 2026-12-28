import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-mis-tutorias',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mis-tutorias.html',
  styleUrl: './mis-tutorias.css'
})
export class MisTutorias implements OnInit {
  private router = inject(Router);

  usuario: any = null;
  misTutorias: any[] = [];

  ngOnInit(): void {
    const sesion = localStorage.getItem('sesionActiva');
    if (!sesion) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuario = JSON.parse(sesion);
    this.cargarTutorias();
  }

  cargarTutorias(): void {
    const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    this.misTutorias = solicitudes.filter(
      (s: any) => s.correoAlumno === this.usuario.correo
    );
  }

  cancelar(id: number): void {
    if (!confirm('¿Cancelar la solicitud?')) {
      return;
    }

    let solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    solicitudes = solicitudes.filter((s: any) => s.id !== id);
    localStorage.setItem('solicitudes', JSON.stringify(solicitudes));

    this.cargarTutorias();
  }

  finalizar(id: number): void {
    let solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    solicitudes = solicitudes.map((s: any) => {
      if (s.id === id) {
        s.estado = 'Finalizada';
      }
      return s;
    });

    localStorage.setItem('solicitudes', JSON.stringify(solicitudes));

    this.cargarTutorias();
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}
