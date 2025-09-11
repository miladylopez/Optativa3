import React, { useState, useEffect } from 'react';
import { admisionesService } from '../../services/api'; // Cambiado de api a admisionesService
import '../../styles/MetricasAdmisiones.css';

const MetricasAdmisiones = () => {
  const [metricas, setMetricas] = useState({
    totalInscripciones: 0,
    inscripcionesMeta: 2000,
    tasaAceptacion: 0,
    ingresos: 0,
    ingresosMeta: 400000,
    proyeccionDias: 0,
    tasaAceptacionMeta: 45
  });
  
  const [distribucionProgramas, setDistribucionProgramas] = useState([]);
  const [tendenciaDiaria, setTendenciaDiaria] = useState([]);
  const [distribucionEstados, setDistribucionEstados] = useState([]);
  const [progresoData, setProgresoData] = useState({
    progresoSemanas: [],
    progresoReal: [],
    progresoMeta: []
  });
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({
    fecha: '30',
    programa: 'all',
    estado: 'all'
  });

  useEffect(() => {
    obtenerDatosMetricas();
  }, [filtros]);

  const obtenerDatosMetricas = async () => {
    try {
      setCargando(true);
      
      // Obtener métricas con filtros aplicados usando admisionesService
      const metricasData = await admisionesService.obtenerMetricasFiltradas(filtros);
      
      // Obtener distribución por programas
      const programasData = await admisionesService.obtenerDistribucionProgramas();
      
      // Obtener distribución por estados
      const estadosData = await admisionesService.obtenerDistribucionEstados();
      
      // Obtener datos para gráfico de progreso
      const progresoData = await admisionesService.obtenerEstadisticas();
      
      setMetricas({
        ...metricasData,
        inscripcionesMeta: metricasData.inscripcionesMeta || 2000,
        ingresosMeta: metricasData.ingresosMeta || 400000,
        tasaAceptacionMeta: metricasData.tasaAceptacionMeta || 45
      });
      
      setDistribucionProgramas(programasData);
      setDistribucionEstados(estadosData);
      setProgresoData(progresoData);
      setTendenciaDiaria(metricasData.tendenciaDiaria || []);
      
      setCargando(false);
    } catch (error) {
      console.error('Error obteniendo métricas:', error);
      setCargando(false);
      
      // En caso de error, mostrar datos de ejemplo
      const datosMetricas = {
        totalInscripciones: 1248,
        tasaAceptacion: 42.5,
        ingresos: 248750,
        proyeccionDias: 18,
        inscripcionesMeta: 2000,
        ingresosMeta: 400000,
        tasaAceptacionMeta: 45,
        tendenciaDiaria: [18, 22, 25, 20, 28, 32, 40, 35, 38, 42, 45, 38, 40, 42, 45, 48, 50, 52, 48, 45, 50, 52, 55, 50, 48, 52, 55, 58, 60, 62]
      };
      
      const datosProgramas = [
        { programa: 'Medicina', cantidad: 450 },
        { programa: 'Derecho', cantidad: 320 },
        { programa: 'Ingeniería', cantidad: 280 },
        { programa: 'Administración', cantidad: 150 },
        { programa: 'Otros', cantidad: 48 }
      ];
      
      const datosEstados = [
        { estado: 'Pendiente', cantidad: 248 },
        { estado: 'En revisión', cantidad: 180 },
        { estado: 'Aceptado', cantidad: 530 },
        { estado: 'Rechazado', cantidad: 290 }
      ];
      
      const datosProgreso = {
        progresoSemanas: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'],
        progresoReal: [120, 260, 450, 610, 780, 950, 1120, 1248],
        progresoMeta: [150, 300, 450, 600, 750, 900, 1050, 1200]
      };
      
      setMetricas(datosMetricas);
      setDistribucionProgramas(datosProgramas);
      setDistribucionEstados(datosEstados);
      setProgresoData(datosProgreso);
      setTendenciaDiaria(datosMetricas.tendenciaDiaria);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros({
      ...filtros,
      [name]: value
    });
  };

  // Calcular promedios para mostrar en las tarjetas
  const promedioDiario = tendenciaDiaria.length > 0 
    ? (tendenciaDiaria.reduce((a, b) => a + b, 0) / tendenciaDiaria.length).toFixed(1)
    : 0;

  const cambioSemanal = tendenciaDiaria.length > 7
    ? ((tendenciaDiaria[tendenciaDiaria.length - 1] - tendenciaDiaria[tendenciaDiaria.length - 8]) / tendenciaDiaria[tendenciaDiaria.length - 8] * 100).toFixed(1)
    : 0;

  if (cargando) {
    return <div className="cargando-metricas">Cargando métricas...</div>;
  }

  return (
    <div className="metricas-admisiones">
      <h1>Panel de Métricas - Admisiones</h1>
      
      {/* Filtros */}
      <div className="filtros-metricas">
        <div className="filtro-group">
          <label>Rango de Fechas:</label>
          <select name="fecha" value={filtros.fecha} onChange={handleFiltroChange}>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 3 meses</option>
            <option value="365">Último año</option>
            <option value="all">Todo el período</option>
          </select>
        </div>
        
        <div className="filtro-group">
          <label>Programa:</label>
          <select name="programa" value={filtros.programa} onChange={handleFiltroChange}>
            <option value="all">Todos los programas</option>
            {distribucionProgramas.map((prog, index) => (
              <option key={index} value={prog.programa}>
                {prog.programa}
              </option>
            ))}
          </select>
        </div>
        
        <div className="filtro-group">
          <label>Estado:</label>
          <select name="estado" value={filtros.estado} onChange={handleFiltroChange}>
            <option value="all">Todos los estados</option>
            {distribucionEstados.map((est, index) => (
              <option key={index} value={est.estado}>
                {est.estado}
              </option>
            ))}
          </select>
        </div>
        
        <button className="btn-aplicar-filtros" onClick={obtenerDatosMetricas}>
          Aplicar Filtros
        </button>
      </div>
      
      {/* Tarjetas de métricas */}
      <div className="metricas-cards">
        <div className="metrica-card">
          <div className="metrica-header">
            <h3>Total de Inscripciones</h3>
          </div>
          <div className="metrica-body">
            <div className="metrica-valor">{metricas.totalInscripciones.toLocaleString()}</div>
            <div className="metrica-label">Inscripciones realizadas</div>
            <div className="metrica-meta">
              <span className="meta-badge">Meta: {metricas.inscripcionesMeta.toLocaleString()}</span>
            </div>
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ width: `${Math.min((metricas.totalInscripciones / metricas.inscripcionesMeta) * 100, 100)}%` }}
              >
                {((metricas.totalInscripciones / metricas.inscripcionesMeta) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="metrica-tendencia">
              <span className={promedioDiario > 0 ? "tendencia-positiva" : "tendencia-negativa"}>
                {promedioDiario > 0 ? `+${promedioDiario} por día en promedio ↑` : `-${Math.abs(promedioDiario)} por día en promedio ↓`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="metrica-card">
          <div className="metrica-header">
            <h3>Tasa de Aceptación</h3>
          </div>
          <div className="metrica-body">
            <div className="metrica-valor">{metricas.tasaAceptacion}%</div>
            <div className="metrica-label">De inscripciones aceptadas</div>
            <div className="metrica-meta">
              <span className="meta-badge">Objetivo: {metricas.tasaAceptacionMeta}%</span>
            </div>
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ width: `${Math.min((metricas.tasaAceptacion / metricas.tasaAceptacionMeta) * 100, 100)}%` }}
              >
                {((metricas.tasaAceptacion / metricas.tasaAceptacionMeta) * 100).toFixed(1)}% del objetivo
              </div>
            </div>
            <div className="metrica-tendencia">
              <span className={cambioSemanal > 0 ? "tendencia-positiva" : "tendencia-negativa"}>
                {cambioSemanal > 0 ? `+${cambioSemanal}% desde la semana pasada ↑` : `${cambioSemanal}% desde la semana pasada ↓`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="metrica-card">
          <div className="metrica-header">
            <h3>Ingresos por Inscripciones</h3>
          </div>
          <div className="metrica-body">
            <div className="metrica-valor">${metricas.ingresos.toLocaleString()}</div>
            <div className="metrica-label">Recaudación total</div>
            <div className="metrica-meta">
              <span className="meta-badge">Meta: ${metricas.ingresosMeta.toLocaleString()}</span>
            </div>
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ width: `${Math.min((metricas.ingresos / metricas.ingresosMeta) * 100, 100)}%` }}
              >
                {((metricas.ingresos / metricas.ingresosMeta) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="metrica-tendencia">
              <span className={metricas.ingresos > 0 ? "tendencia-positiva" : "tendencia-negativa"}>
                {metricas.ingresos > 0 ? `+$${(metricas.ingresos / metricas.totalInscripciones).toFixed(0)} por inscripción ↑` : `Sin ingresos registrados`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="metrica-card">
          <div className="metrica-header">
            <h3>Proyección de Finalización</h3>
          </div>
          <div className="metrica-body">
            <div className="metrica-valor">{metricas.proyeccionDias}</div>
            <div className="metrica-label">Días para alcanzar la meta</div>
            <div className="metrica-meta">
              <span className="meta-badge">Tendencia actual</span>
            </div>
            <div className="progress-container">
              <div className="progress-bar" style={{ 
                width: `${Math.min((metricas.totalInscripciones / metricas.inscripcionesMeta) * 100, 100)}%`,
                backgroundColor: metricas.proyeccionDias <= 30 ? '#2ecc71' : metricas.proyeccionDias <= 60 ? '#f39c12' : '#e74c3c'
              }}>
                {metricas.totalInscripciones >= metricas.inscripcionesMeta ? 'Meta alcanzada' : 'En camino'}
              </div>
            </div>
            <div className="metrica-tendencia">
              <span className={metricas.proyeccionDias <= 30 ? "tendencia-positiva" : "tendencia-negativa"}>
                {metricas.proyeccionDias <= 30 ? 
                  `Meta alcanzable en ${metricas.proyeccionDias} días ↑` : 
                  `Se necesitan ${metricas.proyeccionDias} días más ↓`}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Sección de gráficos */}
      <div className="metricas-graficos">
        <h2>Visualizaciones de Datos</h2>
        
        <div className="graficos-container">
          <div className="grafico-card">
            <h4>Progreso de Inscripciones vs Meta</h4>
            <div className="grafico-contenido">
              {progresoData.progresoSemanas.length > 0 ? (
                <div className="grafico-barras">
                  {progresoData.progresoSemanas.map((semana, index) => (
                    <div key={index} className="barra-container">
                      <div className="barra-label">{semana}</div>
                      <div className="barras-comparativas">
                        <div 
                          className="barra-meta" 
                          style={{ height: `${(progresoData.progresoMeta[index] / Math.max(...progresoData.progresoMeta)) * 100}%` }}
                          title={`Meta: ${progresoData.progresoMeta[index]}`}
                        >
                          <span className="barra-valor">{progresoData.progresoMeta[index]}</span>
                        </div>
                        <div 
                          className="barra-real" 
                          style={{ height: `${(progresoData.progresoReal[index] / Math.max(...progresoData.progresoMeta)) * 100}%` }}
                          title={`Real: ${progresoData.progresoReal[index]}`}
                        >
                          <span className="barra-valor">{progresoData.progresoReal[index]}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grafico-placeholder">
                  <p>No hay datos de progreso disponibles</p>
                </div>
              )}
            </div>
          </div>
          
          <div className="grafico-card">
            <h4>Distribución por Programa</h4>
            <div className="distribucion-lista">
              {distribucionProgramas.map((item, index) => (
                <div key={index} className="distribucion-item">
                  <span className="distribucion-programa">{item.programa}</span>
                  <span className="distribucion-cantidad">{item.cantidad}</span>
                  <div className="distribucion-bar">
                    <div 
                      className="distribucion-bar-fill" 
                      style={{ width: `${metricas.totalInscripciones > 0 ? (item.cantidad / metricas.totalInscripciones) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="graficos-container">
          <div className="grafico-card">
            <h4>Tendencia Diaria de Inscripciones</h4>
            <div className="grafico-contenido">
              {tendenciaDiaria.length > 0 ? (
                <div className="grafico-lineas">
                  <div className="ejes">
                    <div className="eje-y">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="marca-y">
                          {Math.round(Math.max(...tendenciaDiaria) * (4 - i) / 4)}
                        </div>
                      ))}
                    </div>
                    <div className="contenedor-linea">
                      <div className="linea-tendencia">
                        {tendenciaDiaria.map((valor, index) => (
                          <div 
                            key={index} 
                            className="punto" 
                            style={{ 
                              left: `${(index / (tendenciaDiaria.length - 1)) * 100}%`,
                              bottom: `${(valor / Math.max(...tendenciaDiaria)) * 100}%`
                            }}
                            title={`Día ${index + 1}: ${valor} inscripciones`}
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="eje-x">
                    {tendenciaDiaria.map((_, index) => (
                      <div key={index} className="marca-x">
                        {index % 5 === 0 ? index + 1 : ''}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grafico-placeholder">
                  <p>No hay datos de tendencia diaria</p>
                </div>
              )}
            </div>
          </div>
          
          <div className="grafico-card">
            <h4>Comparativa por Estado</h4>
            <div className="distribucion-lista">
              {distribucionEstados.map((item, index) => (
                <div key={index} className="distribucion-item">
                  <span className="distribucion-programa">{item.estado}</span>
                  <span className="distribucion-cantidad">{item.cantidad}</span>
                  <div className="distribucion-bar">
                    <div 
                      className="distribucion-bar-fill" 
                      style={{ 
                        width: `${metricas.totalInscripciones > 0 ? (item.cantidad / metricas.totalInscripciones) * 100 : 0}%`,
                        backgroundColor: 
                          item.estado === 'Aceptado' ? '#2ecc71' :
                          item.estado === 'Pendiente' ? '#f39c12' :
                          item.estado === 'En revisión' ? '#3498db' : '#e74c3c'
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetricasAdmisiones;