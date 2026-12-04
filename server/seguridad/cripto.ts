import crypto from 'node:crypto';
import { UsuarioAutenticado } from '../types.ts';

const LONGITUD_CLAVE = 64;

function obtenerSecretoAuth(): string {
  const secreto = process.env.AUTH_SECRET;
  if (secreto && secreto.trim().length >= 16) {
    return secreto.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET debe configurarse en producción con al menos 16 caracteres.');
  }
  return 'feria_andina_dev_secret_solo_desarrollo_local_2026';
}

export function hashearPassword(passwordPlano: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivado = crypto.scryptSync(passwordPlano, salt, LONGITUD_CLAVE).toString('hex');
  return `scrypt$${salt}$${derivado}`;
}

export function verificarPassword(passwordPlano: string, hashAlmacenado: string): boolean {
  const partes = hashAlmacenado.split('$');
  if (partes.length !== 3 || partes[0] !== 'scrypt') {
    return false;
  }
  const [, salt, hashHex] = partes;
  const bufferEsperado = Buffer.from(hashHex, 'hex');
  const bufferCalculado = crypto.scryptSync(passwordPlano, salt, bufferEsperado.length);

  if (bufferEsperado.length !== bufferCalculado.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufferEsperado, bufferCalculado);
}

interface PayloadToken {
  usuario: UsuarioAutenticado;
  exp: number;
}

export function firmarToken(usuario: UsuarioAutenticado, duracionSegundos = 60 * 60 * 12): string {
  const payload: PayloadToken = {
    usuario,
    exp: Math.floor(Date.now() / 1000) + duracionSegundos,
  };
  const cuerpoBase64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const firma = crypto
    .createHmac('sha256', obtenerSecretoAuth())
    .update(cuerpoBase64)
    .digest('base64url');
  return `${cuerpoBase64}.${firma}`;
}

export function verificarToken(token: string): UsuarioAutenticado | null {
  const partes = token.split('.');
  if (partes.length !== 2) {
    return null;
  }
  const [cuerpoBase64, firmaRecibida] = partes;
  if (!cuerpoBase64 || !firmaRecibida) {
    return null;
  }

  const firmaEsperada = crypto
    .createHmac('sha256', obtenerSecretoAuth())
    .update(cuerpoBase64)
    .digest('base64url');

  const bufRecibida = Buffer.from(firmaRecibida, 'utf8');
  const bufEsperada = Buffer.from(firmaEsperada, 'utf8');
  if (bufRecibida.length !== bufEsperada.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(bufRecibida, bufEsperada)) {
    return null;
  }

  try {
    const decodificado = JSON.parse(
      Buffer.from(cuerpoBase64, 'base64url').toString('utf8')
    ) as PayloadToken;

    if (!decodificado || typeof decodificado.exp !== 'number') {
      return null;
    }
    if (decodificado.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decodificado.usuario;
  } catch {
    return null;
  }
}
