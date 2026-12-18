import express, { Express, NextFunction, Request, Response } from 'express';
import pg from 'pg';
import {
  exigirAutenticacion,
  exigirRol,
  manejadorErrores,
  RequestConUsuario,
} from './middlewares/autenticacion.ts';
import { TiendaServicio } from './servicios/tiendaServicio.ts';
import {
  validarCredencialesLogin,
  validarEntradaCambioEstado,
  validarEntradaPedido,
  validarEntradaProducto,
  validarIdEnteroPositivo,
} from './validaciones/esquemas.ts';

export function crearApp(
  pool: pg.Pool,
  motorBaseDatos: 'postgresql' | 'pg-mem' = 'postgresql'
): Express {
  const app = express();
  const servicio = new TiendaServicio(pool);

  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/salud', (_req: Request, res: Response) => {
    res.status(200).json({ estado: 'ok', motor: motorBaseDatos });
  });

  if (process.env.NODE_ENV !== 'production') {
    app.get('/', (_req: Request, res: Response) => {
      res.redirect(302, 'http://localhost:3000/');
    });
  }

  // RF1: Autenticación y roles
  app.post('/api/auth/login', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const credenciales = validarCredencialesLogin(req.body);
      const sesion = await servicio.autenticarUsuario(credenciales);
      res.status(200).json(sesion);
    } catch (error) {
      next(error);
    }
  });

  app.get(
    '/api/auth/perfil',
    exigirAutenticacion,
    (req: RequestConUsuario, res: Response) => {
      res.status(200).json({ usuario: req.usuario });
    }
  );

  // Cooperativas
  app.get('/api/cooperativas', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const cooperativas = await servicio.listarCooperativas();
      res.status(200).json(cooperativas);
    } catch (error) {
      next(error);
    }
  });

  /**
   * GET /productos
   * Entrega el catálogo paginado (de a 20) de una cooperativa obligatoria.
   * Query: ?cooperativaId=<entero positivo obligatorio>&pagina=<entero positivo opcional, default 1>
   * Respuestas: 200 con { items, pagina, porPagina, total } | 400 con { error } | 500 error genérico.
   */
  app.get('/productos', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const coopRaw = typeof req.query.cooperativaId === 'string' ? req.query.cooperativaId.trim() : '';
      const cooperativaId = Number(coopRaw);
      if (!coopRaw || !Number.isInteger(cooperativaId) || cooperativaId <= 0) {
        res.status(400).json({
          error: 'El parámetro cooperativaId es obligatorio y debe ser un entero positivo.',
        });
        return;
      }

      let pagina = 1;
      if (req.query.pagina !== undefined) {
        const paginaRaw = typeof req.query.pagina === 'string' ? req.query.pagina.trim() : '';
        const paginaNum = Number(paginaRaw);
        if (!paginaRaw || !Number.isInteger(paginaNum) || paginaNum <= 0) {
          res.status(400).json({
            error: 'El parámetro pagina debe ser un entero positivo.',
          });
          return;
        }
        pagina = paginaNum;
      }

      const resultado = await servicio.listarProductosCatalogoPaginado(cooperativaId, pagina);
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  });

  // RF2: Productos (consultar, crear, modificar, eliminar, controlar stock)
  app.get('/api/productos', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cooperativaIdParam =
        typeof req.query.cooperativaId === 'string' && req.query.cooperativaId.trim() !== ''
          ? validarIdEnteroPositivo(req.query.cooperativaId, 'cooperativaId')
          : undefined;
      const categoriaParam =
        typeof req.query.categoria === 'string' ? req.query.categoria : undefined;

      const productos = await servicio.listarProductos({
        cooperativaId: cooperativaIdParam,
        categoria: categoriaParam,
      });
      res.status(200).json(productos);
    } catch (error) {
      next(error);
    }
  });

  app.post(
    '/api/productos',
    exigirAutenticacion,
    exigirRol('cooperativa'),
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const entrada = validarEntradaProducto(req.body);
        const creado = await servicio.crearProducto(req.usuario!, entrada);
        res.status(201).json(creado);
      } catch (error) {
        next(error);
      }
    }
  );

  app.put(
    '/api/productos/:id',
    exigirAutenticacion,
    exigirRol('cooperativa'),
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const productoId = validarIdEnteroPositivo(req.params.id, 'id');
        const entrada = validarEntradaProducto(req.body);
        const actualizado = await servicio.actualizarProducto(
          req.usuario!,
          productoId,
          entrada
        );
        res.status(200).json(actualizado);
      } catch (error) {
        next(error);
      }
    }
  );

  app.delete(
    '/api/productos/:id',
    exigirAutenticacion,
    exigirRol('cooperativa'),
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const productoId = validarIdEnteroPositivo(req.params.id, 'id');
        await servicio.eliminarProducto(req.usuario!, productoId);
        res.status(200).json({ mensaje: 'Producto eliminado correctamente.' });
      } catch (error) {
        next(error);
      }
    }
  );

  // RF3 y RF4: Pedidos y secuencia de estados recibido -> preparado -> entregado
  app.post(
    '/api/pedidos',
    exigirAutenticacion,
    exigirRol('comprador'),
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const entrada = validarEntradaPedido(req.body);
        const pedido = await servicio.crearPedido(req.usuario!, entrada);
        res.status(201).json(pedido);
      } catch (error) {
        next(error);
      }
    }
  );

  app.get(
    '/api/pedidos',
    exigirAutenticacion,
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const pedidos = await servicio.listarPedidos(req.usuario!);
        res.status(200).json(pedidos);
      } catch (error) {
        next(error);
      }
    }
  );

  app.patch(
    '/api/pedidos/:id/estado',
    exigirAutenticacion,
    exigirRol('cooperativa'),
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const pedidoId = validarIdEnteroPositivo(req.params.id, 'id');
        const nuevoEstado = validarEntradaCambioEstado(req.body);
        const actualizado = await servicio.cambiarEstadoPedido(
          req.usuario!,
          pedidoId,
          nuevoEstado
        );
        res.status(200).json(actualizado);
      } catch (error) {
        next(error);
      }
    }
  );

  // RF5: Panel de ventas por producto y por mes (aislado por cooperativa)
  app.get(
    '/api/ventas/resumen',
    exigirAutenticacion,
    exigirRol('cooperativa'),
    async (req: RequestConUsuario, res: Response, next: NextFunction) => {
      try {
        const resumen = await servicio.obtenerResumenVentas(req.usuario!);
        res.status(200).json(resumen);
      } catch (error) {
        next(error);
      }
    }
  );

  app.use(manejadorErrores);

  return app;
}
