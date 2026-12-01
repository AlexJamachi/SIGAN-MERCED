import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RolUsuario } from '../../../common/enums/rol.enum';

@Entity('usuarios')
export class UsuarioEntity {
  @PrimaryColumn({ length: 30 })
  id: string;

  @Column({ length: 140 })
  nombre: string;

  @Column({ length: 120, unique: true })
  correo: string;

  @Column({ length: 25, unique: true })
  ci: string;

  @Column({ type: 'varchar', length: 20 })
  rol: RolUsuario;

  @Column({ name: 'docente_id', length: 30, nullable: true })
  docenteId: string | null;

  @Column({ name: 'password_hash', length: 120 })
  passwordHash: string;

  @Column({ name: 'fortaleza_clave', length: 20, default: 'Fuerte' })
  fortalezaClave: string;

  @Column({ name: 'failed_attempts', type: 'int', default: 0 })
  failedAttempts: number;

  @Column({ name: 'locked_until', type: 'timestamptz', nullable: true })
  lockedUntil: Date | null;

  @Column({ name: 'otp_code', length: 10, nullable: true })
  otpCode: string | null;

  @Column({ name: 'otp_expires_at', type: 'timestamptz', nullable: true })
  otpExpiresAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;
}
