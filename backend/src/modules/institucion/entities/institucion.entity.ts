import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('instituciones')
export class InstitucionEntity {
  @PrimaryColumn({ length: 30 })
  id: string;

  @Column({ length: 160 })
  nombre: string;

  @Column({ name: 'nombre_corto', length: 80 })
  nombreCorto: string;

  @Column({ type: 'text' })
  objetivoSistema: string;

  @Column({ name: 'codigo_rue', length: 20 })
  codigoRue: string;

  @Column({ name: 'codigo_edificio_escolar', length: 20, default: '80730052' })
  codigoEdificioEscolar: string;

  @Column({ length: 20, default: 'Tarde' })
  turno: string;

  @Column({ length: 100 })
  nivel: string;

  @Column({ length: 100 })
  modalidad: string;

  @Column({ name: 'distrito_educativo', length: 60, default: 'La Paz - 3' })
  distritoEducativo: string;

  @Column({ length: 60, default: 'Periférica' })
  macrodistrito: string;

  @Column({ length: 80, default: 'Zona Villa La Merced' })
  zona: string;

  @Column({ type: 'text' })
  direccion: string;

  @Column({ type: 'double precision', default: -16.46632 })
  latitud: number;

  @Column({ type: 'double precision', default: -68.119 })
  longitud: number;

  @Column({ name: 'coordenadas_dms', length: 50, default: () => "'16° 27'' 59\" S, 68° 07'' 08\" O'" })
  coordenadasDMS: string;

  @Column({ name: 'director_actual', length: 120 })
  directorActual: string;

  @Column({ name: 'cargo_autoridad', length: 100, default: 'Director Institucional en Ejercicio' })
  cargoAutoridad: string;

  @Column({ name: 'resolucion_ministerial', length: 160 })
  resolucionMinisterial: string;

  @Column({ name: 'gestion_activa', type: 'int', default: 2026 })
  gestionActiva: number;

  @Column({ name: 'nota_minima_aprobacion', type: 'int', default: 51 })
  notaMinimaAprobacion: number;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
