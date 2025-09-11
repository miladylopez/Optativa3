import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/api';
import './login.css';

const Login = () => {
  const [credenciales, setCredenciales] = useState({
    email: '',
    password: ''
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const handleChange = (e) => {
    setCredenciales({
      ...credenciales,
      [e.target.name]: e.target.value
    });
    setError(''); // Limpiar error al escribir
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    // Validaciones básicas
    if (!credenciales.email || !credenciales.password) {
      setError('Por favor complete todos los campos');
      setCargando(false);
      return;
    }

    if (!/\S+@\S+\.\S+/.test(credenciales.email)) {
      setError('Por favor ingrese un email válido');
      setCargando(false);
      return;
    }

    try {
      const resultado = await authService.login(credenciales);
      
      if (resultado.token) {
        // Redirigir según el rol del usuario
        const user = authService.getCurrentUser();
        if (user.rol === 'admin') {
          window.location.href = '/admisiones';
        } else {
          window.location.href = '/';
        }
      }
    } catch (error) {
      setError(error.message || 'Error al iniciar sesión. Verifique sus credenciales.');
    } finally {
      setCargando(false);
    }
  };

  // Función de demostración para el login
  const loginDemo = (rol) => {
    setCredenciales({
      email: `${rol}@unac.edu.co`,
      password: 'password123'
    });
    
    // Simular login exitoso después de un breve delay
    setCargando(true);
    setTimeout(() => {
      const userDemo = {
        id: '1',
        email: `${rol}@unac.edu.co`,
        rol: rol,
        nombre: `Usuario ${rol}`
      };
      
      localStorage.setItem('token', 'token_demo_' + rol);
      localStorage.setItem('user', JSON.stringify(userDemo));
      
      if (rol === 'admin') {
        window.location.href = '/admisiones';
      } else {
        window.location.href = '/';
      }
    }, 1500);
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-card">
        <div className="login-header">
          <div className="unac-logo-login">
            UN<span>AC</span>
          </div>
          <h1>Bienvenido de vuelta</h1>
          <p>Ingresa a tu cuenta para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <div className="input-with-icon">
              <i className="fas fa-envelope"></i>
              <input
                type="email"
                id="email"
                name="email"
                value={credenciales.email}
                onChange={handleChange}
                placeholder="usuario@unac.edu.co"
                disabled={cargando}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="input-with-icon">
              <i className="fas fa-lock"></i>
              <input
                type={mostrarPassword ? "text" : "password"}
                id="password"
                name="password"
                value={credenciales.password}
                onChange={handleChange}
                placeholder="Ingresa tu contraseña"
                disabled={cargando}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setMostrarPassword(!mostrarPassword)}
              >
                <i className={`fas ${mostrarPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          <div className="form-options">
            <label className="checkbox-container">
              <input type="checkbox" />
              <span className="checkmark"></span>
              Recordar mi cuenta
            </label>
            <a href="#forgot" className="forgot-password">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={cargando}
          >
            {cargando ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Iniciando sesión...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i>
                Iniciar sesión
              </>
            )}
          </button>
        </form>

        <div className="demo-section">
          <div className="divider">
            <span>Modo demostración</span>
          </div>
          
          <div className="demo-buttons">
            <button
              onClick={() => loginDemo('admin')}
              className="demo-button admin-demo"
              disabled={cargando}
            >
              <i className="fas fa-user-shield"></i>
              Acceso Admin
            </button>
            
            <button
              onClick={() => loginDemo('coordinador')}
              className="demo-button coordinator-demo"
              disabled={cargando}
            >
              <i className="fas fa-user-tie"></i>
              Acceso Coordinador
            </button>
            
            <button
              onClick={() => loginDemo('aspirante')}
              className="demo-button student-demo"
              disabled={cargando}
            >
              <i className="fas fa-user-graduate"></i>
              Acceso Aspirante
            </button>
          </div>
        </div>

        <div className="login-footer">
          <p>
            ¿No tienes una cuenta?{' '}
            <Link to="/registro" className="register-link">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>

      <div className="login-features">
        <div className="feature">
          <i className="fas fa-shield-alt"></i>
          <h3>Seguro</h3>
          <p>Protección avanzada de datos</p>
        </div>
        <div className="feature">
          <i className="fas fa-bolt"></i>
          <h3>Rápido</h3>
          <p>Acceso instantáneo al sistema</p>
        </div>
        <div className="feature">
          <i className="fas fa-graduation-cap"></i>
          <h3>Exclusivo</h3>
          <p>Para comunidad UNAC</p>
        </div>
      </div>
    </div>
  );
};

export default Login;