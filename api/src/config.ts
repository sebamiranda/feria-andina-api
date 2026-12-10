// Configuración de la pasarela de pagos. La clave se lee de una variable de
// entorno: nunca se versiona una credencial real.
export const CONFIG_PAGOS = {
  urlPasarela: process.env.PAGOS_URL ?? 'https://pagos.feria-andina.example/api',
  clave: process.env.PAGOS_CLAVE,
};
