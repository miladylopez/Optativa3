const Aspirante = require('../models/Aspirante');

// Crear nuevo aspirante
exports.crearAspirante = async (req, res) => {
  try {
    const aspirante = new Aspirante(req.body);
    await aspirante.save();
    res.status(201).json({ success: true, data: aspirante });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Obtener todos los aspirantes
exports.obtenerAspirantes = async (req, res) => {
  try {
    const aspirantes = await Aspirante.find().sort({ fechaRegistro: -1 });
    res.status(200).json({ success: true, data: aspirantes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Obtener un aspirante por ID
exports.obtenerAspirante = async (req, res) => {
  try {
    const aspirante = await Aspirante.findById(req.params.id);
    if (!aspirante) {
      return res.status(404).json({ success: false, error: 'Aspirante no encontrado' });
    }
    res.status(200).json({ success: true, data: aspirante });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Actualizar aspirante
exports.actualizarAspirante = async (req, res) => {
  try {
    const aspirante = await Aspirante.findByIdAndUpdate(
      req.params.id, 
      { ...req.body, fechaActualizacion: Date.now() }, 
      { new: true, runValidators: true }
    );
    
    if (!aspirante) {
      return res.status(404).json({ success: false, error: 'Aspirante no encontrado' });
    }
    
    res.status(200).json({ success: true, data: aspirante });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Subir documento - VERSIÓN COMPLETA
exports.subirDocumento = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No se ha subido ningún archivo'
      });
    }

    const { id } = req.params;
    const { tipo, observaciones } = req.body;

    // Buscar el aspirante
    const aspirante = await Aspirante.findById(id);
    if (!aspirante) {
      // Eliminar el archivo subido si el aspirante no existe
      if (req.file.path) {
        const fs = require('fs');
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      }
      return res.status(404).json({
        success: false,
        error: 'Aspirante no encontrado'
      });
    }

    // Agregar el documento al aspirante
    aspirante.documentos.push({
      tipo: tipo || 'general',
      nombreArchivo: req.file.originalname,
      ruta: req.file.path,
      observaciones: observaciones || ''
    });

    // Actualizar estado si es el primer documento
    if (aspirante.estadoInscripcion === 'registro') {
      aspirante.estadoInscripcion = 'documentacion';
    }

    aspirante.fechaActualizacion = Date.now();
    await aspirante.save();

    res.status(200).json({
      success: true,
      message: 'Documento subido exitosamente',
      data: {
        documento: aspirante.documentos[aspirante.documentos.length - 1],
        aspirante: {
          id: aspirante._id,
          nombres: aspirante.nombres,
          apellidos: aspirante.apellidos,
          estadoInscripcion: aspirante.estadoInscripcion
        }
      }
    });

  } catch (error) {
    // Eliminar el archivo en caso de error
    if (req.file && req.file.path) {
      const fs = require('fs');
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};