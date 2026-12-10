import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import estilos from './Catalogo.module.css';
import { TarjetaProducto } from './TarjetaProducto';
import { cargarCatalogo } from './catalogoSlice';

interface Props {
  cooperativaId: number;
}

export function Catalogo({ cooperativaId }: Props) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId }));
  }, [dispatch, cooperativaId]);

  if (estado === 'inicial' || estado === 'cargando') {
    return (
      <p className={estilos.mensaje} role="status">
        Cargando catálogo…
      </p>
    );
  }

  if (estado === 'error') {
    return (
      <p className={estilos.error} role="alert">
        {error}
      </p>
    );
  }

  if (productos.length === 0) {
    return <p className={estilos.mensaje}>No hay productos disponibles.</p>;
  }

  return (
    <section aria-label="Catálogo de productos">
      <ul className={estilos.grilla}>
        {productos.map((producto) => (
          <li key={producto.id}>
            <TarjetaProducto producto={producto} />
          </li>
        ))}
      </ul>
    </section>
  );
}
