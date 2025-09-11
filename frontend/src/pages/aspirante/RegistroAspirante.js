import React, { useState } from 'react';
import { aspirantesService } from '../../services/api';

const RegistroAspirante = () => {
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    tipoDocumento: 'CC',
    numeroDocumento: '',
    fechaNacimiento: '',
    genero: '',
    email: '',
    telefono: '',
    direccion: '',
    ciudad: '',
    programaInteres: '',
    nivelFormacion: ''
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    setCargando(true);

    try {
      const response = await aspirantesService.crear(formData);
      setMensaje('¡Registro exitoso! ' + response.message);
      
      // Limpiar formulario
      setFormData({
        nombres: '',
        apellidos: '',
        tipoDocumento: 'CC',
        numeroDocumento: '',
        fechaNacimiento: '',
        genero: '',
        email: '',
        telefono: '',
        direccion: '',
        ciudad: '',
        programaInteres: '',
        nivelFormacion: ''
      });
    } catch (err) {
      setError('Error: ' + (err.error || err.message || 'Error desconocido'));
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      <div className="hero">
        <h1>Registro de Aspirante</h1>
        <p>Completa tu información para iniciar el proceso de admisión</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Información Personal</h2>
        </div>
        
        {mensaje && (
          <div className="alert alert-success" style={{ 
            backgroundColor: '#d4edda', 
            color: '#155724', 
            padding: '1rem', 
            borderRadius: '4px', 
            marginBottom: '1rem',
            border: '1px solid #c3e6cb'
          }}>
            {mensaje}
          </div>
        )}
        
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

        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Nombres *</label>
                <input
                  type="text"
                  name="nombres"
                  className="form-control"
                  value={formData.nombres}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Apellidos *</label>
                <input
                  type="text"
                  name="apellidos"
                  className="form-control"
                  value={formData.apellidos}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Tipo de Documento *</label>
                <select
                  name="tipoDocumento"
                  className="form-control"
                  value={formData.tipoDocumento}
                  onChange={handleChange}
                  required
                >
                  <option value="CC">Cédula de Ciudadanía</option>
                  <option value="TI">Tarjeta de Identidad</option>
                  <option value="CE">Cédula de Extranjería</option>
                </select>
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Número de Documento *</label>
                <input
                  type="text"
                  name="numeroDocumento"
                  className="form-control"
                  value={formData.numeroDocumento}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* SECCIÓN AGREGADA: FECHA DE NACIMIENTO Y GÉNERO */}
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Fecha de Nacimiento *</label>
                <input
                  type="date"
                  name="fechaNacimiento"
                  className="form-control"
                  value={formData.fechaNacimiento}
                  onChange={handleChange}
                  required
                  max={new Date().toISOString().split('T')[0]} // No permitir fechas futuras
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Género *</label>
                <select
                  name="genero"
                  className="form-control"
                  value={formData.genero}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Teléfono *</label>
                <input
                  type="tel"
                  name="telefono"
                  className="form-control"
                  value={formData.telefono}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Dirección *</label>
            <input
              type="text"
              name="direccion"
              className="form-control"
              value={formData.direccion}
              onChange={handleChange}
              required
            />
          </div>

          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Ciudad *</label>
                <input
                  type="text"
                  name="ciudad"
                  className="form-control"
                  value={formData.ciudad}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Programa de Interés *</label>
                <select
                  name="programaInteres"
                  className="form-control"
                  value={formData.programaInteres}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="Ingeniería de Sistemas">Ingeniería de Sistemas</option>
                  <option value="Administración de Empresas">Administración de Empresas</option>
                  <option value="Derecho">Derecho</option>
                  <option value="Psicología">Psicología</option>
                  <option value="Medicina">Medicina</option>
                  <option value="Contaduría Pública">Contaduría Pública</option>
                  <option value="Arquitectura">Arquitectura</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Nivel de Formación *</label>
            <select
              name="nivelFormacion"
              className="form-control"
              value={formData.nivelFormacion}
              onChange={handleChange}
              required
            >
              <option value="">Seleccionar...</option>
              <option value="Bachiller">Bachiller</option>
              <option value="Técnico">Técnico</option>
              <option value="Tecnólogo">Tecnólogo</option>
              <option value="Profesional">Profesional</option>
              <option value="Especialización">Especialización</option>
              <option value="Maestría">Maestría</option>
              <option value="Doctorado">Doctorado</option>
            </select>
          </div>

          <button 
            type="submit" 
            className="btn"
            disabled={cargando}
            style={{ width: '100%', marginTop: '1rem' }}
          >
            {cargando ? 'Registrando...' : 'Completar Registro'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegistroAspirante;

import api from '../../services/api';
