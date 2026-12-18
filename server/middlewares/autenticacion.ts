import { NextFunction, Request, Response } from 'express';
import { verificarToken } from '../seguridad/cripto.ts';
import { ErrorHttpDominio, RolUsuario, UsuarioAutenticado } from '../types.ts';

export interface RequestConUsuario extends Request {
  usuario?: UsuarioAutenticado;
}

export type ControladorAsync = (
  req: RequestConUsuario,
  res: Response,
  next: NextFunction
) => Promise<void>;

/**
 * Envuelve controladores Express asíncronos para delegar cualquier rechazo
 * al middleware centralizado de errores sin repetir try/catch en cada ruta.
 */
export function envolverAsync(controlador: ControladorAsync) {
  return (req: RequestConUsuario, res: Response, next: NextFunction): void => {
    void controlador(req, res, next).catch(next);
  };
}

export function exigirAutenticacion(
  req: RequestConUsuario,
  _res: Response,
  next: NextFunction
): void {
  const encabezado = req.headers.authorization;
  if (!encabezado || !encabezado.startsWith('Bearer ')) {
    next(
      new ErrorHttpDominio(
        401,
        'NO_AUTENTICADO',
        'Debés iniciar sesión para realizar esta operación.'
      )
    );
    return;
  }

  const token = encabezado.slice('Bearer '.length).trim();
  const usuario = verificarToken(token);

  if (!usuario) {
    next(
      new ErrorHttpDominio(
        401,
        'TOKEN_INVALIDO',
        'La sesión expiró o el token de acceso es inválido.'
      )
    );
    return;
  }

  req.usuario = usuario;
  next();
}

export function exigirRol(...rolesPermitidos: RolUsuario[]) {
  return (req: RequestConUsuario, _res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      next(
        new ErrorHttpDominio(
          401,
          'NO_AUTENTICADO',
          'Debés iniciar sesión para acceder a este recurso.'
        )
      );
      return;
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      next(
        new ErrorHttpDominio(
          403,
          'ACCESO_DENEGADO_ROL',
          `Esta acción requiere rol ${rolesPermitidos.join(' o ')}.`
        )
      );
      return;
    }

    next();
  };
}

export function manejadorErrores(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ErrorHttpDominio) {
    res.status(err.codigoHttp).json({
      error: err.codigoError,
      mensaje: err.mensaje,
      detalles: err.detalles ?? [],
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: unknown }).status === 400
  ) {
    res.status(400).json({
      error: 'JSON_INVALIDO',
      mensaje: 'El cuerpo de la solicitud no es un JSON válido.',
      detalles: [],
    });
    return;
  }

  res.status(500).json({
    error: 'ERROR_INTERNO',
    mensaje: 'Ocurrió un error interno al procesar la solicitud.',
    detalles: [],
  });
}
