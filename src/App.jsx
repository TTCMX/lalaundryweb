import { Analytics } from '@vercel/analytics/react';
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Inicio from './pages/Inicio.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Academy from './pages/Academy.jsx';
import Cobertura from './pages/Cobertura.jsx';
import Agendar from './pages/Agendar.jsx';
import Membresia from './pages/Membresia.jsx';
import MembresiaGracias from './pages/MembresiaGracias.jsx';
import AgendarConfirmacion from './pages/AgendarConfirmacion.jsx';
import TarjetaRegalo from './pages/TarjetaRegalo.jsx';
import Terminos from './pages/Terminos.jsx';
// La bandeja del chat es una página interna de una persona: se baja aparte
// para no pesarle a los visitantes del sitio.
const Inbox = lazy(() => import('./pages/Inbox.jsx'));

export default function App() {
  return (
    <Layout>
      {/* Dentro del Layout y no afuera: si una página truena, el encabezado y
          el pie siguen en pie y el cliente puede irse a otra parte del sitio
          en vez de quedarse frente a una pantalla vacía. */}
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/cobertura" element={<Cobertura />} />
          <Route path="/membresia" element={<Membresia />} />
          <Route path="/membresia/gracias" element={<MembresiaGracias />} />
          <Route path="/agendar" element={<Agendar />} />
          <Route path="/agendar/confirmacion" element={<AgendarConfirmacion />} />
          {/* Producto pausado: la ruta se queda en pie con el aviso, porque
              la URL está indexada y compartida. Ver la página. */}
          <Route path="/tarjeta-regalo" element={<TarjetaRegalo />} />
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/inbox" element={<Suspense fallback={null}><Inbox /></Suspense>} />
        </Routes>
      </ErrorBoundary>
      <Analytics />
    </Layout>
  );
}
