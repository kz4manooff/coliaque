import { Doctor, MedicalSpecialty } from '../types';

export const MEDICAL_SPECIALTIES: ('Toutes' | MedicalSpecialty)[] = [
  'Toutes',
  'Gastro-entérologue',
  'Nutritionniste',
  'Pédiatre',
  'Allergologue',
  'Médecin généraliste',
];

export const MOROCCAN_MEDICAL_CITIES = [
  'Toutes',
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Fès',
  'Agadir',
];

/**
 * DONNÉES DE DÉMONSTRATION UNIQUEMENT.
 * Ces fiches servent à illustrer le fonctionnement de l'annuaire Coliaque.ma.
 * Aucune identité ni coordonnée médicale réelle n'est utilisée.
 */
export const DOCTORS_DEMO: Doctor[] = [
  {
    id: 'doc-demo-1',
    slug: 'cabinet-gastro-casablanca-demo',
    name: 'Dr. Amine El Idrissi (Profil démo)',
    specialty: 'Gastro-entérologue',
    city: 'Casablanca',
    neighborhood: 'Quartier Gauthier',
    addressDemo: 'Adresse de démonstration, Boulevard d’Anfa, Casablanca',
    phoneDemo: '05 XX XX XX 01 (démo)',
    emailDemo: 'gastro-casa@coliaque-demo.example',
    languages: ['Français', 'Arabe'],
    hoursDemo: 'Lun – Ven : 09h00 – 17h30 (horaires indicatifs)',
    summary:
      'Fiche de démonstration illustrant le profil d’un gastro-entérologue assurant le dépistage, la confirmation diagnostique et le suivi régulier de la maladie cœliaque chez l’adulte.',
    celiacFocus: [
      'Bilan sérologique et orientation endoscopique',
      'Suivi nutritionnel et contrôle des carences',
      'Accompagnement des formes atypiques ou familiales',
    ],
    consultationTypes: ['Au cabinet', 'Suivi de résultats'],
    preparationNotes:
      'Pour une première consultation cœliaque, il est généralement recommandé d’apporter vos analyses récentes et de ne pas interrompre la consommation de gluten avant l’avis du médecin.',
  },
  {
    id: 'doc-demo-2',
    slug: 'nutritionniste-rabat-demo',
    name: 'Mme Salma Benali (Profil démo)',
    specialty: 'Nutritionniste',
    city: 'Rabat',
    neighborhood: 'Quartier Agdal',
    addressDemo: 'Adresse de démonstration, Avenue Fal Ould Oumeir, Rabat',
    phoneDemo: '05 XX XX XX 02 (démo)',
    emailDemo: 'nutrition-rabat@coliaque-demo.example',
    languages: ['Français', 'Arabe', 'Anglais'],
    hoursDemo: 'Lun – Sam : 09h30 – 18h00 (horaires indicatifs)',
    summary:
      'Fiche de démonstration présentant un accompagnement diététique personnalisé pour équilibrer la cuisine marocaine au quotidien sans gluten et éviter les contaminations croisées.',
    celiacFocus: [
      'Lecture des étiquettes alimentaires et allergènes',
      'Réorganisation de la cuisine familiale anti-contamination',
      'Équilibre des repas sans gluten pour sportifs et enfants',
    ],
    consultationTypes: ['Au cabinet', 'Téléconsultation'],
    preparationNotes:
      'Préparez un journal alimentaire sur trois jours ainsi que la liste des produits que vous consommez habituellement afin de personnaliser votre suivi.',
  },
  {
    id: 'doc-demo-3',
    slug: 'pediatre-marrakech-demo',
    name: 'Dr. Nadia Chraibi (Profil démo)',
    specialty: 'Pédiatre',
    city: 'Marrakech',
    neighborhood: 'Quartier Guéliz',
    addressDemo: 'Adresse de démonstration, Avenue Mohammed V, Marrakech',
    phoneDemo: '05 XX XX XX 03 (démo)',
    emailDemo: 'pediatre-marrakech@coliaque-demo.example',
    languages: ['Français', 'Arabe'],
    hoursDemo: 'Lun – Ven : 09h00 – 16h30 (horaires indicatifs)',
    summary:
      'Fiche de démonstration dédiée au suivi pédiatrique des enfants et adolescents vivant avec une maladie cœliaque, avec attention portée à la croissance et à la vie scolaire.',
    celiacFocus: [
      'Suivi de la courbe de croissance et du fer',
      'Rédaction de projets d’accueil scolaire sans gluten',
      'Accompagnement des parents après le diagnostic',
    ],
    consultationTypes: ['Au cabinet'],
    preparationNotes:
      'Pensez à apporter le carnet de santé de l’enfant ainsi que les courriers du pédiatre ou gastro-entérologue référent.',
  },
  {
    id: 'doc-demo-4',
    slug: 'allergologue-tanger-demo',
    name: 'Dr. Karim Tazi (Profil démo)',
    specialty: 'Allergologue',
    city: 'Tanger',
    neighborhood: 'Quartier Iberia',
    addressDemo: 'Adresse de démonstration, Place de France, Tanger',
    phoneDemo: '05 XX XX XX 04 (démo)',
    emailDemo: 'allergo-tanger@coliaque-demo.example',
    languages: ['Français', 'Arabe', 'Espagnol'],
    hoursDemo: 'Lun – Ven : 09h00 – 17h00 (horaires indicatifs)',
    summary:
      'Fiche de démonstration illustrant la distinction entre allergie au blé, sensibilité au gluten non cœliaque et maladie cœliaque auto-immune.',
    celiacFocus: [
      'Bilan différentiel allergie au blé / intolérance',
      'Conseils en cas de poly-intolérances (lactose, fruits à coque)',
      'Orientation vers les spécialistes partenaires',
    ],
    consultationTypes: ['Au cabinet'],
    preparationNotes:
      'Notez l’historique de vos symptômes digestifs ou cutanés et le délai d’apparition après les repas.',
  },
  {
    id: 'doc-demo-5',
    slug: 'gastro-fes-demo',
    name: 'Dr. Youssef Bennani (Profil démo)',
    specialty: 'Gastro-entérologue',
    city: 'Fès',
    neighborhood: 'Ville Nouvelle',
    addressDemo: 'Adresse de démonstration, Boulevard Hassan II, Fès',
    phoneDemo: '05 XX XX XX 05 (démo)',
    emailDemo: 'gastro-fes@coliaque-demo.example',
    languages: ['Français', 'Arabe'],
    hoursDemo: 'Lun – Ven : 08h30 – 16h00 (horaires indicatifs)',
    summary:
      'Fiche de démonstration pour l’exploration des troubles digestifs chroniques, la confirmation de la maladie cœliaque et l’accompagnement long terme.',
    celiacFocus: [
      'Dépistage cœliaque chez les proches du 1er degré',
      'Surveillance des carences vitaminiques',
      'Coordination avec des diététiciens spécialisés',
    ],
    consultationTypes: ['Au cabinet'],
    preparationNotes:
      'Conservez vos anciens comptes rendus médicaux pour faciliter le suivi comparatif.',
  },
  {
    id: 'doc-demo-6',
    slug: 'generaliste-agadir-demo',
    name: 'Dr. Houda Amrani (Profil démo)',
    specialty: 'Médecin généraliste',
    city: 'Agadir',
    neighborhood: 'Quartier Talborjt',
    addressDemo: 'Adresse de démonstration, Avenue du Président Kennedy, Agadir',
    phoneDemo: '05 XX XX XX 06 (démo)',
    emailDemo: 'generaliste-agadir@coliaque-demo.example',
    languages: ['Français', 'Arabe', 'Amazighe'],
    hoursDemo: 'Lun – Sam : 09h00 – 17h00 (horaires indicatifs)',
    summary:
      'Fiche de démonstration mettant en avant le rôle essentiel du médecin de proximité dans l’orientation initiale vers le bilan cœliaque et le suivi global.',
    celiacFocus: [
      'Orientation vers les bilans de dépistage',
      'Suivi de la fatigue chronique et de l’anémie',
      'Accompagnement de la transition alimentaire',
    ],
    consultationTypes: ['Au cabinet', 'Téléconsultation'],
    preparationNotes:
      'Listez vos traitements ou compléments alimentaires actuels avant le rendez-vous.',
  },
];
