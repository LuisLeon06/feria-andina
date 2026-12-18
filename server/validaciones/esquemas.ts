import {
  CategoriaProducto,
  ErrorHttpDominio,
  EstadoPedido,
} from '../types.ts';

const CATEGORIAS_VALIDAS: ReadonlyArray<CategoriaProducto> = [
  'Textiles',
  'Cerámica',
  'Alimentos',
];

const ESTADOS_VALIDOS: ReadonlyArray<EstadoPedido> = [
  'recibido',
  'preparado',
  'entregado',
];

const TRANSICIONES_PERMITIDAS: Record<EstadoPedido, EstadoPedido | null> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function esTransicionEstadoValida(
  estadoActual: EstadoPedido,
  nuevoEstado: EstadoPedido
): boolean {
  return TRANSICIONES_PERMITIDAS[estadoActual] === nuevoEstado;
}

export function validarIdEnteroPositivo(valor: string | undefined, nombreCampo: string): number {
  const numero = Number(valor);
  if (!valor || !Number.isInteger(numero) || numero <= 0) {
    throw new ErrorHttpDominio(
      400,
      'ID_INVALIDO',
      `El parámetro ${nombreCampo} debe ser un número entero positivo.`
    );
  }
  return numero;
}

export interface EntradaLogin {
  email: string;
  password: string;
}

export function validarCredencialesLogin(body: unknown): EntradaLogin {
  if (!esObjetoPlano(body)) {
    throw new ErrorHttpDominio(400, 'DATOS_INVALIDOS', 'El cuerpo de la petición es inválido.');
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !email.includes('@') || password.length === 0) {
    throw new ErrorHttpDominio(
      400,
      'CREDENCIALES_INCOMPLETAS',
      'Debés ingresar un correo electrónico válido y una contraseña.'
    );
  }

  return { email, password };
}

export interface EntradaProducto {
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  unidad: string;
  imagenUrl: string;
  precio: number;
  stockDisponible: number;
}

const PRECIO_MAXIMO_NUMERIC_12_2 = 9_999_999_999.99;
const STOCK_MAXIMO_INT4 = 2_147_483_647;

export function validarEntradaProducto(body: unknown): EntradaProducto {
  if (!esObjetoPlano(body)) {
    throw new ErrorHttpDominio(400, 'DATOS_INVALIDOS', 'Formato de producto inválido.');
  }

  const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
  const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
  const categoriaRaw = typeof body.categoria === 'string' ? body.categoria.trim() : 'Textiles';
  const unidad = typeof body.unidad === 'string' && body.unidad.trim() ? body.unidad.trim() : 'pieza';
  const imagenUrl = typeof body.imagenUrl === 'string' ? body.imagenUrl.trim() : '';
  const precio = Number(body.precio);
  const stockDisponible = Number(body.stockDisponible);

  const errores: string[] = [];

  if (nombre.length < 2 || nombre.length > 150) {
    errores.push('El nombre del producto debe tener entre 2 y 150 caracteres.');
  }
  if (!CATEGORIAS_VALIDAS.includes(categoriaRaw as CategoriaProducto)) {
    errores.push('La categoría debe ser Textiles, Cerámica o Alimentos.');
  }
  if (!Number.isFinite(precio) || precio < 0 || precio > PRECIO_MAXIMO_NUMERIC_12_2) {
    errores.push('El precio debe ser un número entre 0 y 9.999.999.999,99.');
  }
  if (
    !Number.isInteger(stockDisponible) ||
    stockDisponible < 0 ||
    stockDisponible > STOCK_MAXIMO_INT4
  ) {
    errores.push('El stock disponible debe ser un entero entre 0 y 2.147.483.647.');
  }

  if (errores.length > 0) {
    throw new ErrorHttpDominio(400, 'PRODUCTO_INVALIDO', errores[0], errores);
  }

  return {
    nombre,
    descripcion,
    categoria: categoriaRaw as CategoriaProducto,
    unidad,
    imagenUrl,
    precio,
    stockDisponible,
  };
}

export interface ItemEntradaPedido {
  productoId: number;
  cantidad: number;
}

export interface EntradaCrearPedido {
  cooperativaId: number;
  compradorContacto: string;
  items: ItemEntradaPedido[];
}

export function validarEntradaPedido(body: unknown): EntradaCrearPedido {
  if (!esObjetoPlano(body)) {
    throw new ErrorHttpDominio(400, 'PEDIDO_INVALIDO', 'El cuerpo del pedido es inválido.');
  }

  const cooperativaId = Number(body.cooperativaId);
  const compradorContacto =
    typeof body.compradorContacto === 'string' ? body.compradorContacto.trim() : '';

  if (!Number.isInteger(cooperativaId) || cooperativaId <= 0) {
    throw new ErrorHttpDominio(
      400,
      'PEDIDO_INVALIDO',
      'Debés indicar una cooperativa válida para el pedido.'
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new ErrorHttpDominio(
      400,
      'PEDIDO_INVALIDO',
      'El pedido debe incluir al menos un producto.'
    );
  }

  const productosVistos = new Set<number>();
  const itemsValidados: ItemEntradaPedido[] = [];

  for (const itemRaw of body.items) {
    if (!esObjetoPlano(itemRaw)) {
      throw new ErrorHttpDominio(400, 'PEDIDO_INVALIDO', 'Formato de ítem inválido.');
    }
    const productoId = Number(itemRaw.productoId);
    const cantidad = Number(itemRaw.cantidad);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      throw new ErrorHttpDominio(400, 'PEDIDO_INVALIDO', 'Identificador de producto inválido.');
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new ErrorHttpDominio(
        400,
        'PEDIDO_INVALIDO',
        'La cantidad de cada producto debe ser un entero mayor a 0.'
      );
    }
    if (productosVistos.has(productoId)) {
      throw new ErrorHttpDominio(
        400,
        'PEDIDO_INVALIDO',
        'No se permiten productos repetidos en el mismo pedido; sumá sus cantidades.'
      );
    }
    productosVistos.add(productoId);
    itemsValidados.push({ productoId, cantidad });
  }

  return {
    cooperativaId,
    compradorContacto,
    items: itemsValidados,
  };
}

export type ResultadoConsultaCatalogo =
  | { valido: true; cooperativaId: number; pagina: number }
  | { valido: false; error: string };

/**
 * Valida los parámetros de consulta de GET /productos (cooperativaId obligatorio y pagina opcional).
 */
export function validarConsultaCatalogoPaginado(
  query: Record<string, unknown>
): ResultadoConsultaCatalogo {
  const coopRaw = typeof query.cooperativaId === 'string' ? query.cooperativaId.trim() : '';
  const cooperativaId = Number(coopRaw);
  if (!coopRaw || !Number.isInteger(cooperativaId) || cooperativaId <= 0) {
    return {
      valido: false,
      error: 'El parámetro cooperativaId es obligatorio y debe ser un entero positivo.',
    };
  }

  let pagina = 1;
  if (query.pagina !== undefined) {
    const paginaRaw = typeof query.pagina === 'string' ? query.pagina.trim() : '';
    const paginaNum = Number(paginaRaw);
    if (!paginaRaw || !Number.isInteger(paginaNum) || paginaNum <= 0) {
      return {
        valido: false,
        error: 'El parámetro pagina debe ser un entero positivo.',
      };
    }
    pagina = paginaNum;
  }

  return { valido: true, cooperativaId, pagina };
}

export function validarEntradaCambioEstado(body: unknown): EstadoPedido {
  if (!esObjetoPlano(body) || typeof body.estado !== 'string') {
    throw new ErrorHttpDominio(
      400,
      'ESTADO_INVALIDO',
      'Debés especificar el nuevo estado del pedido.'
    );
  }
  const estado = body.estado.trim() as EstadoPedido;
  if (!ESTADOS_VALIDOS.includes(estado)) {
    throw new ErrorHttpDominio(
      400,
      'ESTADO_INVALIDO',
      'El estado debe ser recibido, preparado o entregado.'
    );
  }
  return estado;
}
