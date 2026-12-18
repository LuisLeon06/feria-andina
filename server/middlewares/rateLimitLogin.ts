import { NextFunction, Request, Response } from 'express';

interface RegistroIntentos {
  fallos: number;
  expiraEn: number;
}

export interface OpcionesLimitadorLogin {
  maxIntentosFallidos?: number;
  ventanaMs?: number;
}

export interface LimitadorLogin {
  middleware: (req: Request, res: Response, next: NextFunction) => void;
  registrarFallo: (req: Request) => void;
  limpiarIntentos: (req: Request) => void;
}

function obtenerClaveLogin(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'desconocida';
  const cuerpo = req.body as Record<string, unknown> | undefined;
  const email =
    cuerpo && typeof cuerpo.email === 'string' ? cuerpo.email.trim().toLowerCase() : 'sin-email';
  return `${ip}::${email}`;
}

/**
 * Protección contra fuerza bruta en POST /api/auth/login (OWASP A07:2025).
 * Bloquea con HTTP 429 y encabezado Retry-After tras superar el máximo de intentos fallidos
 * consecutivos dentro de la ventana configurada.
 */
export function crearLimitadorLogin(opciones: OpcionesLimitadorLogin = {}): LimitadorLogin {
  const maxIntentosFallidos = opciones.maxIntentosFallidos ?? 5;
  const ventanaMs = opciones.ventanaMs ?? 15 * 60 * 1000;
  const registros = new Map<string, RegistroIntentos>();

  const obtenerRegistroVigente = (clave: string, ahora: number): RegistroIntentos | undefined => {
    const registro = registros.get(clave);
    if (!registro) {
      return undefined;
    }
    if (ahora >= registro.expiraEn) {
      registros.delete(clave);
      return undefined;
    }
    return registro;
  };

  const middleware = (req: Request, res: Response, next: NextFunction): void => {
    const ahora = Date.now();
    const clave = obtenerClaveLogin(req);
    const registro = obtenerRegistroVigente(clave, ahora);

    if (registro && registro.fallos >= maxIntentosFallidos) {
      const segundosRestantes = Math.max(1, Math.ceil((registro.expiraEn - ahora) / 1000));
      res.setHeader('Retry-After', String(segundosRestantes));
      res.status(429).json({
        error: 'DEMASIADOS_INTENTOS',
        mensaje:
          'Demasiados intentos fallidos de inicio de sesión. Esperá unos minutos antes de reintentar.',
        detalles: [],
      });
      return;
    }

    next();
  };

  const registrarFallo = (req: Request): void => {
    const ahora = Date.now();
    const clave = obtenerClaveLogin(req);
    const actual = obtenerRegistroVigente(clave, ahora);

    if (!actual) {
      registros.set(clave, { fallos: 1, expiraEn: ahora + ventanaMs });
      return;
    }
    actual.fallos += 1;
  };

  const limpiarIntentos = (req: Request): void => {
    registros.delete(obtenerClaveLogin(req));
  };

  return { middleware, registrarFallo, limpiarIntentos };
}
