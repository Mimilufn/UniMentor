import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-buscar-tutores',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buscar-tutores.html',
  styleUrl: './buscar-tutores.css'
})
export class BuscarTutores implements OnInit {
  private router = inject(Router);

  tutores: any[] = [];
  tutoresFiltrados: any[] = [];

  filtroMateria = '';
  filtroModalidad = '';
  filtroPrecio: number | string = '';

  ngOnInit(): void {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    this.tutores = usuarios.filter((u: any) => u.tipo === 'tutor');
    this.tutoresFiltrados = [...this.tutores];
  }

  filtrar(): void {
    const materiaInput = this.filtroMateria.trim().toLowerCase();
    const modalidadInput = this.filtroModalidad.trim();
    const precioInput = this.filtroPrecio;

    this.tutoresFiltrados = this.tutores.filter(tutor => {
      const materiaTutor = (tutor.materia || '').toLowerCase();
      const cumpleMateria = materiaInput === '' || materiaTutor.includes(materiaInput);

      const modalidadTutor = (tutor.modalidad || '').trim();
      let cumpleModalidad = false;
      if (modalidadInput === '') {
        cumpleModalidad = true;
      } else if (modalidadTutor === 'Ambas') {
        cumpleModalidad = true;
      } else {
        cumpleModalidad = modalidadTutor.toLowerCase() === modalidadInput.toLowerCase();
      }

      const precioTutor = Number(tutor.precio) || 0;
      const cumplePrecio = precioInput === '' || precioInput === null || precioTutor <= Number(precioInput);

      return cumpleMateria && cumpleModalidad && cumplePrecio;
    });
  }

  verPerfil(tutor: any): void {
    localStorage.setItem('tutorSeleccionado', JSON.stringify(tutor));
    this.router.navigate(['/tutor/perfil']);
  }

  cerrarSesion(): void {
    localStorage.removeItem('sesionActiva');
    this.router.navigate(['/login']);
  }
}