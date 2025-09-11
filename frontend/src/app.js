import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import RegistroAspirante from './pages/aspirante/RegistroAspirante';
import DashboardAdmisiones from './pages/admisiones/DashboardAdmisiones';
import Login from './pages/Login';
import MetricasAdmisiones from './pages/admisiones/MetricasAdmisiones';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Header estilo UNAC */}
        <header className="unac-header">
          <nav className="unac-nav">
            <div className="unac-logo">
              UN<span>AC</span>
            </div>
            <ul className="nav-links">
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/registro">Registro</Link></li>
              <li><Link to="/admisiones">Admisiones</Link></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </nav>
        </header>

        <main className="container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/registro" element={<RegistroAspirante />} />
            <Route path="/admisiones" element={<DashboardAdmisiones />} />
            <Route path="/admisiones/metricas" element={<MetricasAdmisiones />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

// Componente de página de inicio separado
const HomePage = () => {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Dale vida a tus sueños</h1>
          <p className="hero-subtitle">SISTEMA INTEGRAL DE ADMISIONES UNAC</p>
          <p className="hero-description">
            Bienvenido al sistema de gestión de admisiones de la Universidad UNAC. 
            Accede a las diferentes áreas según tu perfil.
          </p>
        </div>
      </section>

      {/* Cards de Navegación */}
      <section className="navigation-cards">
        <h2>Accesos Directos</h2>
        <div className="cards-container">
          
          {/* Card Aspirante */}
          <div className="nav-card">
            <div className="card-icon aspirante">
              <i className="fas fa-user-graduate"></i>
            </div>
            <div className="card-content">
              <h3>Aspirante</h3>
              <p>Registro de postulación y documentación</p>
              <ul className="card-features">
                <li>Formulario de inscripción</li>
                <li>Carga de documentos</li>
                <li>Seguimiento de estado</li>
              </ul>
              <Link to="/registro" className="btn btn-primary">
                Acceder como Aspirante
              </Link>
            </div>
          </div>

          {/* Card Admisiones */}
          <div className="nav-card">
            <div className="card-icon admisiones">
              <i className="fas fa-clipboard-check"></i>
            </div>
            <div className="card-content">
              <h3>Departamento de Admisiones</h3>
              <p>Gestión de postulaciones y revisión</p>
              <ul className="card-features">
                <li>Revisión de documentos</li>
                <li>Gestión de aspirantes</li>
                <li>Panel de métricas</li>
              </ul>
              <div className="card-buttons">
                <Link to="/admisiones" className="btn btn-secondary">
                  Dashboard
                </Link>
                <Link to="/admisiones/metricas" className="btn btn-outline">
                  Ver Métricas
                </Link>
              </div>
            </div>
          </div>

          {/* Card Coordinación */}
          <div className="nav-card">
            <div className="card-icon coordinacion">
              <i className="fas fa-chalkboard-teacher"></i>
            </div>
            <div className="card-content">
              <h3>Coordinación Académica</h3>
              <p>Gestión de entrevistas y evaluación</p>
              <ul className="card-features">
                <li>Programación de entrevistas</li>
                <li>Evaluación de candidatos</li>
                <li>Decisión de admisión</li>
              </ul>
              <button className="btn btn-tertiary" disabled>
                Próximamente
              </button>
            </div>
          </div>

          {/* Card Login */}
          <div className="nav-card">
            <div className="card-icon login">
              <i className="fas fa-key"></i>
            </div>
            <div className="card-content">
              <h3>Acceso Seguro</h3>
              <p>Acceso al sistema para personal autorizado</p>
              <ul className="card-features">
                <li>Autenticación segura</li>
                <li>Gestión de usuarios</li>
                <li>Control de acceso</li>
              </ul>
              <Link to="/login" className="btn btn-primary">
                Iniciar Sesión
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Información adicional */}
      <section className="additional-info">
        <div className="info-row">
          <div className="info-card">
            <i className="fas fa-calendar-alt"></i>
            <h4>Proceso Continuo</h4>
            <p>Admisiones abiertas durante todo el año</p>
          </div>
          <div className="info-card">
            <i className="fas fa-graduation-cap"></i>
            <h4>+20 Programas</h4>
            <p>Amplia variedad de carreras profesionales</p>
          </div>
          <div className="info-card">
            <i className="fas fa-users"></i>
            <h4>Comunidad Activa</h4>
            <p>Únete a nuestra comunidad de más de 10,000 estudiantes</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default App;