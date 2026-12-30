import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TutoresService } from '../../../services/tutores.service';
import { FiltrosTutor, TutorListado } from '../../../models';
import { AppLayout } from '../../../shared/app-layout/app-layout';

@Component({
  selector: 'app-buscar-tutores',
  standalone: true,
  imports: [CommonModule, FormsModule, AppLayout],
  templateUrl: './buscar-tutores.html',
  styleUrl: './buscar-tutores.css'
})
export class BuscarTutores implements OnInit {
  private tutoresService = inject(TutoresService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  tutores: TutorListado[] = [];
  tutoresFiltrados: TutorListado[] = [];

  // Listas dinámicas para los select de filtros
  universidades: string[] = [];
  carreras: string[] = [];
  semestres: number[] = [];

  filtros: FiltrosTutor = {
    busqueda: '',
    universidad: '',
    carrera: '',
    semestre: '',
    modalidad: '',
    precioMin: '',
    precioMax: '',
    ordenarPor: 'recientes'
  };

  cargando = true;
  errorMsg = '';

  async ngOnInit(): Promise<void> {
    const q = this.route.snapshot.queryParamMap.get('q');
    if (q) {
      this.filtros.busqueda = q;
    }

    await this.cargarTutores();
  }

  async cargarTutores(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      this.tutores = await this.tutoresService.listarTutores();

      // Poblar opciones de filtros desde los datos reales
      this.universidades = [
        ...new Set(this.tutores.map(t => t.universidad).filter(Boolean))
      ].sort();
      this.carreras = [
        ...new Set(this.tutores.map(t => t.carrera).filter(Boolean))
      ].sort();
      this.semestres = [
        ...new Set(
          this.tutores
            .map(t => t.semestre)
            .filter((s): s is number => s !== null && s !== undefined)
        )
      ].sort((a, b) => a - b);

      this.aplicarFiltros();
    } catch (err: any) {
      console.error('Error al cargar tutores:', err);
      this.errorMsg =
        err?.message || 'No pudimos cargar la lista de tutores. Intenta de nuevo.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  aplicarFiltros(): void {
    const termino = this.filtros.busqueda.trim().toLowerCase();
    const min = this.filtros.precioMin !== '' ? Number(this.filtros.precioMin) : null;
    const max = this.filtros.precioMax !== '' ? Number(this.filtros.precioMax) : null;

    let resultado = this.tutores.filter(tutor => {
      const coincideTexto =
        !termino ||
        `${tutor.nombre} ${tutor.apellidos}`.toLowerCase().includes(termino) ||
        tutor.materia.toLowerCase().includes(termino) ||
        tutor.materias.some(m => m.toLowerCase().includes(termino)) ||
        tutor.carrera.toLowerCase().includes(termino) ||
        tutor.universidad.toLowerCase().includes(termino);

      const coincideUniversidad =
        !this.filtros.universidad || tutor.universidad === this.filtros.universidad;

      const coincideCarrera =
        !this.filtros.carrera || tutor.carrera === this.filtros.carrera;

      const coincideSemestre =
        !this.filtros.semestre || String(tutor.semestre) === this.filtros.semestre;

      const coincideModalidad =
        !this.filtros.modalidad ||
        tutor.modalidad === this.filtros.modalidad ||
        tutor.modalidad === 'Ambas';

      const coincideMin = min === null || tutor.precio >= min;
      const coincideMax = max === null || tutor.precio <= max;

      return (
        coincideTexto &&
        coincideUniversidad &&
        coincideCarrera &&
        coincideSemestre &&
        coincideModalidad &&
        coincideMin &&
        coincideMax
      );
    });

    if (this.filtros.ordenarPor === 'precio_asc') {
      resultado = [...resultado].sort((a, b) => a.precio - b.precio);
    } else if (this.filtros.ordenarPor === 'precio_desc') {
      resultado = [...resultado].sort((a, b) => b.precio - a.precio);
    } else if (this.filtros.ordenarPor === 'nombre') {
      resultado = [...resultado].sort((a, b) =>
        `${a.nombre} ${a.apellidos}`.localeCompare(`${b.nombre} ${b.apellidos}`)
      );
    }

    this.tutoresFiltrados = resultado;
  }

  limpiarFiltros(): void {
    this.filtros = {
      busqueda: '',
      universidad: '',
      carrera: '',
      semestre: '',
      modalidad: '',
      precioMin: '',
      precioMax: '',
      ordenarPor: 'recientes'
    };
    this.aplicarFiltros();
  }

  verPerfil(tutorId: string): void {
    this.router.navigate(['/tutor/perfil'], { queryParams: { id: tutorId } });
  }
}