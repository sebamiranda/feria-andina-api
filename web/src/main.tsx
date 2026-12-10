import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { Catalogo } from './features/catalogo/Catalogo';
import { store } from './store';
import './estilos.css';

const contenedor = document.getElementById('app');

if (contenedor) {
  createRoot(contenedor).render(
    <StrictMode>
      <Provider store={store}>
        <Catalogo cooperativaId={1} />
      </Provider>
    </StrictMode>,
  );
}
