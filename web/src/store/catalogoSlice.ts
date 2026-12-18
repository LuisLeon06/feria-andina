import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export interface ProductoCatalogo {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
  unidad: string;
  imagenUrl: string;
}

export interface RespuestaProductosPaginados {
  items: ProductoCatalogo[];
  pagina: number;
  porPagina: number;
  total: number;
}

export interface ParametrosCargarCatalogo {
  cooperativaId: number;
  pagina?: number;
}

export interface EstadoCatalogo {
  items: ProductoCatalogo[];
  pagina: number;
  porPagina: number;
  total: number;
  estado: 'inactivo' | 'cargando' | 'exito' | 'error';
  error: string | null;
}

const ESTADO_INICIAL: EstadoCatalogo = {
  items: [],
  pagina: 1,
  porPagina: 20,
  total: 0,
  estado: 'inactivo',
  error: null,
};

/**
 * Thunk asíncrono que consulta GET /productos filtrado por cooperativa y paginado de a 20.
 */
export const cargarCatalogo = createAsyncThunk<
  RespuestaProductosPaginados,
  ParametrosCargarCatalogo,
  { rejectValue: string }
>('catalogo/cargarCatalogo', async ({ cooperativaId, pagina = 1 }, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams({
      cooperativaId: String(cooperativaId),
      pagina: String(pagina),
    });
    const respuesta = await fetch(`/productos?${params.toString()}`);

    if (!respuesta.ok) {
      let mensaje = `Error HTTP ${respuesta.status}`;
      try {
        const cuerpo = (await respuesta.json()) as { error?: string; mensaje?: string };
        mensaje = cuerpo.error ?? cuerpo.mensaje ?? mensaje;
      } catch {
        // Mantiene mensaje por defecto si el cuerpo no es JSON
      }
      return rejectWithValue(mensaje);
    }

    const datos = (await respuesta.json()) as RespuestaProductosPaginados;
    return datos;
  } catch {
    return rejectWithValue('No se pudo conectar con el servidor para cargar el catálogo.');
  }
});

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: ESTADO_INICIAL,
  reducers: {
    limpiarCatalogo(state) {
      state.items = [];
      state.pagina = 1;
      state.total = 0;
      state.estado = 'inactivo';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.items = action.payload.items;
        state.pagina = action.payload.pagina;
        state.porPagina = action.payload.porPagina;
        state.total = action.payload.total;
        state.error = null;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = 'error';
        state.error = action.payload ?? 'Ocurrió un error al cargar el catálogo.';
      });
  },
});

export const { limpiarCatalogo } = catalogoSlice.actions;
export default catalogoSlice.reducer;
