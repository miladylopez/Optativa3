const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const admisionesRoutes = require('./routes/admisiones'); 


dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/unac_inscripcion', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

mongoose.connection.on('connected', () => {
  console.log('✅ Conectado a MongoDB correctamente');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Error de conexión a MongoDB:', err);
});

// Rutas básicas temporales
app.use('/api/aspirantes', require('./routes/aspirantes'));
app.use('/api/admisiones', require('./routes/admisiones'));
app.use('/api/coordinadores', require('./routes/coordinadores'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admisiones', admisionesRoutes);

// Ruta de prueba
app.get('/api/test', (req, res) => {
  res.json({ message: '✅ API funcionando correctamente' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
});