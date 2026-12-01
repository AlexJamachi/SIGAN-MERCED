import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';
import { InstitucionService } from '../institucion/institucion.service';
import { ReportesService } from '../reportes/reportes.service';

export interface RespuestaAgenteIa {
  respuesta: string;
  motor: 'GEMINI' | 'REGLAS_LOCAL';
  modelo: string;
}

@Injectable()
export class AgenteIaService {
  private readonly logger = new Logger(AgenteIaService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly reportesService: ReportesService,
    private readonly instService: InstitucionService,
  ) {}

  async consultar(
    preguntaRaw: string,
    periodo: 'T1' | 'T2' | 'T3' = 'T2',
    user: JwtUserPayload,
  ): Promise<RespuestaAgenteIa> {
    const pregunta = (preguntaRaw || '').trim();
    const inst = await this.instService.getInstitucion();
    const { contexto, fallbackRespuesta } = await this.construirContextoYFallback(
      pregunta,
      periodo,
      user,
      inst,
    );

    const apiKey = this.configService.get<string>('GEMINI_API_KEY', '').trim();
    if (!apiKey) {
      return {
        respuesta: fallbackRespuesta,
        motor: 'REGLAS_LOCAL',
        modelo: 'heuristico-local',
      };
    }

    const primaryModel = this.configService
      .get<string>('GEMINI_MODEL', 'gemini-flash-lite-latest')
      .trim();
    const modelChain = Array.from(
      new Set([
        primaryModel || 'gemini-flash-lite-latest',
        'gemini-flash-lite-latest',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-flash-latest',
      ]),
    );

    const systemInstruction =
      'Eres MERCED-IA, el asistente pedagógico inteligente oficial del sistema SIGAN-MERCED para la Unidad Educativa "La Merced B" (RUE 80730166, Secundaria Comunitaria Productiva Humanística Regular, La Paz - Bolivia, Ley 070). ' +
      'Escala de evaluación boliviana sobre 100 pts: Saber (0-35), Hacer (0-35), Ser-Decidir (0-20), Autoevaluación (0-10); aprobación >= 51 pts, riesgo académico temprano 40-50 pts. ' +
      'Responde siempre en español claro, profesional y conciso basándote EXCLUSIVAMENTE en el contexto JSON institucional adjunto; no inventes nombres ni calificaciones que no estén en el contexto. ' +
      (user.rol === RolUsuario.ESTUDIANTE
        ? 'POLÍTICA ANTI-IDOR ESTRICTA: el usuario es ESTUDIANTE; solo puedes analizar su propio boletín publicado presente en el contexto y debes rechazar cualquier consulta sobre notas o rankings de otros compañeros.'
        : 'Puedes ayudar a Dirección, Secretaría, Docentes y Asesores a interpretar métricas, detectar estudiantes en riesgo, analizar paralelos o redactar comunicados pedagógicos.');

    const promptCompleto = `Contexto real del sistema (PostgreSQL):\n${JSON.stringify(contexto)}\n\nConsulta del usuario (${user.rol}): ${pregunta}`;

    for (const model of modelChain) {
      const text = await this.llamarGemini(model, apiKey, systemInstruction, promptCompleto);
      if (text) {
        return {
          respuesta: text,
          motor: 'GEMINI',
          modelo: model,
        };
      }
    }

    return {
      respuesta: fallbackRespuesta,
      motor: 'REGLAS_LOCAL',
      modelo: 'heuristico-local',
    };
  }

  private async construirContextoYFallback(
    pregunta: string,
    periodo: 'T1' | 'T2' | 'T3',
    user: JwtUserPayload,
    inst: any,
  ) {
    const q = pregunta.toLowerCase();
    const infoInstitucion = {
      nombre: inst.nombre,
      codigoRue: inst.codigoRue,
      codigoEdificioEscolar: inst.codigoEdificioEscolar,
      turno: inst.turno,
      nivel: inst.nivel,
      modalidad: inst.modalidad,
      direccion: inst.direccion,
      zona: inst.zona,
      macrodistrito: inst.macrodistrito,
      distritoEducativo: inst.distritoEducativo,
      latitud: inst.latitud,
      longitud: inst.longitud,
      coordenadasDMS: inst.coordenadasDMS,
      directorActual: inst.directorActual,
      gestionActiva: inst.gestionActiva,
    };

    if (user.rol === RolUsuario.ESTUDIANTE) {
      const bol = await this.reportesService.obtenerMiBoletinAntiIdor(user);
      const fallbackRespuesta =
        q.includes('ubicac') || q.includes('direcc') || q.includes('mapa')
          ? `📍 ${inst.nombre} (RUE ${inst.codigoRue}): ${inst.direccion}. Macrodistrito ${inst.macrodistrito}, Distrito ${inst.distritoEducativo}. GPS: ${inst.latitud}, ${inst.longitud}.`
          : `🎓 Diagnóstico personal (${bol.estudiante.apellidos}, ${bol.estudiante.nombres} - ${bol.curso?.nombre}): Promedio publicado actual ${bol.promedioGeneral} pts.`;

      return {
        contexto: {
          institucion: infoInstitucion,
          periodoConsultado: periodo,
          estudiante: {
            rude: bol.estudiante.rude,
            nombreCompleto: `${bol.estudiante.apellidos}, ${bol.estudiante.nombres}`,
            curso: bol.curso?.nombre || bol.estudiante.cursoId,
          },
          cierresTrimestrales: Object.fromEntries(
            Object.entries(bol.cierres || {}).map(([k, v]: [string, any]) => [
              k,
              { cerrado: Boolean(v?.cerrado), publicado: Boolean(v?.publicado) },
            ]),
          ),
          promedioGeneral: bol.promedioGeneral,
          apreciacionAsesor: bol.apreciacionAsesor,
          materiasPublicadas: bol.materias.map((m) => ({
            codigo: m.codigo,
            nombre: m.nombre,
            t1: m.t1,
            t2: m.t2,
            t3: m.t3,
            promedioAnual: m.promedioAnual,
            condicion: m.condicion,
          })),
        },
        fallbackRespuesta,
      };
    }

    const metrics = await this.reportesService.obtenerMetricas(periodo, 'Todos');

    let sabanaCurso: any = null;
    const matchCurso = q.match(/\b([1-6][abc])\b/i);
    if (matchCurso) {
      try {
        const sab = await this.reportesService.obtenerSabanaAsesor(
          matchCurso[1].toUpperCase(),
          periodo,
          user,
        );
        sabanaCurso = {
          curso: sab.curso.nombre,
          asesores: sab.asesores.map((a) => `${a.nombres} ${a.apellidos}`),
          estudiantes: sab.filas.map((f) => ({
            puesto: f.puesto,
            nombre: `${f.estudiante.apellidos}, ${f.estudiante.nombres}`,
            promedio: f.promedio,
            reprobadasCount: f.reprobadasCount,
          })),
        };
      } catch {
        sabanaCurso = null;
      }
    }

    let fallbackRespuesta = `🤖 Resumen MERCED-IA (${periodo}): ${metrics.totalEstudiantes} alumnos activos en ${metrics.totalParalelos} paralelos, tasa de aprobación ${metrics.tasaAprobacion}%, promedio institucional ${metrics.promedioInstitucional} pts.`;
    if (q.includes('ubicac') || q.includes('direcc') || q.includes('mapa')) {
      fallbackRespuesta = `📍 ${inst.nombre} (RUE ${inst.codigoRue}): ${inst.direccion}. Macrodistrito ${inst.macrodistrito}, Distrito ${inst.distritoEducativo}. GPS: ${inst.latitud}, ${inst.longitud}.`;
    } else if (q.includes('riesgo') || q.includes('alerta')) {
      const lista = metrics.alertasRiesgo
        .slice(0, 5)
        .map((a) => `• ${a.nombre} [${a.cursoId}] ${a.materiaNombre}: ${a.nota} pts`)
        .join('\n');
      fallbackRespuesta = `⚠️ Riesgo Académico (${periodo}): ${metrics.totalAlertasCount} casos <51 pts (${metrics.riesgoTempranoCount} en rango 40–50).\n${lista}`;
    }

    return {
      contexto: {
        institucion: infoInstitucion,
        periodoConsultado: periodo,
        usuarioRol: user.rol,
        metricasGenerales: {
          totalEstudiantes: metrics.totalEstudiantes,
          eliminadosLogicos: metrics.eliminadosCount,
          totalDocentes: metrics.totalDocentes,
          totalMaterias: metrics.totalMaterias,
          totalParalelos: metrics.totalParalelos,
          cursosConDobleAsesor: metrics.cursosConDobleAsesor,
          tasaAprobacion: metrics.tasaAprobacion,
          promedioInstitucional: metrics.promedioInstitucional,
          distribucionNotas: metrics.distribucionNotas,
          totalAlertasCount: metrics.totalAlertasCount,
          riesgoTempranoCount: metrics.riesgoTempranoCount,
        },
        cuadroHonorTop5: metrics.cuadroHonor.slice(0, 5).map((e) => ({
          puesto: e.puesto,
          nombre: `${e.apellidos}, ${e.nombres}`,
          cursoId: e.cursoId,
          promedio: e.promedio,
        })),
        alertasRiesgoTop10: metrics.alertasRiesgo.slice(0, 10),
        ...(sabanaCurso ? { detalleParaleloConsultado: sabanaCurso } : {}),
      },
      fallbackRespuesta,
    };
  }

  private async llamarGemini(
    model: string,
    apiKey: string,
    systemInstruction: string,
    promptCompleto: string,
  ): Promise<string | null> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: promptCompleto }],
            },
          ],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 700,
          },
        }),
      });

      if (!response.ok) {
        this.logger.warn(`Gemini modelo ${model} devolvió HTTP ${response.status}. Probando respaldo...`);
        return null;
      }

      const data: any = await response.json();
      const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((p: any) => p?.text || '')
        .filter(Boolean)
        .join('\n')
        .trim();

      if (!text) {
        this.logger.warn(`Gemini modelo ${model} devolvió respuesta vacía. Probando respaldo...`);
        return null;
      }

      return text;
    } catch (err: any) {
      this.logger.warn(`Fallo invocando Gemini (${model}): ${err?.name || err?.message || 'error'}`);
      return null;
    }
  }
}
