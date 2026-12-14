import imgMartillo from '../assets/img/martillo.jpg';
import imgTaladro from '../assets/img/taladro.jpg';
import imgPintura from '../assets/img/pintura.jpg';
import imgTornillos from '../assets/img/tornillos.jpg';
import imgEscalera from '../assets/img/escalera.jpg';
import imgGuantes from '../assets/img/guantes.jpg';

// Catálogo completo. Las páginas Home, Productos y Producto leen de aquí:
// si agregas un producto nuevo, aparece solo en todas partes.
// "ficha" es la información adicional que se muestra en el detalle.
export const productos = [
  {
    id: 1,
    categoria: 'Manuales',
    imagen: imgMartillo,
    nombre: 'Martillo de Carpintero 16oz',
    descripcion: 'Mango de fibra de vidrio, cabeza forjada.',
    detalle:
      'Martillo de carpintero con cabeza de acero forjado y mango de fibra de vidrio que absorbe el impacto. Incluye uña curva para extraer clavos.',
    precio: 6990,
    stock: 25,
    destacado: false,
    ficha: [
      ['Peso de la cabeza', '16 oz (454 g)'],
      ['Material del mango', 'Fibra de vidrio con grip de goma'],
      ['Garantía', '6 meses'],
    ],
  },
  {
    id: 2,
    categoria: 'Eléctricas',
    imagen: imgTaladro,
    nombre: 'Taladro Percutor 650W',
    descripcion: 'Mandril de 13mm y maletín incluido.',
    detalle:
      'Función percutor, mandril de 13mm de ajuste manual, incluye maletín plástico y 3 brocas.',
    precio: 34990,
    stock: 12,
    destacado: true,
    ficha: [
      ['Potencia', '650 W'],
      ['Mandril', '13 mm, ajuste manual'],
      ['Incluye', 'Maletín plástico y 3 brocas'],
      ['Garantía', '12 meses'],
    ],
  },
  {
    id: 3,
    categoria: 'Pinturas',
    imagen: imgPintura,
    nombre: 'Pintura Látex Interior 1 Galón',
    descripcion: 'Lavable, bajo olor, rinde hasta 40 m2.',
    detalle:
      'Pintura látex para interiores de acabado mate, lavable y de bajo olor. Ideal para muros y cielos en dormitorios y livings.',
    precio: 18990,
    stock: 40,
    destacado: false,
    ficha: [
      ['Contenido', '1 galón (3,78 L)'],
      ['Rendimiento', 'Hasta 40 m² por mano'],
      ['Secado', '2 horas al tacto'],
    ],
  },
  {
    id: 4,
    categoria: 'Fijaciones',
    imagen: imgTornillos,
    nombre: 'Set Tornillos Autoperforantes',
    descripcion: '100 unidades, cabeza Phillips.',
    detalle:
      'Set de 100 tornillos autoperforantes con cabeza Phillips, para fijar planchas metálicas y volcanita sin necesidad de pretaladrar.',
    precio: 4490,
    stock: 80,
    destacado: false,
    ficha: [
      ['Cantidad', '100 unidades'],
      ['Cabeza', 'Phillips'],
      ['Acabado', 'Zincado'],
    ],
  },
  {
    id: 5,
    categoria: 'Escaleras',
    imagen: imgEscalera,
    nombre: 'Escalera Tijera Aluminio',
    descripcion: '6 peldaños, hasta 120 kg.',
    detalle:
      'Escalera tijera de aluminio liviana con 6 peldaños antideslizantes y tope de seguridad. Se pliega para guardarla fácilmente.',
    precio: 42990,
    stock: 8,
    destacado: true,
    ficha: [
      ['Peldaños', '6'],
      ['Carga máxima', '120 kg'],
      ['Material', 'Aluminio'],
    ],
  },
  {
    id: 6,
    categoria: 'Seguridad',
    imagen: imgGuantes,
    nombre: 'Guantes de Seguridad Anticorte',
    descripcion: 'Nivel de corte 5, palma antideslizante.',
    detalle:
      'Guantes de seguridad con protección anticorte nivel 5 y palma recubierta antideslizante, para trabajos con herramientas y materiales filosos.',
    precio: 5990,
    stock: 60,
    destacado: true,
    ficha: [
      ['Nivel de corte', '5'],
      ['Palma', 'Recubierta, antideslizante'],
      ['Tallas', 'M, L y XL'],
    ],
  },
];
