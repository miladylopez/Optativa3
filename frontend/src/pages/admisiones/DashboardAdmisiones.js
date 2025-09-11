import React, { useState, useEffect } from 'react';
import { aspirantesService } from '../../services/api'; // Cambiado a aspirantesService

const DashboardAdmisiones = () => {
  const [aspirantes, setAspirantes] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarAspirantes();
  }, [filtroEstado]);

  const cargarAspirantes = async () => {
    try {
      setCargando(true);
      const response = await aspirantesService.obtenerTodos(); // Usar el servicio correcto
      
      // Filtrar localmente si hay un filtro seleccionado
      let aspirantesFiltrados = response.data;
      if (filtroEstado) {
        aspirantesFiltrados = response.data.filter(
          aspirante => aspirante.estadoInscripcion === filtroEstado
        );
      }
      
      setAspirantes(aspirantesFiltrados);
    } catch (err) {
      setError('Error cargando aspirantes: ' + (err.message || 'Error desconocido'));
      console.error('Error cargando aspirantes:', err);
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await aspirantesService.actualizar(id, { estadoInscripcion: nuevoEstado });
      cargarAspirantes(); // Recargar la lista
    } catch (error) {
      setError('Error actualizando estado: ' + (error.message || 'Error desconocido'));
    }
  };

  if (cargando) {
    return (
      <div>
        <div className="hero">
          <h1>Dashboard de Admisiones</h1>
          <p>Cargando aspirantes...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="hero">
        <h1>Dashboard de Admisiones</h1>
        <p>Gestión de aspirantes y revisión de documentación</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Lista de Aspirantes</h2>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ 
            backgroundColor: '#f8d7da', 
            color: '#721c24', 
            padding: '1rem', 
            borderRadius: '4px', 
            marginBottom: '1rem',
            border: '1px solid #f5c6cb'
          }}>
            {error}
          </div>
        )}

        <div className="form-group">
          <label>Filtrar por estado:</label>
          <select 
            className="form-control"
            value={filtroEstado} 
            onChange={(e) => setFiltroEstado(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="">Todos los estados</option>
            <option value="registro">Registro</option>
            <option value="documentacion">Documentación</option>
            <option value="pago">Pago</option>
            <option value="revision">Revisión</option>
            <option value="entrevista">Entrevista</option>
            <option value="aceptado">Aceptado</option>
            <option value="rechazado">Rechazado</option>
          </select>
        </div>

        {aspirantes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            {filtroEstado 
              ? `No hay aspirantes con estado "${filtroEstado}"`
              : 'No hay aspirantes registrados'
            }
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Documento</th>
                  <th>Programa</th>
                  <th>Estado</th>
                  <th>Fecha Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {aspirantes.map(aspirante => (
                  <tr key={aspirante._id || aspirante.id}>
                    <td>{aspirante.nombres} {aspirante.apellidos}</td>
                    <td>{aspirante.tipoDocumento} {aspirante.numeroDocumento}</td>
                    <td>{aspirante.programaInteres}</td>
                    <td>
                      <span className={`badge badge-${getBadgeClass(aspirante.estadoInscripcion)}`}>
                        {aspirante.estadoInscripcion}
                      </span>
                    </td>
                    <td>
                      {aspirante.fechaRegistro 
                        ? new Date(aspirante.fechaRegistro).toLocaleDateString()
                        : 'N/A'
                      }
                    </td>
                    <td>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.5rem', marginRight: '0.5rem' }}
                        onClick={() => console.log('Ver detalles:', aspirante)}
                      >
                        Ver
                      </button>
                      
                      {aspirante.estadoInscripcion === 'pago' && (
                        <button 
                          className="btn btn-success" 
                          style={{ padding: '0.5rem' }}
                          onClick={() => cambiarEstado(aspirante._id || aspirante.id, 'revision')}
                        >
                          Verificar Pago
                        </button>
                      )}
                      
                      {aspirante.estadoInscripcion === 'documentacion' && (
                        <button 
                          className="btn btn-warning" 
                          style={{ padding: '0.5rem', marginLeft: '0.5rem' }}
                          onClick={() => cambiarEstado(aspirante._id || aspirante.id, 'revision')}
                        >
                          Revisar Docs
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Función auxiliar para determinar la clase del badge según el estado
const getBadgeClass = (estado) => {
  switch (estado) {
    case 'aceptado': return 'success';
    case 'rechazado': return 'danger';
    case 'revision': return 'warning';
    case 'entrevista': return 'primary';
    case 'pago': return 'info';
    case 'documentacion': return 'secondary';
    case 'registro': return 'light';
    default: return 'primary';
  }
};

export default DashboardAdmisiones;