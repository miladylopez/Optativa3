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
  programaInteres: { type: String, required: true },
  nivelFormacion: { type: String, required: true },
  documentos: [DocumentoSchema],
  estadoPago: { type: String, enum: ['pendiente', 'completado', 'verificado'], default: 'pendiente' },
  comprobantePago: String,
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

module.exports = mongoose.model('Aspirante', AspiranteSchema);