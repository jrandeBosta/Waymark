import type { RegionItem } from '../types/travel';

const r = (
  countryIso: string,
  names: string[],
  type: RegionItem['type']
): RegionItem[] =>
  names.map((name) => ({
    id: `${countryIso}:${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    countryIso,
    name,
    type,
  }));

export const REGIONS: RegionItem[] = [
  ...r(
    'ES',
    [
      'Andalucía', 'Aragón', 'Asturias', 'Cantabria', 'Castilla-La Mancha',
      'Castilla y León', 'Cataluña', 'Ceuta', 'Comunidad Valenciana',
      'Extremadura', 'Galicia', 'Islas Baleares', 'Islas Canarias',
      'La Rioja', 'Madrid', 'Melilla', 'Murcia', 'Navarra', 'País Vasco',
    ],
    'community'
  ),
  ...r(
    'US',
    [
      'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
      'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
      'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
      'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
      'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
      'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
      'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
      'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
      'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
      'West Virginia', 'Wisconsin', 'Wyoming',
    ],
    'state'
  ),
  ...r(
    'FR',
    [
      'Auvernia-Ródano-Alpes', 'Borgoña-Franco Condado', 'Bretaña',
      'Centro-Valle del Loira', 'Córcega', 'Gran Este', 'Alta Francia',
      'Isla de Francia', 'Normandía', 'Nueva Aquitania', 'Occitania',
      'Países del Loira', 'Provenza-Alpes-Costa Azul',
    ],
    'region'
  ),
  ...r(
    'DE',
    [
      'Baden-Wurtemberg', 'Baviera', 'Berlín', 'Brandeburgo', 'Bremen',
      'Hamburgo', 'Hesse', 'Mecklemburgo-Pomerania Occidental',
      'Baja Sajonia', 'Renania del Norte-Westfalia', 'Renania-Palatinado',
      'Sarre', 'Sajonia', 'Sajonia-Anhalt', 'Schleswig-Holstein', 'Turingia',
    ],
    'state'
  ),
  ...r(
    'IT',
    [
      'Abruzos', 'Apulia', 'Basilicata', 'Calabria', 'Campania', 'Cerdeña',
      'Emilia-Romaña', 'Friuli-Venecia Julia', 'Lacio', 'Liguria',
      'Lombardía', 'Marcas', 'Molise', 'Piamonte', 'Sicilia', 'Toscana',
      'Trentino-Alto Adigio', 'Umbría', 'Valle de Aosta', 'Véneto',
    ],
    'region'
  ),
  ...r('GB', ['Inglaterra', 'Escocia', 'Gales', 'Irlanda del Norte'], 'country'),
  ...r(
    'PT',
    [
      'Norte', 'Centro', 'Área Metropolitana de Lisboa', 'Alentejo',
      'Algarve', 'Azores', 'Madeira',
    ],
    'region'
  ),
  ...r(
    'CH',
    [
      'Zúrich', 'Berna', 'Lucerna', 'Uri', 'Schwyz', 'Glaris', 'Zug',
      'Friburgo', 'Soleura', 'Basilea', 'Schaffhausen', 'Sankt Gallen',
      'Grisones', 'Argovia', 'Turgovia', 'Tesino', 'Vaud', 'Valais',
      'Neuchâtel', 'Ginebra', 'Jura',
    ],
    'canton'
  ),
  ...r(
    'CA',
    [
      'Alberta', 'Columbia Británica', 'Manitoba', 'Nuevo Brunswick',
      'Terranova y Labrador', 'Nueva Escocia', 'Ontario',
      'Isla del Príncipe Eduardo', 'Quebec', 'Saskatchewan',
      'Territorios del Noroeste', 'Nunavut', 'Yukón',
    ],
    'province'
  ),
  ...r(
    'JP',
    [
      'Hokkaido', 'Aomori', 'Miyagi', 'Tokio', 'Kanagawa', 'Aichi',
      'Kioto', 'Osaka', 'Hyogo', 'Nara', 'Hiroshima', 'Fukuoka',
      'Nagasaki', 'Okinawa', 'Nagano', 'Ishikawa', 'Shizuoka', 'Chiba',
    ],
    'prefecture'
  ),
  ...r(
    'MX',
    [
      'Ciudad de México', 'Jalisco', 'Nuevo León', 'Quintana Roo', 'Yucatán',
      'Oaxaca', 'Chiapas', 'Puebla', 'Guanajuato', 'Baja California',
      'Baja California Sur', 'Veracruz', 'Sinaloa', 'Sonora', 'Chihuahua',
      'Querétaro', 'Michoacán', 'Guerrero', 'Morelos',
    ],
    'state'
  ),
  ...r(
    'AR',
    [
      'Buenos Aires (CABA)', 'Prov. de Buenos Aires', 'Córdoba', 'Santa Fe',
      'Mendoza', 'Salta', 'Jujuy', 'Misiones', 'Río Negro', 'Neuquén',
      'Chubut', 'Santa Cruz', 'Tierra del Fuego', 'Tucumán',
    ],
    'province'
  ),
  ...r(
    'BR',
    [
      'São Paulo', 'Río de Janeiro', 'Minas Gerais', 'Bahía', 'Paraná',
      'Santa Catarina', 'Río Grande del Sur', 'Pernambuco', 'Ceará',
      'Amazonas', 'Distrito Federal', 'Pará', 'Mato Grosso do Sul',
    ],
    'state'
  ),
  ...r(
    'AU',
    [
      'Nueva Gales del Sur', 'Victoria', 'Queensland',
      'Australia Occidental', 'Australia Meridional', 'Tasmania',
      'Territorio del Norte', 'Territorio de la Capital Australiana',
    ],
    'state'
  ),
];

export const REGIONS_BY_COUNTRY: Record<string, RegionItem[]> = REGIONS.reduce(
  (acc, item) => {
    (acc[item.countryIso] ??= []).push(item);
    return acc;
  },
  {} as Record<string, RegionItem[]>
);
