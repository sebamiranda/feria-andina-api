import type { Producto } from './catalogoSlice';
import estilos from './TarjetaProducto.module.css';

const formatoPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

interface Props {
  producto: Producto;
}

export function TarjetaProducto({ producto }: Props) {
  const sinStock = producto.stock === 0;
  const idTitulo = `producto-${producto.id}`;

  return (
    <article className={estilos.tarjeta} aria-labelledby={idTitulo}>
      <h3 id={idTitulo} className={estilos.nombre}>
        {producto.nombre}
      </h3>
      <p className={estilos.precio}>{formatoPesos.format(producto.precio)}</p>
      <p className={sinStock ? estilos.sinStock : estilos.stock}>
        {sinStock ? 'Sin stock' : `${producto.stock} disponibles`}
      </p>
    </article>
  );
}
