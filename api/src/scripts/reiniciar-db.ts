// Deja la base SQLite persistente en su estado inicial.
// Uso: npm run db:reset (lee api/.env si existe).
const ruta = process.env.DB_PATH;

if (ruta === undefined || ruta === '') {
  console.error(
    'Definí DB_PATH en el entorno o en api/.env para reiniciar una base persistente.',
  );
  process.exit(1);
}

// db.ts lee DB_PATH al importarse; por eso el import va después de validarlo.
const { reiniciarDatos } = await import('../datos/semilla.js');

reiniciarDatos();
console.log(`Datos reiniciados en ${ruta}`);

export {};
