const mongoose = require('mongoose');

const DocumentoSchema = new mongoose.Schema({
  tipo: { type: String, required: true },
  nombreArchivo: { type: String, required: true },
  ruta: { type: String, required: true },
  estado: { type: String, enum: ['pendiente', 'aprobado', 'rechazado'], default: 'pendiente' },
  observaciones: String,
  fechaSubida: { type: Date, default: Date.now }
});

const AspiranteSchema = new mongoose.Schema({
  nombres: { type: String, required: true },
  apellidos: { type: String, required: true },
  tipoDocumento: { type: String, required: true, enum: ['CC', 'TI', 'CE'] },
  numeroDocumento: { type: String, required: true, unique: true },
  fechaNacimiento: { type: Date, required: true },
  genero: { type: String, enum: ['M', 'F', 'Otro'] },
  email: { type: String, required: true, unique: true },
  telefono: { type: String, required: true },
  direccion: { type: String, required: true },
  ciudad: { type: String, required: true },
  
  // CAMPO ACTUALIZADO: Cambiado de programaInteres a programa para consistencia
  programa: { 
    type: String, 
    required: true,
    enum: ['Medicina', 'Derecho', 'Ingeniería', 'Administración', 'Arquitectura', 'Psicología', 'Enfermería', 'Contaduría'] 
  },
  
  nivelFormacion: { type: String, required: true },
  documentos: [DocumentoSchema],
  
  // CAMPO ACTUALIZADO: Añadido montoInscripcion para cálculos de ingresos
  montoInscripcion: { 
    type: Number, 
    default: 200 // Valor por defecto, ajustable según necesidades
  },
  
  // CAMPO ACTUALIZADO: Cambiado de estadoPago a pagoCompleto para consistencia
  pagoCompleto: { 
    type: Boolean, 
    default: false 
  },
  
  comprobantePago: String,
  
  // CAMPO ACTUALIZADO: Simplificado y renombrado para consistencia
  estado: { 
    type: String, 
    enum: ['pendiente', 'revision', 'entrevista_agendada', 'aceptado', 'rechazado'], 
    default: 'pendiente' 
  },
  
  // Campos originales mantenidos pero puedes considerar si son necesarios
  estadoInscripcion: { 
    type: String, 
    enum: ['registro', 'documentacion', 'pago', 'revision', 'entrevista', 'aceptado', 'rechazado'], 
    default: 'registro' 
  },
  
  fechaRegistro: { type: Date, default: Date.now },
  fechaActualizacion: { type: Date, default: Date.now },
  observacionesAdmisiones: String,
  resultadoEntrevista: String,
  calificacionEntrevista: Number
});

// Middleware para actualizar fechaActualizacion antes de guardar
AspiranteSchema.pre('save', function(next) {
  this.fechaActualizacion = Date.now();
  next();
});

module.exports = mongoose.model('Aspirante', AspiranteSchema);