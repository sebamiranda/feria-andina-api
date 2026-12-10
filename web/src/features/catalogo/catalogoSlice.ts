import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export type EstadoCarga = 'inicial' | 'cargando' | 'exito' | 'error';

export interface CatalogoState {
  productos: Producto[];
  estado: EstadoCarga;
  error: string | null;
}

const estadoInicial: CatalogoState = {
  productos: [],
  estado: 'inicial',
  error: null,
};

const URL_API = import.meta.env.VITE_API_URL ?? '';

export const cargarCatalogo = createAsyncThunk<
  Producto[],
  { cooperativaId: number; pagina?: number },
  { rejectValue: string }
>('catalogo/cargar', async ({ cooperativaId, pagina = 1 }, { rejectWithValue }) => {
  try {
    const url = `${URL_API}/productos?cooperativaId=${cooperativaId}&pagina=${pagina}`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      const cuerpo = (await respuesta.json().catch(() => ({}))) as { error?: string };
      return rejectWithValue(cuerpo.error ?? 'No se pudo cargar el catálogo');
    }

    return (await respuesta.json()) as Producto[];
  } catch {
    return rejectWithValue('No se pudo conectar con la API');
  }
});

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (constructor) => {
    constructor
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.productos = action.payload;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = 'error';
        state.productos = [];
        state.error = action.payload ?? 'Error desconocido al cargar el catálogo';
      });
  },
});

export default catalogoSlice.reducer;
