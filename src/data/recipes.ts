import { Recipe, RecipeCategory } from '../types';
import { BREAD_RECIPE_IMAGE, CAKE_RECIPE_IMAGE } from '../constants/branding';

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  'Toutes',
  'Petit-déjeuner',
  'Pâtisserie',
  'Boulangerie',
  'Plats salés',
];

export const RECIPES: Recipe[] = [
  {
    id: 'rec-pancakes',
    slug: 'pancakes-sans-gluten',
    title: 'Pancakes sans gluten',
    category: 'Petit-déjeuner',
    prepTime: '10 min',
    cookTime: '12 min',
    totalTime: '22 min',
    difficulty: 'Facile',
    baseServings: 4,
    shortDescription:
      'Des pancakes épais, dorés et aériens prêts en quelques minutes avec la farine Mix C.',
    intro:
      'Le secret de pancakes sans gluten vraiment moelleux réside dans un court temps de repos qui permet à la farine de riz et au maïs de bien s’hydrater. Servez-les tièdes avec du miel d’oranger marocain, des fruits frais ou une touche de pâte à tartiner aux noisettes.',
    ingredients: [
      { amount: 200, unit: 'g', item: 'farine Schär Mix C sans gluten' },
      { amount: 2, unit: 'c. à café', item: 'levure chimique certifiée sans gluten' },
      { amount: 2, unit: 'c. à soupe', item: 'sucre de canne' },
      { amount: 2, unit: '', item: 'œufs frais à température ambiante' },
      { amount: 250, unit: 'ml', item: 'lait (ou boisson végétale amande/riz)' },
      { amount: 30, unit: 'g', item: 'beurre fondu ou huile douce' },
      { item: '1 pincée de sel et quelques gouttes d’extrait de vanille' },
    ],
    steps: [
      {
        title: 'Mélanger les ingrédients secs',
        detail:
          'Dans un grand saladier, tamisez la farine Mix C, la levure sans gluten, le sucre et la pincée de sel pour éviter les grumeaux.',
      },
      {
        title: 'Incorporer les liquides',
        detail:
          'Battez les œufs avec le lait, le beurre fondu refroidi et la vanille, puis versez progressivement sur les poudres en fouettant jusqu’à obtenir une pâte lisse.',
      },
      {
        title: 'Laisser reposer',
        detail:
          'Laissez reposer 10 minutes à température ambiante : la pâte épaissit légèrement pour donner des pancakes bien gonflés.',
      },
      {
        title: 'Cuire à feu moyen-doux',
        detail:
          'Déposez une petite louche de pâte dans une poêle légèrement huilée. Dès que des bulles apparaissent en surface, retournez et dorez 1 à 2 minutes de l’autre côté.',
      },
    ],
    tip: 'Pour une variante marocaine parfumée, remplacez la vanille par 1 cuillère à café d’eau de fleur d’oranger et parsemez d’amandes effilées.',
    relatedProductIds: ['prod-schar-mix-c', 'prod-pate-tartiner-noisette'],
    visualVariant: 'pancakes',
  },
  {
    id: 'rec-gateau-chocolat',
    slug: 'gateau-au-chocolat-sans-gluten',
    title: 'Gâteau au chocolat sans gluten',
    category: 'Pâtisserie',
    prepTime: '15 min',
    cookTime: '30 min',
    totalTime: '45 min',
    difficulty: 'Facile',
    baseServings: 8,
    shortDescription:
      'Un gâteau intense au chocolat noir et ganache brillante, fondant à cœur et naturellement léger.',
    intro:
      'Idéal pour un anniversaire ou le thé de l’après-midi, ce gâteau réunit chocolat noir à 70 %, poudre d’amande et une touche de farine Mix C pour un équilibre parfait entre fondant et tenue à la découpe.',
    ingredients: [
      { amount: 200, unit: 'g', item: 'chocolat noir pâtissier certifié sans gluten' },
      { amount: 120, unit: 'g', item: 'beurre doux (ou huile de coco désodorisée)' },
      { amount: 4, unit: '', item: 'œufs' },
      { amount: 130, unit: 'g', item: 'sucre complet ou cassonade' },
      { amount: 80, unit: 'g', item: 'farine Schär Mix C sans gluten' },
      { amount: 50, unit: 'g', item: 'poudre d’amande fine' },
      { item: '1 cuillère à soupe de cacao non sucré pour le dressage' },
    ],
    steps: [
      {
        title: 'Préchauffer et chemiser',
        detail:
          'Préchauffez le four à 180 °C. Chemisez un moule rond de 20 cm avec du papier cuisson sans graisser excessivement les bords.',
      },
      {
        title: 'Faire fondre le chocolat',
        detail:
          'Au bain-marie, faites fondre le chocolat cassé en morceaux avec le beurre jusqu’à obtenir une préparation lisse et brillante. Laissez tiédir.',
      },
      {
        title: 'Blanchir les œufs',
        detail:
          'Fouettez les œufs avec le sucre pendant 2 minutes jusqu’à ce que le mélange éclaircisse, puis ajoutez le chocolat tiédi.',
      },
      {
        title: 'Assembler et cuire',
        detail:
          'Incorporez délicatement la farine Mix C et la poudre d’amande. Versez dans le moule et enfournez 26 à 30 minutes. Le cœur doit rester légèrement fondant.',
      },
    ],
    tip: 'Laissez le gâteau reposer 20 minutes hors du four avant de démouler, puis saupoudrez de cacao et décorez d’une feuille de menthe fraîche.',
    relatedProductIds: ['prod-schar-mix-c', 'prod-muffins-chocolat'],
    image: CAKE_RECIPE_IMAGE,
  },
  {
    id: 'rec-pain-maison',
    slug: 'pain-maison-sans-gluten',
    title: 'Pain maison sans gluten',
    category: 'Boulangerie',
    prepTime: '20 min',
    cookTime: '45 min',
    totalTime: '1 h 50',
    difficulty: 'Intermédiaire',
    baseServings: 6,
    shortDescription:
      'Une miche rustique à la croûte dorée et à la mie aérée, réalisée avec la farine Mix B.',
    intro:
      'Réussir son pain sans gluten chez soi devient accessible grâce à une hydratation maîtrisée et une cuisson à l’étouffée (ou avec un bol d’eau chaude dans le four) qui développe une croûte fine et craquante.',
    ingredients: [
      { amount: 500, unit: 'g', item: 'farine Schär Mix B sans gluten' },
      { amount: 420, unit: 'ml', item: 'eau tiède (35 °C environ)' },
      { amount: 10, unit: 'g', item: 'levure boulangère sèche sans gluten' },
      { amount: 2, unit: 'c. à soupe', item: 'huile d’olive extra vierge du Maroc' },
      { amount: 1, unit: 'c. à café', item: 'miel ou sucre (pour activer la levure)' },
      { amount: 10, unit: 'g', item: 'sel fin' },
    ],
    steps: [
      {
        title: 'Activer la levure',
        detail:
          'Diluez la levure et le miel dans 100 ml d’eau tiède. Laissez reposer 10 minutes jusqu’à apparition d’une mousse fine en surface.',
      },
      {
        title: 'Hydrater et pétrir',
        detail:
          'Versez la farine Mix B dans le bol du robot. Ajoutez le mélange levure, le reste d’eau tiède et l’huile d’olive. Pétrissez 6 minutes à vitesse moyenne, puis ajoutez le sel en fin de pétrissage.',
      },
      {
        title: 'Façonner et laisser lever',
        detail:
          'Avec les mains légèrement huilées, formez une boule régulière sur une plaque recouverte de papier cuisson. Couvrez et laissez lever 45 à 55 minutes dans un endroit tiède.',
      },
      {
        title: 'Cuire à vapeur douce',
        detail:
          'Préchauffez le four à 210 °C avec un petit ramequin d’eau chaude sur la sole. Saupoudrez d’un voile de farine de riz, grignez le dessus et cuisez 40 à 45 minutes.',
      },
    ],
    tip: 'Attendez le refroidissement complet (au moins 1 heure) sur une grille avant de trancher afin de préserver tout le moelleux de la mie.',
    relatedProductIds: ['prod-schar-mix-b', 'prod-farine-amande-riz'],
    image: BREAD_RECIPE_IMAGE,
  },
  {
    id: 'rec-pizza',
    slug: 'pizza-sans-gluten',
    title: 'Pizza sans gluten',
    category: 'Plats salés',
    prepTime: '20 min',
    cookTime: '15 min',
    totalTime: '1 h 15',
    difficulty: 'Intermédiaire',
    baseServings: 4,
    shortDescription:
      'Pâte fine et croustillante sur les bords, prête à accueillir sauce tomate maison et origan.',
    intro:
      'Fini les pâtes à pizza cassantes : grâce à la farine Schär Mix B et un filet d’huile d’olive, cette base s’étale facilement entre deux feuilles de papier cuisson et dore magnifiquement à four chaud.',
    ingredients: [
      { amount: 300, unit: 'g', item: 'farine Schär Mix B sans gluten' },
      { amount: 210, unit: 'ml', item: 'eau tiède' },
      { amount: 7, unit: 'g', item: 'levure boulangère sèche sans gluten' },
      { amount: 2, unit: 'c. à soupe', item: 'huile d’olive extra vierge' },
      { amount: 6, unit: 'g', item: 'sel fin' },
      { amount: 180, unit: 'g', item: 'sauce tomate maison à l’origan' },
      { amount: 150, unit: 'g', item: 'mozzarella râpée et olives noires' },
    ],
    steps: [
      {
        title: 'Préparer la pâte',
        detail:
          'Mélangez la levure dans l’eau tiède. Versez dans la farine Mix B avec l’huile d’olive et le sel, puis travaillez 5 minutes jusqu’à obtenir une boule souple.',
      },
      {
        title: 'Première pousse',
        detail:
          'Couvrez le saladier d’un linge propre et laissez reposer 40 minutes à l’abri des courants d’air.',
      },
      {
        title: 'Étaler sans coller',
        detail:
          'Étalez la pâte avec un peu d’huile d’olive directement sur le papier cuisson en laissant un léger rebord pour une croûte gonflée.',
      },
      {
        title: 'Garnir et enfourner',
        detail:
          'Étalez la sauce tomate, ajoutez la mozzarella et vos garnitures. Enfournez à 220 °C pendant 12 à 15 minutes sur la plaque déjà bien chaude.',
      },
    ],
    tip: 'Pour une croûte encore plus croustillante, pré-cuisez la pâte nue 4 minutes avant d’ajouter la sauce tomate et le fromage.',
    relatedProductIds: ['prod-schar-mix-b', 'prod-crackers-romarin'],
    visualVariant: 'pizza',
  },
  {
    id: 'rec-cookies',
    slug: 'cookies-sans-gluten',
    title: 'Cookies sans gluten',
    category: 'Pâtisserie',
    prepTime: '12 min',
    cookTime: '11 min',
    totalTime: '23 min',
    difficulty: 'Facile',
    baseServings: 12,
    shortDescription:
      'Bords croquants et cœur tendre aux pépites de chocolat noir et éclats de noix ou d’amandes.',
    intro:
      'Ces cookies express sans gluten réunissent une texture de boulangerie artisanale et des ingrédients du quotidien. Ils se conservent quatre jours dans une boîte métallique hermétique.',
    ingredients: [
      { amount: 180, unit: 'g', item: 'farine Schär Mix C sans gluten' },
      { amount: 90, unit: 'g', item: 'beurre mou demi-sel' },
      { amount: 100, unit: 'g', item: 'sucre brun (vergeoise ou cassonade)' },
      { amount: 1, unit: '', item: 'œuf moyen' },
      { amount: 1, unit: 'c. à café', item: 'extrait naturel de vanille' },
      { amount: 120, unit: 'g', item: 'pépites de chocolat noir sans gluten' },
      { amount: 40, unit: 'g', item: 'noix ou amandes concassées (facultatif)' },
    ],
    steps: [
      {
        title: 'Crémer le beurre et le sucre',
        detail:
          'À la spatule, travaillez le beurre mou avec le sucre brun jusqu’à obtenir une crème souple.',
      },
      {
        title: 'Ajouter l’œuf et les poudres',
        detail:
          'Incorporez l’œuf et la vanille, puis ajoutez la farine Mix C en deux fois sans trop travailler la pâte.',
      },
      {
        title: 'Garnir de chocolat',
        detail:
          'Ajoutez les pépites de chocolat et les amandes concassées. Formez 12 petites boules espacées sur une plaque chemisée.',
      },
      {
        title: 'Cuisson précise',
        detail:
          'Enfournez à 180 °C pendant 10 à 11 minutes : les bords doivent être dorés et le centre encore souple (il figera en refroidissant).',
      },
    ],
    tip: 'Ajoutez une toute petite pincée de fleur de sel à la sortie du four pour relever les arômes du chocolat noir.',
    relatedProductIds: ['prod-schar-mix-c', 'prod-gullon-dibus'],
    visualVariant: 'cookies',
  },
  {
    id: 'rec-baghrir',
    slug: 'baghrir-sans-gluten',
    title: 'Baghrir sans gluten',
    category: 'Petit-déjeuner',
    prepTime: '10 min',
    cookTime: '15 min',
    totalTime: '40 min',
    difficulty: 'Facile',
    baseServings: 4,
    shortDescription:
      'Crêpes mille trous traditionnelles revisitées sans blé avec de la farine de riz et de maïs.',
    intro:
      'Un grand classique de la table marocaine parfaitement adaptable au régime sans gluten : la farine de riz complète et la fécule de maïs donnent une multitude de petits alvéoles légers prêts à accueillir miel et beurre fondu.',
    ingredients: [
      { amount: 200, unit: 'g', item: 'farine de riz complète sans gluten' },
      { amount: 100, unit: 'g', item: 'semoule ou farine de maïs très fine' },
      { amount: 500, unit: 'ml', item: 'eau tiède' },
      { amount: 1, unit: 'c. à café', item: 'levure boulangère sèche sans gluten' },
      { amount: 1, unit: 'c. à café', item: 'levure chimique sans gluten' },
      { item: '1 pincée de sel et 1 cuillère à café de sucre' },
    ],
    steps: [
      {
        title: 'Mixer tous les ingrédients',
        detail:
          'Placez la farine de riz, le maïs, l’eau tiède, la levure boulangère, le sucre et le sel dans un blender. Mixez 2 minutes pour une pâte mousseuse.',
      },
      {
        title: 'Ajouter la levure chimique et reposer',
        detail:
          'Ajoutez la levure chimique, mixez 10 secondes et laissez reposer 15 minutes dans un bol couvert.',
      },
      {
        title: 'Cuire sur une seule face',
        detail:
          'Versez une petite louche dans une poêle antiadhésive chaude. Laissez les petits trous se former sans retourner, puis déposez sur un linge propre.',
      },
    ],
    tip: 'Passez brièvement le dessous de la poêle sous l’eau froide entre chaque baghrir si elle chauffe trop fort afin de conserver des alvéoles réguliers.',
    relatedProductIds: ['prod-farine-amande-riz', 'prod-schar-mix-c'],
    visualVariant: 'baghrir',
  },
];
