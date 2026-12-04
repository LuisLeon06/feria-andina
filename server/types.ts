export type RolUsuario = 'cooperativa' | 'comprador';

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export type CategoriaProducto = 'Textiles' | 'Cerámica' | 'Alimentos';

export interface UsuarioAutenticado {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  cooperativaId: number | null;
  cooperativaNombre: string | null;
  telefono: string | null;
}

export interface CooperativaDto {
  id: number;
  nombre: string;
  localidad: string;
  descripcion: string;
  activa: boolean;
}

export interface ProductoDto {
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

export interface ItemPedidoDto {
  id: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoDto {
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
  items: ItemPedidoDto[];
}

export interface VentaPorProductoDto {
  productoId: number;
  productoNombre: string;
  unidadesVendidas: number;
  ingresosTotales: number;
}

export interface VentaPorMesDto {
  periodo: string;
  anio: number;
  mes: number;
  cantidadPedidos: number;
  ingresosTotales: number;
}

export interface ResumenVentasDto {
  cooperativaId: number;
  cooperativaNombre: string;
  totalRecaudado: number;
  totalPedidos: number;
  totalUnidadesVendidas: number;
  ventasPorProducto: VentaPorProductoDto[];
  ventasPorMes: VentaPorMesDto[];
}

export interface DetalleFaltaStock {
  productoId: number;
  nombre: string;
  cantidadSolicitada: number;
  stockDisponible: number;
}

export class ErrorHttpDominio extends Error {
  public readonly codigoHttp: number;
  public readonly codigoError: string;
  public readonly mensaje: string;
  public readonly detalles?: ReadonlyArray<DetalleFaltaStock | string>;

  constructor(
    codigoHttp: number,
    codigoError: string,
    mensaje: string,
    detalles?: ReadonlyArray<DetalleFaltaStock | string>
  ) {
    super(mensaje);
    this.name = 'ErrorHttpDominio';
    this.codigoHttp = codigoHttp;
    this.codigoError = codigoError;
    this.mensaje = mensaje;
    this.detalles = detalles;
  }
}
