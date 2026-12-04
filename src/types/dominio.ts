export type RolUsuario = 'cooperativa' | 'comprador';

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export type CategoriaProducto = 'Textiles' | 'Cerámica' | 'Alimentos';

export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  cooperativaId: number | null;
  cooperativaNombre: string | null;
  telefono: string | null;
}

export interface SesionActiva {
  token: string;
  usuario: UsuarioSesion;
}

export interface Cooperativa {
  id: number;
  nombre: string;
  localidad: string;
  descripcion: string;
  activa: boolean;
}

export interface Producto {
  id: number;
  cooperativaId: number;
  cooperativaNombre: string;
  localidad: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  unidad: string;
  imagenUrl: string;
  precio: number;
  stockDisponible: number;
}

export interface EntradaFormularioProducto {
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  unidad: string;
  imagenUrl: string;
  precio: number;
  stockDisponible: number;
}

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface ItemPedido {
  id: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  cooperativaNombre: string;
  compradorId: number;
  compradorNombre: string;
  compradorContacto: string;
  estado: EstadoPedido;
  total: number;
  creadoEn: string;
  actualizadoEn: string;
  items: ItemPedido[];
}

export interface VentaPorProducto {
  productoId: number;
  productoNombre: string;
  unidadesVendidas: number;
  ingresosTotales: number;
}

export interface VentaPorMes {
  periodo: string;
  anio: number;
  mes: number;
  cantidadPedidos: number;
  ingresosTotales: number;
}

export interface ResumenVentas {
  cooperativaId: number;
  cooperativaNombre: string;
  totalRecaudado: number;
  totalPedidos: number;
  totalUnidadesVendidas: number;
  ventasPorProducto: VentaPorProducto[];
  ventasPorMes: VentaPorMes[];
}

export interface DetalleErrorStock {
  productoId: number;
  nombre: string;
  cantidadSolicitada: number;
  stockDisponible: number;
}
