import { Producto } from '../types/dominio';

export const IMAGEN_HERO_FERIA = '/src/assets/images/feria_andina_hero_1795645349396.jpg';

export const IMAGENES_CATEGORIA_DEFECTO: Record<string, string> = {
  Textiles: '/src/assets/images/producto_poncho_alpaca_1795645349739.jpg',
  Cerámica: '/src/assets/images/producto_ceramica_quechua_1795645350557.jpg',
  Alimentos: '/src/assets/images/producto_quinua_real_1795645350437.jpg',
};

export const CATALOGO_INICIAL: Producto[] = [
  {
    id: 1,
    cooperativaId: 1,
    cooperativaNombre: 'Manos de la Quebrada',
    localidad: 'Tilcara, Quebrada',
    nombre: 'Poncho y Manta de Alpaca en Telar',
    descripcion:
      'Tejido a mano en telar criollo con fibra pura de alpaca y tintes naturales de nogal y chilca.',
    precio: 68500,
    stockDisponible: 6,
    categoria: 'Textiles',
    imagenUrl: '/src/assets/images/producto_poncho_alpaca_1795645349739.jpg',
    unidad: 'pieza',
  },
  {
    id: 2,
    cooperativaId: 1,
    cooperativaNombre: 'Manos de la Quebrada',
    localidad: 'Tilcara, Quebrada',
    nombre: 'Juego de Vasija y Cuencos Bruñidos',
    descripcion:
      'Alfarería de arcilla roja horneada a leña con guarda escalonada andina tallada a mano.',
    precio: 24900,
    stockDisponible: 9,
    categoria: 'Cerámica',
    imagenUrl: '/src/assets/images/producto_ceramica_quechua_1795645350557.jpg',
    unidad: 'juego x 3',
  },
  {
    id: 3,
    cooperativaId: 2,
    cooperativaNombre: 'Productores y Hilanderas Puna Viva',
    localidad: 'Abra Pampa y Salinas Grandes, Puna',
    nombre: 'Quinua Real y Maíz Morado de Altura',
    descripcion:
      'Cosecha agroecológica a más de 3.600 msnm, lavada y seleccionada sin agroquímicos.',
    precio: 8400,
    stockDisponible: 18,
    categoria: 'Alimentos',
    imagenUrl: '/src/assets/images/producto_quinua_real_1795645350437.jpg',
    unidad: 'bolsa 1 kg',
  },
];
