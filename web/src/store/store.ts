import { configureStore } from '@reduxjs/toolkit';
import catalogoReducer from './catalogoSlice';

export function crearStoreCatalogo() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
    },
  });
}

export const store = crearStoreCatalogo();

export type AppStore = ReturnType<typeof crearStoreCatalogo>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
