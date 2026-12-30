import { OrderRecord, OrderStatus, OrderTimelineEvent, ShippingZone } from '../types';

export const FREE_SHIPPING_THRESHOLD = 350;

export const SHIPPING_ZONES: ShippingZone[] = [
  {
    region: 'Grand Casablanca',
    cities: ['Casablanca', 'Mohammédia', 'Bouskoura', 'Dar Bouazza'],
    delay: '24 h ouvrées',
    fee: 25,
  },
  {
    region: 'Axe Rabat – Tanger – Fès',
    cities: ['Rabat', 'Salé', 'Témara', 'Kénitra', 'Tanger', 'Tétouan', 'Fès', 'Meknès'],
    delay: '24 à 48 h ouvrées',
    fee: 35,
  },
  {
    region: 'Centre & Sud du Maroc',
    cities: ['Marrakech', 'Agadir', 'Oujda', 'El Jadida', 'Safi', 'Beni Mellal', 'Nador', 'Laâyoune', 'Dakhla'],
    delay: '48 à 72 h ouvrées',
    fee: 40,
  },
];

export const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Fès',
  'Agadir',
  'Meknès',
  'Oujda',
  'Kénitra',
  'Tétouan',
  'Salé',
  'Témara',
  'Mohammédia',
  'El Jadida',
  'Safi',
  'Beni Mellal',
  'Nador',
  'Laâyoune',
  'Autre ville au Maroc',
];

export function calculateShippingFee(city: string, subtotal: number): { fee: number; delay: string } {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    const zone = SHIPPING_ZONES.find((z) => z.cities.includes(city));
    return { fee: 0, delay: zone ? zone.delay : '48 à 72 h ouvrées' };
  }
  const zone = SHIPPING_ZONES.find((z) => z.cities.includes(city));
  if (zone) {
    return { fee: zone.fee, delay: zone.delay };
  }
  return { fee: 40, delay: '48 à 72 h ouvrées' };
}

export function getOrderStatusLabel(status: string): string {
  switch (status) {
    case 'en_attente':
      return 'En attente';
    case 'confirmee':
    case 'confirmée':
      return 'Confirmée';
    case 'préparation':
      return 'En préparation';
    case 'expediee':
    case 'expédiée':
      return 'Expédiée';
    case 'livraison':
      return 'En cours de livraison';
    case 'livree':
    case 'livrée':
      return 'Livrée';
    case 'annulee':
      return 'Annulée';
    default:
      return status;
  }
}

export function buildOrderTimeline(status: string, createdAtLabel: string): OrderTimelineEvent[] {
  if (status === 'annulee') {
    return [
      {
        status: 'en_attente',
        label: 'Commande enregistrée',
        description: 'Votre commande a été enregistrée initialement.',
        dateLabel: createdAtLabel,
        completed: true,
      },
      {
        status: 'annulee',
        label: 'Commande annulée',
        description: 'Cette commande a été annulée. Contactez notre support pour plus de détails.',
        completed: true,
        current: true,
      },
    ];
  }

  const normalizedMap: Record<string, number> = {
    en_attente: 0,
    confirmée: 1,
    confirmee: 1,
    préparation: 1,
    expédiée: 2,
    expediee: 2,
    livraison: 3,
    livrée: 4,
    livree: 4,
  };
  const currentIdx = normalizedMap[status] ?? 0;

  const steps: { status: OrderStatus; label: string; description: string }[] = [
    {
      status: 'confirmée',
      label: 'Commande enregistrée (en attente)',
      description: 'Votre commande a bien été reçue pour paiement à la livraison.',
    },
    {
      status: 'préparation',
      label: 'Confirmée & préparation sans gluten',
      description: 'Vérification des lots et emballage protecteur dédié à l’abri du gluten.',
    },
    {
      status: 'expédiée',
      label: 'Remise au transporteur',
      description: 'Votre colis a quitté notre entrepôt de Casablanca.',
    },
    {
      status: 'livraison',
      label: 'En cours de livraison',
      description: 'Le livreur vous contactera par téléphone avant son passage.',
    },
    {
      status: 'livrée',
      label: 'Colis livré',
      description: 'Remise effectuée et paiement à la livraison réglé.',
    },
  ];

  return steps.map((step, index) => ({
    ...step,
    dateLabel: index === 0 ? createdAtLabel : undefined,
    completed: index <= currentIdx,
    current: index === currentIdx,
  }));
}

export const DEMO_ORDERS: OrderRecord[] = [
  {
    orderCode: 'CLQ-2026-1042',
    createdAt: '2026-12-28T10:15:00.000Z',
    customerName: 'Commande de démonstration',
    phone: '06 XX XX XX XX',
    city: 'Rabat',
    address: 'Quartier Agdal (exemple de suivi)',
    paymentMethod: 'Paiement à la livraison',
    subtotal: 208.95,
    shippingFee: 35,
    total: 243.95,
    estimatedWindow: '24 à 48 h ouvrées',
    status: 'expédiée',
    isDemo: true,
    items: [
      {
        productId: 'prod-schar-mix-b',
        name: 'Farine Schär Mix B',
        weight: '1 kg',
        unitPrice: 68.0,
        quantity: 1,
      },
      {
        productId: 'prod-schar-mix-c',
        name: 'Farine Schär Mix C',
        weight: '1 kg',
        unitPrice: 78.0,
        quantity: 1,
      },
      {
        productId: 'prod-barilla-penne',
        name: 'Pâtes Barilla Penne Rigate',
        weight: '400 g',
        unitPrice: 62.95,
        quantity: 1,
      },
    ],
  },
  {
    orderCode: 'CLQ-2026-1089',
    createdAt: '2026-12-25T14:30:00.000Z',
    customerName: 'Commande de démonstration',
    phone: '06 XX XX XX XX',
    city: 'Casablanca',
    address: 'Maârif (exemple de suivi)',
    paymentMethod: 'Paiement à la livraison',
    subtotal: 123.0,
    shippingFee: 25,
    total: 148.0,
    estimatedWindow: 'Livrée en 24 h',
    status: 'livrée',
    isDemo: true,
    items: [
      {
        productId: 'prod-schar-mix-b',
        name: 'Farine Schär Mix B',
        weight: '1 kg',
        unitPrice: 68.0,
        quantity: 1,
      },
      {
        productId: 'prod-gullon-dibus',
        name: 'Biscuits Gullón Dibus',
        weight: '250 g',
        unitPrice: 27.5,
        quantity: 2,
      },
    ],
  },
];
