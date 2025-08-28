const express = require('express');
const router = express.Router();
const aspirantesController = require('../controllers/aspirantesController');
const { upload, handleUploadError } = require('../middleware/upload');

// Rutas para aspirantes
router.post('/', aspirantesController.crearAspirante);
router.get('/', aspirantesController.obtenerAspirantes);
router.get('/:id', aspirantesController.obtenerAspirante);
router.put('/:id', aspirantesController.actualizarAspirante);

// Ruta para subir documentos con manejo de errores
router.post('/:id/documentos', 
  upload.single('documento'),
  handleUploadError,
  aspirantesController.subirDocumento
);

module.exports = router;