/* ==========================================================================
   SIGAN-MERCED — GENERADOR DE REPORTES PDF OFICIALES (jsPDF + AutoTable)
   Soporta descarga directa y vista previa previa (blobUrl) + apreciación cualitativa
   ========================================================================== */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

async function loadLogoBase64(url = '/logo-merced.jpg') {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generarLibretaPDF(boletin, { preview = false } = {}) {
  if (!boletin) return null;
  const {
    institucion,
    estudiante,
    curso,
    asesores,
    materias,
    promedioGeneral,
    puestoCurso,
    totalCurso,
    apreciacionAsesor
  } = boletin;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const logoData = await loadLogoBase64('/logo-merced.jpg');

  doc.setFillColor(114, 9, 39);
  doc.rect(0, 0, 215.9, 6, 'F');

  if (logoData) {
    doc.addImage(logoData, 'JPEG', 14, 11, 20, 24);
  }

  doc.setTextColor(114, 9, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(institucion.nombre.toUpperCase(), logoData ? 38 : 14, 18);

  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.text(`SUBSISTEMA DE EDUCACIÓN REGULAR • CÓDIGO RUE / SIE: ${institucion.codigoRue} • TURNO ${institucion.turno.toUpperCase()}`, logoData ? 38 : 14, 23.5);
  doc.text(`${institucion.nivel} — ${institucion.modalidad}`, logoData ? 38 : 14, 28);
  doc.text(`Ubicación: ${institucion.direccion} (Macrodistrito ${institucion.macrodistrito || 'Periférica'}, La Paz)`, logoData ? 38 : 14, 32.5);
  doc.text(`${institucion.resolucionMinisterial}`, logoData ? 38 : 14, 36.8);

  doc.setFillColor(248, 238, 242);
  doc.setDrawColor(114, 9, 39);
  doc.roundedRect(156, 12, 46, 18, 2, 2, 'FD');
  doc.setTextColor(114, 9, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`GESTIÓN ${institucion.gestionActiva}`, 179, 19, { align: 'center' });
  doc.setFontSize(7.5);
  doc.text('LIBRETA ESCOLAR PDF', 179, 25, { align: 'center' });

  doc.setFillColor(248, 248, 250);
  doc.setDrawColor(190, 190, 195);
  doc.roundedRect(14, 40, 188, 22, 2, 2, 'FD');

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ESTUDIANTE:', 18, 47);
  doc.setFont('helvetica', 'normal');
  doc.text(`${estudiante.apellidos.toUpperCase()}, ${estudiante.nombres.toUpperCase()}`, 43, 47);

  doc.setFont('helvetica', 'bold');
  doc.text('CÓDIGO RUDE:', 125, 47);
  doc.setFont('helvetica', 'normal');
  doc.text(`${estudiante.rude}`, 152, 47);

  doc.setFont('helvetica', 'bold');
  doc.text('CURSO Y PARALELO:', 18, 55);
  doc.setFont('helvetica', 'normal');
  doc.text(`${curso?.nombre || estudiante.cursoId}`, 53, 55);

  doc.setFont('helvetica', 'bold');
  doc.text('PROMEDIO / PUESTO:', 125, 55);
  doc.setTextColor(5, 130, 90);
  doc.setFont('helvetica', 'bold');
  doc.text(`${promedioGeneral} pts  (Puesto #${puestoCurso} de ${totalCurso})`, 160, 55);

  const bodyRows = materias.map((m, i) => [
    i + 1,
    m.codigo,
    m.nombre,
    m.t1 ?? 'N/P',
    m.t2 ?? 'N/P',
    m.t3 ?? 'N/P',
    m.promedioAnual ?? '—',
    m.promedioAnual === null
      ? 'EN PROCESO'
      : m.promedioAnual >= 51
      ? 'APROBADO'
      : 'OBSERVADO'
  ]);

  autoTable(doc, {
    startY: 66,
    head: [['N°', 'CÓDIGO', 'ÁREA CURRICULAR HUMANÍSTICA (LEY N° 070)', 'T1', 'T2', 'T3', 'PROM.', 'ESTADO']],
    body: bodyRows,
    theme: 'grid',
    styles: {
      fontSize: 7.8,
      cellPadding: 2.2,
      textColor: [30, 30, 30]
    },
    headStyles: {
      fillColor: [114, 9, 39],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center'
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 9 },
      1: { halign: 'center', cellWidth: 20, fontStyle: 'bold' },
      2: { cellWidth: 79 },
      3: { halign: 'center', cellWidth: 14 },
      4: { halign: 'center', cellWidth: 14 },
      5: { halign: 'center', cellWidth: 14 },
      6: { halign: 'center', cellWidth: 16, fontStyle: 'bold' },
      7: { halign: 'center', cellWidth: 22, fontStyle: 'bold' }
    },
    didParseCell(data) {
      if (data.section === 'body' && data.column.index === 7) {
        if (data.cell.raw === 'APROBADO') data.cell.styles.textColor = [5, 130, 90];
        else if (data.cell.raw === 'OBSERVADO') data.cell.styles.textColor = [200, 30, 60];
      }
    }
  });

  let nextY = (doc.lastAutoTable?.finalY || 185) + 6;

  // Bloque de Apreciación Cualitativa del Asesor de Curso
  if (apreciacionAsesor) {
    doc.setFillColor(250, 245, 248);
    doc.setDrawColor(168, 28, 87);
    doc.roundedRect(14, nextY, 188, 16, 1.5, 1.5, 'FD');
    doc.setTextColor(114, 9, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('APRECIACIÓN CUALITATIVA DE ASESORÍA:', 17, nextY + 5);
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const lines = doc.splitTextToSize(apreciacionAsesor, 180);
    doc.text(lines.slice(0, 2), 17, nextY + 10);
    nextY += 20;
  }

  const finalY = nextY + 16;
  const nombresAsesores = asesores.length > 0
    ? asesores.map(a => `Prof. ${a.nombres} ${a.apellidos}`).join(' / ')
    : 'Asesoría de Curso';

  doc.setDrawColor(120, 120, 120);
  doc.line(20, finalY, 85, finalY);
  doc.line(130, finalY, 195, finalY);

  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(nombresAsesores, 52.5, finalY + 5, { align: 'center' });
  doc.text(institucion.directorActual, 162.5, finalY + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`Asesor(es) de ${curso?.nombre || estudiante.cursoId}`, 52.5, finalY + 9.5, { align: 'center' });
  doc.text(institucion.cargoAutoridad || 'Dirección Institucional', 162.5, finalY + 9.5, { align: 'center' });

  doc.setFontSize(7);
  doc.text(
    `Documento emitido por SIGAN-MERCED • ${institucion.nombre} (RUE: ${institucion.codigoRue}) • Impreso: ${new Date().toLocaleString('es-BO')}`,
    108,
    272,
    { align: 'center' }
  );

  const filename = `Libreta_LaMercedB_${estudiante.cursoId}_${estudiante.rude}.pdf`;
  if (preview) {
    const blob = doc.output('blob');
    const blobUrl = URL.createObjectURL(blob);
    return {
      mode: 'pdf',
      blobUrl,
      filename,
      title: `Vista Previa — Libreta Oficial (${estudiante.apellidos}, ${estudiante.nombres})`,
      onDownload: () => doc.save(filename)
    };
  }
  doc.save(filename);
  return { filename };
}

export async function generarReporteEstadisticoPDF(institucion, metrics, periodo, { preview = false } = {}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const logoData = await loadLogoBase64('/logo-merced.jpg');

  doc.setFillColor(114, 9, 39);
  doc.rect(0, 0, 215.9, 6, 'F');

  if (logoData) {
    doc.addImage(logoData, 'JPEG', 14, 11, 18, 22);
  }

  doc.setTextColor(114, 9, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text(`REPORTE CENTRALIZADOR ESTADÍSTICO (${periodo})`, logoData ? 36 : 14, 18);

  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.text(`${institucion.nombre} • RUE: ${institucion.codigoRue} • Turno ${institucion.turno} • Gestión ${institucion.gestionActiva}`, logoData ? 36 : 14, 24);
  doc.text(`Ubicación: ${institucion.direccion} • Autoridad: ${institucion.directorActual}`, logoData ? 36 : 14, 29);
  doc.text(`Tasa Global de Aprobación: ${metrics.tasaAprobacion}% • Promedio Institucional: ${metrics.promedioInstitucional} pts`, logoData ? 36 : 14, 34);

  doc.setTextColor(114, 9, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('1. Rendimiento Consolidado por Año de Escolaridad (1° a 6° de Secundaria)', 14, 43);

  autoTable(doc, {
    startY: 46,
    head: [['Grado Secundaria', 'Estudiantes Activos', 'Promedio Trimestral (pts)', 'Tasa de Aprobación (%)']],
    body: metrics.rendimientoPorGrado.map(g => [
      g.grado,
      g.estudiantes,
      `${g.promedio} pts`,
      `${g.aprobacion}%`
    ]),
    theme: 'grid',
    headStyles: { fillColor: [114, 9, 39] },
    styles: { fontSize: 8.5, halign: 'center' }
  });

  const y2 = (doc.lastAutoTable?.finalY || 100) + 10;
  doc.setTextColor(114, 9, 39);
  doc.setFont('helvetica', 'bold');
  doc.text(`2. Cuadro de Honor Institucional (${periodo})`, 14, y2);

  autoTable(doc, {
    startY: y2 + 3,
    head: [['Puesto', 'Código RUDE', 'Apellidos y Nombres', 'Paralelo', 'Promedio']],
    body: metrics.cuadroHonor.map(h => [
      `#${h.puesto}`,
      h.rude,
      `${h.apellidos}, ${h.nombres}`,
      h.cursoId,
      `${h.promedio} pts`
    ]),
    theme: 'grid',
    headStyles: { fillColor: [114, 9, 39] },
    styles: { fontSize: 8.2 }
  });

  const y3 = (doc.lastAutoTable?.finalY || 165) + 10;
  doc.setTextColor(114, 9, 39);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Seguimiento de Riesgo Académico Temprano (< 51 pts)', 14, y3);

  autoTable(doc, {
    startY: y3 + 3,
    head: [['Estudiante', 'Curso', 'Asignatura', 'Nota', 'Diagnóstico']],
    body: metrics.alertasRiesgo.slice(0, 8).map(a => [
      a.nombre,
      a.cursoId,
      a.materiaNombre,
      `${a.nota} pts`,
      a.dimensionBaja
    ]),
    theme: 'grid',
    headStyles: { fillColor: [159, 18, 57] },
    styles: { fontSize: 8 }
  });

  const filename = `Centralizador_Estadistico_LaMercedB_${periodo}.pdf`;
  if (preview) {
    const blob = doc.output('blob');
    const blobUrl = URL.createObjectURL(blob);
    return {
      mode: 'pdf',
      blobUrl,
      filename,
      title: `Vista Previa — Centralizador Estadístico (${periodo})`,
      onDownload: () => doc.save(filename)
    };
  }
  doc.save(filename);
  return { filename };
}
