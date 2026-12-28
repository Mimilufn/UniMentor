import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-perfil-tutor',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './perfil-tutor.html',
  styleUrl: './perfil-tutor.css'
})
export class PerfilTutor implements OnInit {
  private router = inject(Router);

  tutor: any = null;
  alumno: any = null;

  ngOnInit(): void {
    const sesion = localStorage.getItem('sesionActiva');
    if (sesion) {
      this.alumno = JSON.parse(sesion);
    }

    const tutorGuardado = localStorage.getItem('tutorSeleccionado');
    if (!tutorGuardado) {
      this.router.navigate(['/alumno/buscar-tutores']);
      return;
    }

    this.tutor = JSON.parse(tutorGuardado);
  }

  solicitarTutoria(): void {
    if (!this.alumno) {
      alert('Debes iniciar sesión para solicitar una tutoría.');
      this.router.navigate(['/login']);
      return;
    }

    const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');

    const nuevaSolicitud = {
      id: Date.now(),
      alumno: `${this.alumno.nombre} ${this.alumno.apellidos || ''}`.trim(),
      correoAlumno: this.alumno.correo,
      tutor: `${this.tutor.nombre} ${this.tutor.apellidos || ''}`.trim(),
      correoTutor: this.tutor.correo,
      materia: this.tutor.materia,
      modalidad: this.tutor.modalidad,
      precio: this.tutor.precio,
      fechaSolicitud: new Date().toLocaleDateString('es-MX'),
      estado: 'Pendiente'
    };

    solicitudes.push(nuevaSolicitud);
    localStorage.setItem('solicitudes', JSON.stringify(solicitudes));

    alert('¡Solicitud de tutoría enviada con éxito!');
    this.router.navigate(['/alumno/mis-tutorias']);
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}