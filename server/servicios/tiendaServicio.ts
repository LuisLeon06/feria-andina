import pg from 'pg';
import { firmarToken, verificarPassword } from '../seguridad/cripto.ts';
import {
  CategoriaProducto,
  CooperativaDto,
  DetalleFaltaStock,
  ErrorHttpDominio,
  EstadoPedido,
  ItemPedidoDto,
  PedidoDto,
  ProductoDto,
  ResumenVentasDto,
  RolUsuario,
  UsuarioAutenticado,
} from '../types.ts';
import {
  EntradaCrearPedido,
  EntradaLogin,
  EntradaProducto,
  esTransicionEstadoValida,
} from '../validaciones/esquemas.ts';

interface FilaUsuarioLogin {
  id: number;
  nombre: string;
  email: string;
  password_hash: string;
  rol: RolUsuario;
  cooperativa_id: number | null;
  cooperativa_nombre: string | null;
  telefono: string | null;
}

interface FilaProducto {
  id: number;
  cooperativa_id: number;
  cooperativa_nombre: string;
  localidad: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  unidad: string;
  imagen_url: string;
  precio: string | number;
  stock_disponible: number;
  eliminado?: boolean;
}

interface FilaPedido {
  id: number;
  cooperativa_id: number;
  cooperativa_nombre: string;
  comprador_id: number;
  comprador_nombre: string;
  comprador_contacto: string;
  estado: EstadoPedido;
  total: string | number;
  creado_en: Date | string;
  actualizado_en: Date | string;
}

interface FilaItemPedido {
  id: number;
  pedido_id: number;
  producto_id: number;
  producto_nombre: string;
  cantidad: number;
  precio_unitario: string | number;
}

function mapearProductoDto(fila: FilaProducto): ProductoDto {
  return {
    id: Number(fila.id),
    cooperativaId: Number(fila.cooperativa_id),
    cooperativaNombre: fila.cooperativa_nombre,
    localidad: fila.localidad,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    categoria: fila.categoria,
    unidad: fila.unidad,
    imagenUrl: fila.imagen_url,
    precio: Number(fila.precio),
    stockDisponible: Number(fila.stock_disponible),
  };
}

function normalizarFechaIso(valor: Date | string): string {
  return valor instanceof Date ? valor.toISOString() : new Date(valor).toISOString();
}

export interface ProductoCatalogoResumen {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: CategoriaProducto;
  unidad: string;
  imagenUrl: string;
}

export interface RespuestaCatalogoPaginado {
  items: ProductoCatalogoResumen[];
  pagina: number;
  porPagina: number;
  total: number;
}

export class TiendaServicio {
  private readonly pool: pg.Pool;

  constructor(pool: pg.Pool) {
    this.pool = pool;
  }

  async autenticarUsuario(
    entrada: EntradaLogin
  ): Promise<{ token: string; usuario: UsuarioAutenticado }> {
    const resultado = await this.pool.query<FilaUsuarioLogin>(
      `SELECT
         u.id,
         u.nombre,
         u.email,
         u.password_hash,
         u.rol,
         u.cooperativa_id,
         c.nombre AS cooperativa_nombre,
         u.telefono
       FROM usuarios u
       LEFT JOIN cooperativas c ON c.id = u.cooperativa_id
       WHERE u.email = $1`,
      [entrada.email]
    );

    const fila = resultado.rows[0];
    if (!fila || !verificarPassword(entrada.password, fila.password_hash)) {
      throw new ErrorHttpDominio(
        401,
        'CREDENCIALES_INVALIDAS',
        'Correo electrónico o contraseña incorrectos.'
      );
    }

    const usuario: UsuarioAutenticado = {
      id: Number(fila.id),
      nombre: fila.nombre,
      email: fila.email,
      rol: fila.rol,
      cooperativaId: fila.cooperativa_id !== null ? Number(fila.cooperativa_id) : null,
      cooperativaNombre: fila.cooperativa_nombre,
      telefono: fila.telefono,
    };

    return {
      token: firmarToken(usuario),
      usuario,
    };
  }

  async listarCooperativas(): Promise<CooperativaDto[]> {
    const res = await this.pool.query<{
      id: number;
      nombre: string;
      localidad: string;
      descripcion: string;
      activa: boolean;
    }>(
      `SELECT id, nombre, localidad, descripcion, activa
       FROM cooperativas
       WHERE activa = TRUE
       ORDER BY id ASC`
    );

    return res.rows.map((fila) => ({
      id: Number(fila.id),
      nombre: fila.nombre,
      localidad: fila.localidad,
      descripcion: fila.descripcion,
      activa: Boolean(fila.activa),
    }));
  }

  async listarProductos(filtros: {
    cooperativaId?: number;
    categoria?: string;
  }): Promise<ProductoDto[]> {
    const condiciones: string[] = ['pr.eliminado = FALSE'];
    const parametros: Array<number | string> = [];

    if (filtros.cooperativaId !== undefined) {
      parametros.push(filtros.cooperativaId);
      condiciones.push(`pr.cooperativa_id = $${parametros.length}`);
    }

    if (filtros.categoria && filtros.categoria !== 'Todas') {
      parametros.push(filtros.categoria);
      condiciones.push(`pr.categoria = $${parametros.length}`);
    }

    const res = await this.pool.query<FilaProducto>(
      `SELECT
         pr.id,
         pr.cooperativa_id,
         c.nombre AS cooperativa_nombre,
         c.localidad,
         pr.nombre,
         pr.descripcion,
         pr.categoria,
         pr.unidad,
         pr.imagen_url,
         pr.precio,
         pr.stock_disponible
       FROM productos pr
       INNER JOIN cooperativas c ON c.id = pr.cooperativa_id
       WHERE ${condiciones.join(' AND ')}
       ORDER BY pr.id ASC`,
      parametros
    );

    return res.rows.map(mapearProductoDto);
  }

  /**
   * Lista productos activos de una cooperativa con paginación de a 20 registros,
   * consultando únicamente las columnas requeridas por el catálogo del front.
   */
  async listarProductosCatalogoPaginado(
    cooperativaId: number,
    pagina: number
  ): Promise<RespuestaCatalogoPaginado> {
    const porPagina = 20;
    const offset = (pagina - 1) * porPagina;

    const conteoRes = await this.pool.query<{ total: string | number }>(
      `SELECT COUNT(*) AS total
       FROM productos
       WHERE eliminado = FALSE AND cooperativa_id = $1`,
      [cooperativaId]
    );

    const filasRes = await this.pool.query<{
      id: number;
      nombre: string;
      precio: string | number;
      stock_disponible: number;
      categoria: CategoriaProducto;
      unidad: string;
      imagen_url: string;
    }>(
      `SELECT id, nombre, precio, stock_disponible, categoria, unidad, imagen_url
       FROM productos
       WHERE eliminado = FALSE AND cooperativa_id = $1
       ORDER BY id ASC
       LIMIT $2 OFFSET $3`,
      [cooperativaId, porPagina, offset]
    );

    return {
      items: filasRes.rows.map((fila) => ({
        id: Number(fila.id),
        nombre: fila.nombre,
        precio: Number(fila.precio),
        stock: Number(fila.stock_disponible),
        categoria: fila.categoria,
        unidad: fila.unidad,
        imagenUrl: fila.imagen_url,
      })),
      pagina,
      porPagina,
      total: Number(conteoRes.rows[0]?.total ?? 0),
    };
  }

  async crearProducto(
    usuario: UsuarioAutenticado,
    entrada: EntradaProducto
  ): Promise<ProductoDto> {
    if (usuario.rol !== 'cooperativa' || usuario.cooperativaId === null) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_ROL',
        'Solo una cooperativa autenticada puede publicar productos.'
      );
    }

    const insercion = await this.pool.query<{ id: number }>(
      `INSERT INTO productos (
         cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        usuario.cooperativaId,
        entrada.nombre,
        entrada.descripcion,
        entrada.categoria,
        entrada.unidad,
        entrada.imagenUrl,
        entrada.precio,
        entrada.stockDisponible,
      ]
    );

    return this.obtenerProductoPorId(insercion.rows[0].id);
  }

  async actualizarProducto(
    usuario: UsuarioAutenticado,
    productoId: number,
    entrada: EntradaProducto
  ): Promise<ProductoDto> {
    if (usuario.rol !== 'cooperativa' || usuario.cooperativaId === null) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_ROL',
        'Solo una cooperativa puede modificar productos.'
      );
    }

    const actual = await this.pool.query<{ cooperativa_id: number; eliminado: boolean }>(
      'SELECT cooperativa_id, eliminado FROM productos WHERE id = $1',
      [productoId]
    );

    if (actual.rows.length === 0 || actual.rows[0].eliminado) {
      throw new ErrorHttpDominio(404, 'PRODUCTO_NO_ENCONTRADO', 'El producto solicitado no existe.');
    }

    if (Number(actual.rows[0].cooperativa_id) !== usuario.cooperativaId) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_COOPERATIVA',
        'No podés modificar productos que pertenecen a otra cooperativa.'
      );
    }

    await this.pool.query(
      `UPDATE productos
       SET nombre = $1,
           descripcion = $2,
           categoria = $3,
           unidad = $4,
           imagen_url = $5,
           precio = $6,
           stock_disponible = $7
       WHERE id = $8 AND cooperativa_id = $9`,
      [
        entrada.nombre,
        entrada.descripcion,
        entrada.categoria,
        entrada.unidad,
        entrada.imagenUrl,
        entrada.precio,
        entrada.stockDisponible,
        productoId,
        usuario.cooperativaId,
      ]
    );

    return this.obtenerProductoPorId(productoId);
  }

  async eliminarProducto(usuario: UsuarioAutenticado, productoId: number): Promise<void> {
    if (usuario.rol !== 'cooperativa' || usuario.cooperativaId === null) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_ROL',
        'Solo una cooperativa puede eliminar productos.'
      );
    }

    const actual = await this.pool.query<{ cooperativa_id: number; eliminado: boolean }>(
      'SELECT cooperativa_id, eliminado FROM productos WHERE id = $1',
      [productoId]
    );

    if (actual.rows.length === 0 || actual.rows[0].eliminado) {
      throw new ErrorHttpDominio(404, 'PRODUCTO_NO_ENCONTRADO', 'El producto solicitado no existe.');
    }

    if (Number(actual.rows[0].cooperativa_id) !== usuario.cooperativaId) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_COOPERATIVA',
        'No podés eliminar productos de otra cooperativa.'
      );
    }

    await this.pool.query(
      'UPDATE productos SET eliminado = TRUE WHERE id = $1 AND cooperativa_id = $2',
      [productoId, usuario.cooperativaId]
    );
  }

  private async obtenerProductoPorId(productoId: number): Promise<ProductoDto> {
    const res = await this.pool.query<FilaProducto>(
      `SELECT
         pr.id,
         pr.cooperativa_id,
         c.nombre AS cooperativa_nombre,
         c.localidad,
         pr.nombre,
         pr.descripcion,
         pr.categoria,
         pr.unidad,
         pr.imagen_url,
         pr.precio,
         pr.stock_disponible
       FROM productos pr
       INNER JOIN cooperativas c ON c.id = pr.cooperativa_id
       WHERE pr.id = $1 AND pr.eliminado = FALSE`,
      [productoId]
    );

    if (res.rows.length === 0) {
      throw new ErrorHttpDominio(404, 'PRODUCTO_NO_ENCONTRADO', 'Producto no encontrado.');
    }

    return mapearProductoDto(res.rows[0]);
  }

  async crearPedido(
    usuario: UsuarioAutenticado,
    entrada: EntradaCrearPedido
  ): Promise<PedidoDto> {
    if (usuario.rol !== 'comprador') {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_ROL',
        'Solo los usuarios con rol comprador pueden crear pedidos.'
      );
    }

    const cliente = await this.pool.connect();
    let nuevoPedidoId = 0;
    try {
      await cliente.query('BEGIN');

      const coopRes = await cliente.query<{ id: number; nombre: string }>(
        'SELECT id, nombre FROM cooperativas WHERE id = $1 AND activa = TRUE',
        [entrada.cooperativaId]
      );

      if (coopRes.rows.length === 0) {
        throw new ErrorHttpDominio(
          404,
          'COOPERATIVA_NO_ENCONTRADA',
          'La cooperativa seleccionada no existe o no está activa.'
        );
      }

      const idsProductos = entrada.items.map((i) => i.productoId);
      const placeholders = idsProductos.map((_, idx) => `$${idx + 1}`).join(', ');
      const prodRes = await cliente.query<{
        id: number;
        cooperativa_id: number;
        nombre: string;
        precio: string | number;
        stock_disponible: number;
        eliminado: boolean;
      }>(
        `SELECT id, cooperativa_id, nombre, precio, stock_disponible, eliminado
         FROM productos
         WHERE id IN (${placeholders})`,
        idsProductos
      );

      const mapaProductos = new Map(prodRes.rows.map((p) => [Number(p.id), p]));

      for (const item of entrada.items) {
        const prod = mapaProductos.get(item.productoId);
        if (!prod || prod.eliminado) {
          throw new ErrorHttpDominio(
            404,
            'PRODUCTO_NO_ENCONTRADO',
            `El producto con ID ${item.productoId} no existe o fue dado de baja.`
          );
        }
        if (Number(prod.cooperativa_id) !== entrada.cooperativaId) {
          throw new ErrorHttpDominio(
            422,
            'PRODUCTO_DE_OTRA_COOPERATIVA',
            `El producto "${prod.nombre}" pertenece a otra cooperativa. Cada pedido es para una sola cooperativa.`
          );
        }
      }

      const faltantes: DetalleFaltaStock[] = [];
      for (const item of entrada.items) {
        const prod = mapaProductos.get(item.productoId)!;
        const disponible = Number(prod.stock_disponible);
        if (item.cantidad > disponible) {
          faltantes.push({
            productoId: item.productoId,
            nombre: prod.nombre,
            cantidadSolicitada: item.cantidad,
            stockDisponible: disponible,
          });
        }
      }

      if (faltantes.length > 0) {
        const resumen = faltantes
          .map(
            (f) =>
              `${f.nombre}: pediste ${f.cantidadSolicitada} y quedan ${f.stockDisponible}`
          )
          .join('; ');
        throw new ErrorHttpDominio(
          409,
          'STOCK_INSUFICIENTE',
          `No hay stock suficiente en este momento (${resumen}).`,
          faltantes
        );
      }

      let totalCalculado = 0;
      for (const item of entrada.items) {
        const prod = mapaProductos.get(item.productoId)!;
        const stockActual = Number(prod.stock_disponible);
        const nuevoStock = stockActual - item.cantidad;
        totalCalculado += Number(prod.precio) * item.cantidad;

        const descRes = await cliente.query(
          `UPDATE productos
           SET stock_disponible = $1
           WHERE id = $2 AND stock_disponible = $3`,
          [nuevoStock, item.productoId, stockActual]
        );

        if (descRes.rowCount === 0) {
          throw new ErrorHttpDominio(
            409,
            'STOCK_INSUFICIENTE',
            `El stock de "${prod.nombre}" cambió mientras confirmabas el pedido.`
          );
        }
      }

      const contactoFinal =
        entrada.compradorContacto || usuario.telefono || usuario.email;

      const pedidoInsertado = await cliente.query<{ id: number }>(
        `INSERT INTO pedidos (
           cooperativa_id, comprador_id, comprador_nombre, comprador_contacto, estado, total
         )
         VALUES ($1, $2, $3, $4, 'recibido', $5)
         RETURNING id`,
        [
          entrada.cooperativaId,
          usuario.id,
          usuario.nombre,
          contactoFinal,
          totalCalculado,
        ]
      );

      nuevoPedidoId = Number(pedidoInsertado.rows[0].id);

      for (const item of entrada.items) {
        const prod = mapaProductos.get(item.productoId)!;
        await cliente.query(
          `INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario)
           VALUES ($1, $2, $3, $4)`,
          [nuevoPedidoId, item.productoId, item.cantidad, Number(prod.precio)]
        );
      }

      await cliente.query('COMMIT');
    } catch (error) {
      await cliente.query('ROLLBACK');
      throw error;
    } finally {
      cliente.release();
    }

    return this.obtenerPedidoPorId(nuevoPedidoId);
  }

  async listarPedidos(usuario: UsuarioAutenticado): Promise<PedidoDto[]> {
    let condicionSql = '';
    let parametro: number;

    if (usuario.rol === 'cooperativa') {
      if (usuario.cooperativaId === null) {
        throw new ErrorHttpDominio(403, 'ACCESO_DENEGADO', 'Cooperativa no asignada.');
      }
      condicionSql = 'WHERE p.cooperativa_id = $1';
      parametro = usuario.cooperativaId;
    } else {
      condicionSql = 'WHERE p.comprador_id = $1';
      parametro = usuario.id;
    }

    const pedidosRes = await this.pool.query<FilaPedido>(
      `SELECT
         p.id,
         p.cooperativa_id,
         c.nombre AS cooperativa_nombre,
         p.comprador_id,
         p.comprador_nombre,
         p.comprador_contacto,
         p.estado,
         p.total,
         p.creado_en,
         p.actualizado_en
       FROM pedidos p
       INNER JOIN cooperativas c ON c.id = p.cooperativa_id
       ${condicionSql}
       ORDER BY p.creado_en DESC, p.id DESC`,
      [parametro]
    );

    return this.hidratarItemsPedidos(pedidosRes.rows);
  }

  async cambiarEstadoPedido(
    usuario: UsuarioAutenticado,
    pedidoId: number,
    nuevoEstado: EstadoPedido
  ): Promise<PedidoDto> {
    if (usuario.rol !== 'cooperativa' || usuario.cooperativaId === null) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_ROL',
        'Solo una cooperativa puede actualizar el estado de un pedido.'
      );
    }

    const actual = await this.pool.query<{
      id: number;
      cooperativa_id: number;
      estado: EstadoPedido;
    }>('SELECT id, cooperativa_id, estado FROM pedidos WHERE id = $1', [pedidoId]);

    if (actual.rows.length === 0) {
      throw new ErrorHttpDominio(404, 'PEDIDO_NO_ENCONTRADO', 'El pedido solicitado no existe.');
    }

    const fila = actual.rows[0];
    if (Number(fila.cooperativa_id) !== usuario.cooperativaId) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_COOPERATIVA',
        'No podés gestionar pedidos pertenecientes a otra cooperativa.'
      );
    }

    if (!esTransicionEstadoValida(fila.estado, nuevoEstado)) {
      throw new ErrorHttpDominio(
        409,
        'TRANSICION_ESTADO_INVALIDA',
        `No se puede pasar un pedido de "${fila.estado}" a "${nuevoEstado}". La secuencia obligatoria es recibido → preparado → entregado.`
      );
    }

    await this.pool.query(
      `UPDATE pedidos
       SET estado = $1, actualizado_en = NOW()
       WHERE id = $2 AND cooperativa_id = $3`,
      [nuevoEstado, pedidoId, usuario.cooperativaId]
    );

    return this.obtenerPedidoPorId(pedidoId);
  }

  async obtenerResumenVentas(usuario: UsuarioAutenticado): Promise<ResumenVentasDto> {
    if (usuario.rol !== 'cooperativa' || usuario.cooperativaId === null) {
      throw new ErrorHttpDominio(
        403,
        'ACCESO_DENEGADO_ROL',
        'El panel de ventas es exclusivo para usuarios con rol cooperativa.'
      );
    }

    const coopRes = await this.pool.query<{ id: number; nombre: string }>(
      'SELECT id, nombre FROM cooperativas WHERE id = $1',
      [usuario.cooperativaId]
    );
    const nombreCoop = coopRes.rows[0]?.nombre ?? usuario.cooperativaNombre ?? 'Cooperativa';

    const porProductoRes = await this.pool.query<{
      producto_id: number;
      nombre: string;
      unidades_vendidas: string | number;
      ingresos_totales: string | number;
    }>(
      `SELECT
         pr.id AS producto_id,
         pr.nombre,
         SUM(ip.cantidad) AS unidades_vendidas,
         SUM(ip.cantidad * ip.precio_unitario) AS ingresos_totales
       FROM items_pedido ip
       INNER JOIN pedidos p ON p.id = ip.pedido_id
       INNER JOIN productos pr ON pr.id = ip.producto_id
       WHERE p.cooperativa_id = $1
       GROUP BY pr.id, pr.nombre
       ORDER BY ingresos_totales DESC, pr.id ASC`,
      [usuario.cooperativaId]
    );

    const porMesRes = await this.pool.query<{
      anio: string | number;
      mes: string | number;
      cantidad_pedidos: string | number;
      ingresos_totales: string | number;
    }>(
      `SELECT
         EXTRACT(YEAR FROM p.creado_en) AS anio,
         EXTRACT(MONTH FROM p.creado_en) AS mes,
         COUNT(p.id) AS cantidad_pedidos,
         SUM(p.total) AS ingresos_totales
       FROM pedidos p
       WHERE p.cooperativa_id = $1
       GROUP BY EXTRACT(YEAR FROM p.creado_en), EXTRACT(MONTH FROM p.creado_en)
       ORDER BY anio DESC, mes DESC`,
      [usuario.cooperativaId]
    );

    const ventasPorProducto = porProductoRes.rows.map((r) => ({
      productoId: Number(r.producto_id),
      productoNombre: r.nombre,
      unidadesVendidas: Number(r.unidades_vendidas),
      ingresosTotales: Number(r.ingresos_totales),
    }));

    const ventasPorMes = porMesRes.rows.map((r) => {
      const anio = Number(r.anio);
      const mes = Number(r.mes);
      return {
        periodo: `${anio}-${String(mes).padStart(2, '0')}`,
        anio,
        mes,
        cantidadPedidos: Number(r.cantidad_pedidos),
        ingresosTotales: Number(r.ingresos_totales),
      };
    });

    const totalRecaudado = ventasPorMes.reduce((acc, m) => acc + m.ingresosTotales, 0);
    const totalPedidos = ventasPorMes.reduce((acc, m) => acc + m.cantidadPedidos, 0);
    const totalUnidadesVendidas = ventasPorProducto.reduce(
      (acc, p) => acc + p.unidadesVendidas,
      0
    );

    return {
      cooperativaId: usuario.cooperativaId,
      cooperativaNombre: nombreCoop,
      totalRecaudado,
      totalPedidos,
      totalUnidadesVendidas,
      ventasPorProducto,
      ventasPorMes,
    };
  }

  private async obtenerPedidoPorId(pedidoId: number): Promise<PedidoDto> {
    const res = await this.pool.query<FilaPedido>(
      `SELECT
         p.id,
         p.cooperativa_id,
         c.nombre AS cooperativa_nombre,
         p.comprador_id,
         p.comprador_nombre,
         p.comprador_contacto,
         p.estado,
         p.total,
         p.creado_en,
         p.actualizado_en
       FROM pedidos p
       INNER JOIN cooperativas c ON c.id = p.cooperativa_id
       WHERE p.id = $1`,
      [pedidoId]
    );

    if (res.rows.length === 0) {
      throw new ErrorHttpDominio(404, 'PEDIDO_NO_ENCONTRADO', 'Pedido no encontrado.');
    }

    const hidratados = await this.hidratarItemsPedidos(res.rows);
    return hidratados[0];
  }

  private async hidratarItemsPedidos(filasPedidos: FilaPedido[]): Promise<PedidoDto[]> {
    if (filasPedidos.length === 0) {
      return [];
    }

    const ids = filasPedidos.map((p) => Number(p.id));
    const placeholders = ids.map((_, idx) => `$${idx + 1}`).join(', ');
    const itemsRes = await this.pool.query<FilaItemPedido>(
      `SELECT
         ip.id,
         ip.pedido_id,
         ip.producto_id,
         pr.nombre AS producto_nombre,
         ip.cantidad,
         ip.precio_unitario
       FROM items_pedido ip
       INNER JOIN productos pr ON pr.id = ip.producto_id
       WHERE ip.pedido_id IN (${placeholders})
       ORDER BY ip.id ASC`,
      ids
    );

    const itemsPorPedido = new Map<number, ItemPedidoDto[]>();
    for (const filaItem of itemsRes.rows) {
      const pid = Number(filaItem.pedido_id);
      const cantidad = Number(filaItem.cantidad);
      const precioUnitario = Number(filaItem.precio_unitario);
      const itemDto: ItemPedidoDto = {
        id: Number(filaItem.id),
        productoId: Number(filaItem.producto_id),
        productoNombre: filaItem.producto_nombre,
        cantidad,
        precioUnitario,
        subtotal: cantidad * precioUnitario,
      };
      const lista = itemsPorPedido.get(pid) ?? [];
      lista.push(itemDto);
      itemsPorPedido.set(pid, lista);
    }

    return filasPedidos.map((p) => ({
      id: Number(p.id),
      cooperativaId: Number(p.cooperativa_id),
      cooperativaNombre: p.cooperativa_nombre,
      compradorId: Number(p.comprador_id),
      compradorNombre: p.comprador_nombre,
      compradorContacto: p.comprador_contacto,
      estado: p.estado,
      total: Number(p.total),
      creadoEn: normalizarFechaIso(p.creado_en),
      actualizadoEn: normalizarFechaIso(p.actualizado_en),
      items: itemsPorPedido.get(Number(p.id)) ?? [],
    }));
  }
}
