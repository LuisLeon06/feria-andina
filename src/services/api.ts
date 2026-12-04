import {
  Cooperativa,
  DetalleErrorStock,
  EntradaFormularioProducto,
  EstadoPedido,
  Pedido,
  Producto,
  ResumenVentas,
  SesionActiva,
} from '../types/dominio';

export class ErrorClienteApi extends Error {
  public readonly codigoHttp: number;
  public readonly codigoError: string;
  public readonly mensaje: string;
  public readonly detalles: ReadonlyArray<DetalleErrorStock | string>;

  constructor(
    codigoHttp: number,
    codigoError: string,
    mensaje: string,
    detalles: ReadonlyArray<DetalleErrorStock | string> = []
  ) {
    super(mensaje);
    this.name = 'ErrorClienteApi';
    this.codigoHttp = codigoHttp;
    this.codigoError = codigoError;
    this.mensaje = mensaje;
    this.detalles = detalles;
  }
}

interface CuerpoErrorApi {
  error?: string;
  mensaje?: string;
  detalles?: ReadonlyArray<DetalleErrorStock | string>;
}

async function peticionJson<T>(
  ruta: string,
  opciones: RequestInit = {},
  token?: string | null
): Promise<T> {
  const encabezados = new Headers(opciones.headers);
  if (opciones.body && !encabezados.has('Content-Type')) {
    encabezados.set('Content-Type', 'application/json');
  }
  if (token) {
    encabezados.set('Authorization', `Bearer ${token}`);
  }

  const respuesta = await fetch(ruta, {
    ...opciones,
    headers: encabezados,
  });

  if (!respuesta.ok) {
    let cuerpoError: CuerpoErrorApi = {};
    try {
      cuerpoError = (await respuesta.json()) as CuerpoErrorApi;
    } catch {
      cuerpoError = {};
    }
    throw new ErrorClienteApi(
      respuesta.status,
      cuerpoError.error ?? 'ERROR_API',
      cuerpoError.mensaje ?? `Error HTTP ${respuesta.status}`,
      cuerpoError.detalles ?? []
    );
  }

  return (await respuesta.json()) as T;
}

export function iniciarSesionApi(email: string, password: string): Promise<SesionActiva> {
  return peticionJson<SesionActiva>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function obtenerCooperativasApi(): Promise<Cooperativa[]> {
  return peticionJson<Cooperativa[]>('/api/cooperativas');
}

export function obtenerProductosApi(filtros?: {
  cooperativaId?: number | null;
  categoria?: string;
}): Promise<Producto[]> {
  const params = new URLSearchParams();
  if (filtros?.cooperativaId) {
    params.set('cooperativaId', String(filtros.cooperativaId));
  }
  if (filtros?.categoria && filtros.categoria !== 'Todas') {
    params.set('categoria', filtros.categoria);
  }
  const sufijo = params.toString() ? `?${params.toString()}` : '';
  return peticionJson<Producto[]>(`/api/productos${sufijo}`);
}

export function crearProductoApi(
  token: string,
  datos: EntradaFormularioProducto
): Promise<Producto> {
  return peticionJson<Producto>(
    '/api/productos',
    {
      method: 'POST',
      body: JSON.stringify(datos),
    },
    token
  );
}

export function actualizarProductoApi(
  token: string,
  productoId: number,
  datos: EntradaFormularioProducto
): Promise<Producto> {
  return peticionJson<Producto>(
    `/api/productos/${productoId}`,
    {
      method: 'PUT',
      body: JSON.stringify(datos),
    },
    token
  );
}

export function eliminarProductoApi(
  token: string,
  productoId: number
): Promise<{ mensaje: string }> {
  return peticionJson<{ mensaje: string }>(
    `/api/productos/${productoId}`,
    {
      method: 'DELETE',
    },
    token
  );
}

export function crearPedidoApi(
  token: string,
  datos: {
    cooperativaId: number;
    compradorContacto: string;
    items: Array<{ productoId: number; cantidad: number }>;
  }
): Promise<Pedido> {
  return peticionJson<Pedido>(
    '/api/pedidos',
    {
      method: 'POST',
      body: JSON.stringify(datos),
    },
    token
  );
}

export function obtenerPedidosApi(token: string): Promise<Pedido[]> {
  return peticionJson<Pedido[]>('/api/pedidos', { method: 'GET' }, token);
}

export function cambiarEstadoPedidoApi(
  token: string,
  pedidoId: number,
  estado: EstadoPedido
): Promise<Pedido> {
  return peticionJson<Pedido>(
    `/api/pedidos/${pedidoId}/estado`,
    {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    },
    token
  );
}

export function obtenerResumenVentasApi(token: string): Promise<ResumenVentas> {
  return peticionJson<ResumenVentas>('/api/ventas/resumen', { method: 'GET' }, token);
}
