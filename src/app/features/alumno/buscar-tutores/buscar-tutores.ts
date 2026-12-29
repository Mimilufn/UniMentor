import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase';

interface TutorItem {
  id: string;
  nombre: string;
  apellidos: string;
  correo: string;
  universidad?: string;
  carrera?: string;
  materia: string;
  modalidad: string;
  precio: number;
}

@Component({
  selector: 'app-buscar-tutores',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buscar-tutores.html',
  styleUrl: './buscar-tutores.css'
})
export class BuscarTutores implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  tutores: TutorItem[] = [];
  tutoresFiltrados: TutorItem[] = [];

  filtroMateria = '';
  filtroModalidad = '';
  filtroPrecio: number | string = '';

  // Estados de UI / UX
  cargando = true;
  errorMsg = '';
  mostrarModalLogout = false;
  cerrandoSesion = false;

  get hayFiltrosActivos(): boolean {
    return (
      !!this.filtroMateria.trim() ||
      !!this.filtroModalidad.trim() ||
      (this.filtroPrecio !== '' && this.filtroPrecio !== null)
    );
  }

  async ngOnInit(): Promise<void> {
    // Leer término de búsqueda si viene desde el topbar (?q=...)
    const q = this.route.snapshot.queryParamMap.get('q');
    if (q) {
      this.filtroMateria = q;
    }

    await this.cargarTutores();
  }

  async cargarTutores(): Promise<void> {
    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    try {
      // 1. Obtener perfiles de tipo tutor
      const { data: perfiles, error: perfilesError } =
        await this.supabaseService.supabase
          .from('perfiles')
          .select('id, nombre, apellidos, correo, universidad, carrera')
          .eq('tipo', 'tutor');

      if (perfilesError) throw perfilesError;

      // 2. Obtener info general de tutores
      const { data: infos } = await this.supabaseService.supabase
        .from('tutores_info')
        .select('id, modalidad, precio_hora, aprobado');

      // 3. Obtener materias activas de tutores
      const { data: materias } = await this.supabaseService.supabase
        .from('materias_tutor')
        .select('tutor_id, nombre, precio_hora, modalidad, activa')
        .eq('activa', true);

      const mapaInfo = new Map((infos || []).map((i: any) => [i.id, i]));
      const mapaMaterias = new Map<string, any>();

      (materias || []).forEach((m: any) => {
        if (!mapaMaterias.has(m.tutor_id)) {
          mapaMaterias.set(m.tutor_id, m);
        }
      });

      this.tutores = (perfiles || [])
        .map((p: any) => {
          const info = mapaInfo.get(p.id);
          const mat = mapaMaterias.get(p.id);

          return {
            id: p.id,
            nombre: p.nombre || '',
            apellidos: p.apellidos || '',
            correo: p.correo || '',
            universidad: p.universidad || '',
            carrera: p.carrera || '',
            materia: mat?.nombre || 'General',
            modalidad: mat?.modalidad || info?.modalidad || 'En línea',
            precio: Number(mat?.precio_hora ?? info?.precio_hora ?? 0)
          };
        });

      this.filtrar();
    } catch (err: any) {
      console.error('Error al cargar tutores:', err);
      this.errorMsg = 'No pudimos cargar los tutores disponibles. Verifica tu conexión.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  filtrar(): void {
    const materiaInput = this.filtroMateria.trim().toLowerCase();
    const modalidadInput = this.filtroModalidad.trim();
    const precioInput = this.filtroPrecio;

    this.tutoresFiltrados = this.tutores.filter(tutor => {
      const materiaTutor = (tutor.materia || '').toLowerCase();
      const nombreCompleto = `${tutor.nombre} ${tutor.apellidos}`.toLowerCase();
      const cumpleMateria =
        materiaInput === '' ||
        materiaTutor.includes(materiaInput) ||
        nombreCompleto.includes(materiaInput);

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
      const cumplePrecio =
        precioInput === '' ||
        precioInput === null ||
        precioTutor <= Number(precioInput);

      return cumpleMateria && cumpleModalidad && cumplePrecio;
    });
  }

  limpiarFiltros(): void {
    this.filtroMateria = '';
    this.filtroModalidad = '';
    this.filtroPrecio = '';
    this.filtrar();
  }

  verPerfil(tutor: TutorItem): void {
    this.router.navigate(['/tutor/perfil'], {
      queryParams: { id: tutor.id }
    });
  }

  abrirModalLogout(): void {
    this.mostrarModalLogout = true;
  }

  cancelarLogout(): void {
    if (!this.cerrandoSesion) {
      this.mostrarModalLogout = false;
    }
  }

  async confirmarLogout(): Promise<void> {
    this.cerrandoSesion = true;
    try {
      await this.supabaseService.supabase.auth.signOut();
      this.router.navigate(['/login']);
    } finally {
      this.cerrandoSesion = false;
      this.mostrarModalLogout = false;
      this.cdr.detectChanges();
    }
  }
}