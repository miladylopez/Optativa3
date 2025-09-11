const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const Aspirante = require('../models/Aspirante');
const router = express.Router();

// Ruta básica de prueba
router.get('/', (req, res) => {
  res.json({ message: 'Ruta de admisiones funcionando' });
});

// Obtener métricas generales de admisiones
router.get('/metricas', auth, adminAuth, async (req, res) => {
  try {
    // Obtener conteo total de aspirantes
    const totalInscripciones = await Aspirante.countDocuments();
    
    // Obtener conteo de aspirantes por estado
    const estados = await Aspirante.aggregate([
      { $group: { _id: '$estado', count: { $sum: 1 } } }
    ]);
    
    // Calcular tasa de aceptación
    const aceptados = estados.find(e => e._id === 'aceptado')?.count || 0;
    const tasaAceptacion = totalInscripciones > 0 ? (aceptados / totalInscripciones) * 100 : 0;
    
    // Calcular ingresos (asumiendo que hay un campo 'montoInscripcion' en el modelo)
    const resultadoIngresos = await Aspirante.aggregate([
      { $match: { pagoCompleto: true } },
      { $group: { _id: null, total: { $sum: '$montoInscripcion' } } }
    ]);
    
    const ingresos = resultadoIngresos.length > 0 ? resultadoIngresos[0].total : 0;
    
    // Obtener inscripciones por fecha (últimos 30 días)
    const treintaDiasAtras = new Date();
    treintaDiasAtras.setDate(treintaDiasAtras.getDate() - 30);
    
    const inscripcionesPorDia = await Aspirante.aggregate([
      { $match: { fechaRegistro: { $gte: treintaDiasAtras } } },
      { 
        $group: { 
          _id: { 
            year: { $year: '$fechaRegistro' },
            month: { $month: '$fechaRegistro' },
            day: { $dayOfMonth: '$fechaRegistro' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);
    
    // Formatear datos para el gráfico
    const tendenciaDiaria = inscripcionesPorDia.map(item => item.count);
    
    // Calcular proyección de finalización (días restantes para alcanzar la meta)
    const inscripcionesMeta = 2000;
    const inscripcionesRestantes = inscripcionesMeta - totalInscripciones;
    const promedioDiario = tendenciaDiaria.length > 0 
      ? tendenciaDiaria.reduce((a, b) => a + b, 0) / tendenciaDiaria.length 
      : 0;
    
    const proyeccionDias = promedioDiario > 0 
      ? Math.ceil(inscripcionesRestantes / promedioDiario) 
      : 0;

    res.json({
      totalInscripciones,
      tasaAceptacion: parseFloat(tasaAceptacion.toFixed(2)),
      ingresos,
      tendenciaDiaria,
      estados,
      proyeccionDias,
      // Metas (estas podrían venir de una configuración en BD)
      inscripcionesMeta,
      ingresosMeta: 400000,
      tasaAceptacionMeta: 45
    });
  } catch (error) {
    console.error('Error obteniendo métricas:', error);
    res.status(500).json({ message: 'Error al obtener las métricas' });
  }
});

// Obtener distribución por programas
router.get('/metricas/programas', auth, adminAuth, async (req, res) => {
  try {
    const distribucion = await Aspirante.aggregate([
      { $group: { _id: '$programa', count: { $sum: 1 } } },
      { $project: { programa: '$_id', cantidad: '$count', _id: 0 } },
      { $sort: { cantidad: -1 } }
    ]);
    
    res.json(distribucion);
  } catch (error) {
    console.error('Error obteniendo distribución por programas:', error);
    res.status(500).json({ message: 'Error al obtener la distribución por programas' });
  }
});

// Obtener distribución por estados
router.get('/metricas/estados', auth, adminAuth, async (req, res) => {
  try {
    const distribucion = await Aspirante.aggregate([
      { $group: { _id: '$estado', count: { $sum: 1 } } },
      { $project: { estado: '$_id', cantidad: '$count', _id: 0 } },
      { $sort: { cantidad: -1 } }
    ]);
    
    res.json(distribucion);
  } catch (error) {
    console.error('Error obteniendo distribución por estados:', error);
    res.status(500).json({ message: 'Error al obtener la distribución por estados' });
  }
});

// Obtener métricas con filtros
router.get('/metricas/filtradas', auth, adminAuth, async (req, res) => {
  try {
    const { fecha, programa, estado } = req.query;
    
    // Construir filtro basado en los parámetros de consulta
    let filtro = {};
    
    // Filtrar por rango de fechas
    if (fecha && fecha !== 'all') {
      const fechaInicio = new Date();
      fechaInicio.setDate(fechaInicio.getDate() - parseInt(fecha));
      filtro.fechaRegistro = { $gte: fechaInicio };
    }
    
    // Filtrar por programa
    if (programa && programa !== 'all') {
      filtro.programa = programa;
    }
    
    // Filtrar por estado
    if (estado && estado !== 'all') {
      filtro.estado = estado;
    }
    
    // Obtener conteo total con filtros aplicados
    const totalInscripciones = await Aspirante.countDocuments(filtro);
    
    // Obtener conteo de aspirantes por estado con filtros
    const estados = await Aspirante.aggregate([
      { $match: filtro },
      { $group: { _id: '$estado', count: { $sum: 1 } } }
    ]);
    
    // Calcular tasa de aceptación con filtros
    const aceptados = estados.find(e => e._id === 'aceptado')?.count || 0;
    const tasaAceptacion = totalInscripciones > 0 ? (aceptados / totalInscripciones) * 100 : 0;
    
    // Calcular ingresos con filtros
    const filtroPago = { ...filtro, pagoCompleto: true };
    const resultadoIngresos = await Aspirante.aggregate([
      { $match: filtroPago },
      { $group: { _id: null, total: { $sum: '$montoInscripcion' } } }
    ]);
    
    const ingresos = resultadoIngresos.length > 0 ? resultadoIngresos[0].total : 0;
    
    // Obtener inscripciones por fecha con filtros
    const treintaDiasAtras = new Date();
    treintaDiasAtras.setDate(treintaDiasAtras.getDate() - 30);
    
    let filtroFecha = { ...filtro };
    if (!fecha || fecha === 'all') {
      filtroFecha.fechaRegistro = { $gte: treintaDiasAtras };
    }
    
    const inscripcionesPorDia = await Aspirante.aggregate([
      { $match: filtroFecha },
      { 
        $group: { 
          _id: { 
            year: { $year: '$fechaRegistro' },
            month: { $month: '$fechaRegistro' },
            day: { $dayOfMonth: '$fechaRegistro' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);
    
    // Formatear datos para el gráfico
    const tendenciaDiaria = inscripcionesPorDia.map(item => item.count);
    
    // Calcular proyección de finalización con filtros
    const inscripcionesMeta = 2000;
    const inscripcionesRestantes = inscripcionesMeta - totalInscripciones;
    const promedioDiario = tendenciaDiaria.length > 0 
      ? tendenciaDiaria.reduce((a, b) => a + b, 0) / tendenciaDiaria.length 
      : 0;
    
    const proyeccionDias = promedioDiario > 0 
      ? Math.ceil(inscripcionesRestantes / promedioDiario) 
      : 0;

    res.json({
      totalInscripciones,
      tasaAceptacion: parseFloat(tasaAceptacion.toFixed(2)),
      ingresos,
      tendenciaDiaria,
      estados,
      proyeccionDias,
      inscripcionesMeta,
      ingresosMeta: 400000,
      tasaAceptacionMeta: 45
    });
  } catch (error) {
    console.error('Error obteniendo métricas filtradas:', error);
    res.status(500).json({ message: 'Error al obtener las métricas filtradas' });
  }
});

// Obtener estadísticas detalladas para gráficos
router.get('/metricas/estadisticas', auth, adminAuth, async (req, res) => {
  try {
    // Obtener datos para el gráfico de progreso semanal vs meta
    const semanas = 8;
    const datosSemanales = [];
    
    for (let i = semanas; i > 0; i--) {
      const fechaInicio = new Date();
      fechaInicio.setDate(fechaInicio.getDate() - (i * 7));
      const fechaFin = new Date();
      fechaFin.setDate(fechaFin.getDate() - ((i - 1) * 7));
      
      const conteoSemanal = await Aspirante.countDocuments({
        fechaRegistro: { $gte: fechaInicio, $lt: fechaFin }
      });
      
      // Meta semanal proporcional (2000 inscripciones en 16 semanas = 125 por semana)
      const metaSemanal = 125;
      const metaAcumulada = metaSemanal * (semanas - i + 1);
      const realAcumulado = datosSemanales.reduce((sum, item) => sum + item.real, 0) + conteoSemanal;
      
      datosSemanales.push({
        semana: `Sem ${semanas - i + 1}`,
        real: conteoSemanal,
        realAcumulado: realAcumulado,
        meta: metaSemanal,
        metaAcumulada: metaAcumulada
      });
    }
    
    res.json({
      progresoSemanas: datosSemanales.map(item => item.semana),
      progresoReal: datosSemanales.map(item => item.realAcumulado),
      progresoMeta: datosSemanales.map(item => item.metaAcumulada)
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener las estadísticas' });
  }
});

module.exports = router;