// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Acceso denegado. No hay token proporcionado.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto_desarrollo');
    const usuario = await Usuario.findById(decoded.id).select('-password');
    
    if (!usuario) {
      return res.status(401).json({ message: 'Token no válido.' });
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token no válido.' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {
      if (req.usuario.rol !== 'admin') {
        return res.status(403).json({ message: 'Acceso denegado. Se requieren privilegios de administrador.' });
      }
      next();
    });
  } catch (error) {
    res.status(403).json({ message: 'Acceso denegado.' });
  }
};

module.exports = { auth, adminAuth };