import { useMemo, useState } from 'react';
import { ArrowRight, Info, MapPin, Search, X } from 'lucide-react';
import {
  DOCTORS_DEMO,
  MEDICAL_SPECIALTIES,
  MOROCCAN_MEDICAL_CITIES,
} from '../data/doctors';
import { MedicalSpecialty } from '../types';

interface DirectoryPageProps {
  onOpenDoctor: (slug: string) => void;
}

export function DirectoryPage({ onOpenDoctor }: DirectoryPageProps) {
  const [searchCityOrName, setSearchCityOrName] = useState('');
  const [selectedCity, setSelectedCity] = useState('Toutes');
  const [selectedSpecialty, setSelectedSpecialty] = useState<'Toutes' | MedicalSpecialty>('Toutes');

  const filteredDoctors = useMemo(() => {
    const query = searchCityOrName.trim().toLowerCase();
    return DOCTORS_DEMO.filter((doc) => {
      const cityMatch = selectedCity === 'Toutes' || doc.city === selectedCity;
      const specMatch = selectedSpecialty === 'Toutes' || doc.specialty === selectedSpecialty;
      const textMatch =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.city.toLowerCase().includes(query) ||
        doc.neighborhood.toLowerCase().includes(query) ||
        doc.specialty.toLowerCase().includes(query);
      return cityMatch && specMatch && textMatch;
    });
  }, [searchCityOrName, selectedCity, selectedSpecialty]);

  const resetFilters = () => {
    setSearchCityOrName('');
    setSelectedCity('Toutes');
    setSelectedSpecialty('Toutes');
  };

  return (
    <div className="page-enter max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl">
        <p className="text-sm text-[#4E6056]">Santé & maladie cœliaque au Maroc</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
          Annuaire médical
        </h1>
        <p className="mt-3 text-[15px] text-[#4E6056] leading-relaxed">
          Retrouvez des professionnels de santé sensibilisés au diagnostic et au suivi de la maladie cœliaque selon votre ville et votre besoin.
        </p>
      </div>

      {/* Clear honest demo notice */}
      <div className="mt-6 p-4 rounded-xl bg-[#E6F0D7]/65 border border-[#07552F]/15 flex items-start gap-3 text-sm text-[#07552F]">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Données de démonstration :</strong> Les profils et coordonnées affichés ci-dessous servent uniquement à présenter la structure de l’annuaire Coliaque.ma en attendant le référencement vérifié des praticiens partenaires.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 bg-white rounded-2xl border border-[#07552F]/10 p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#4E6056] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="dir-search" className="sr-only">
            Rechercher par ville ou praticien
          </label>
          <input
            id="dir-search"
            type="search"
            value={searchCityOrName}
            onChange={(e) => setSearchCityOrName(e.target.value)}
            placeholder="Rechercher par ville, quartier ou nom..."
            className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          />
          {searchCityOrName && (
            <button
              type="button"
              onClick={() => setSearchCityOrName('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4E6056]"
              aria-label="Effacer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-3">
          <label htmlFor="dir-city" className="sr-only">
            Ville
          </label>
          <select
            id="dir-city"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm font-medium text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            {MOROCCAN_MEDICAL_CITIES.map((city) => (
              <option key={city} value={city}>
                {city === 'Toutes' ? 'Toutes les villes' : city}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="dir-spec" className="sr-only">
            Spécialité médicale
          </label>
          <select
            id="dir-spec"
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value as 'Toutes' | MedicalSpecialty)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#07552F]/20 bg-[#F8F7F2] text-sm font-medium text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#78B943]"
          >
            {MEDICAL_SPECIALTIES.map((spec) => (
              <option key={spec} value={spec}>
                {spec === 'Toutes' ? 'Toutes les spécialités' : spec}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-[#4E6056] border-b border-[#07552F]/10 pb-3">
        <p className="tabular-nums">
          {filteredDoctors.length} profil{filteredDoctors.length > 1 ? 's' : ''} de démonstration
        </p>
        {(searchCityOrName || selectedCity !== 'Toutes' || selectedSpecialty !== 'Toutes') && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-[#07552F] hover:text-[#78B943]"
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {/* Results */}
      {filteredDoctors.length === 0 ? (
        <div className="mt-8 py-16 text-center bg-white rounded-2xl border border-[#07552F]/10 px-6">
          <h2 className="font-display text-2xl font-semibold text-[#14221B]">
            Aucun profil correspondant
          </h2>
          <p className="mt-2 text-sm text-[#4E6056]">
            Élargissez votre recherche à une autre ville ou spécialité.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-[#07552F] text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            Afficher tout l’annuaire
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => (
            <article
              key={doc.id}
              className="bg-white rounded-xl border border-[#07552F]/10 p-6 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07552F]/25"
            >
              <p className="text-xs text-[#4E6056]">
                <span>{doc.specialty}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Démo</span>
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#07552F] leading-snug">
                {doc.name}
              </h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[#14221B]">
                <MapPin className="w-4 h-4 text-[#78B943] shrink-0" />
                <span>
                  {doc.city} — {doc.neighborhood}
                </span>
              </p>
              <p className="mt-3 text-sm text-[#4E6056] line-clamp-3 leading-relaxed">
                {doc.summary}
              </p>
              <div className="mt-5 pt-4 border-t border-[#07552F]/10 space-y-1 text-xs text-[#4E6056]">
                <p>{doc.addressDemo}</p>
                <p className="tabular-nums">{doc.phoneDemo}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDoctor(doc.slug)}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#07552F] hover:text-[#78B943] transition-colors self-start"
              >
                <span>Consulter le profil</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
