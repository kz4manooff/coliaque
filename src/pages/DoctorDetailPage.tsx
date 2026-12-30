import { ArrowLeft, Clock, Info, Mail, MapPin, Phone } from 'lucide-react';
import { DOCTORS_DEMO } from '../data/doctors';

interface DoctorDetailPageProps {
  slug?: string;
  onBack: () => void;
}

export function DoctorDetailPage({ slug, onBack }: DoctorDetailPageProps) {
  const doctor = DOCTORS_DEMO.find((d) => d.slug === slug) || DOCTORS_DEMO[0];

  return (
    <div className="page-enter max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4E6056] hover:text-[#07552F] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour à l’annuaire médical</span>
      </button>

      <div className="mb-6 p-4 rounded-xl bg-[#E6F0D7]/65 border border-[#07552F]/15 flex items-start gap-3 text-sm text-[#07552F]">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          <strong>Fiche de démonstration :</strong> Ce profil utilise des informations fictives à titre illustratif. Aucun numéro de téléphone ni adresse e-mail réelle n’est affiché.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#07552F]/10 p-6 sm:p-10">
        <div className="border-b border-[#07552F]/10 pb-6">
          <p className="text-sm text-[#4E6056]">
            <span>{doctor.specialty}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{doctor.city}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Profil démo</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#07552F]">
            {doctor.name}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#4E6056] max-w-2xl">
            {doctor.summary}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-7 space-y-6">
            <section>
              <h2 className="font-display text-xl font-semibold text-[#14221B]">
                Axes d’accompagnement cœliaque
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4E6056]">
                {doctor.celiacFocus.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#78B943] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="pt-4 border-t border-[#07552F]/10">
              <h2 className="font-display text-xl font-semibold text-[#14221B]">
                Préparer votre première consultation
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E6056]">
                {doctor.preparationNotes}
              </p>
            </section>

            <section className="pt-4 border-t border-[#07552F]/10">
              <h2 className="text-sm font-semibold text-[#14221B]">Langues parlées & formats</h2>
              <p className="mt-1.5 text-sm text-[#4E6056]">
                {doctor.languages.join(' · ')} — {doctor.consultationTypes.join(' / ')}
              </p>
            </section>
          </div>

          <aside className="md:col-span-5 bg-[#F8F7F2] rounded-xl border border-[#07552F]/10 p-6 space-y-4 h-fit">
            <h2 className="text-sm font-semibold text-[#07552F]">
              Coordonnées indicatives (démo)
            </h2>
            <ul className="space-y-3.5 text-sm text-[#14221B]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#07552F] shrink-0 mt-0.5" />
                <span>{doctor.addressDemo}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#07552F] shrink-0" />
                <span className="tabular-nums">{doctor.phoneDemo}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#07552F] shrink-0" />
                <span className="break-all">{doctor.emailDemo}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#07552F] shrink-0 mt-0.5" />
                <span className="text-[#4E6056]">{doctor.hoursDemo}</span>
              </li>
            </ul>
            <p className="text-xs text-[#4E6056] pt-3 border-t border-[#07552F]/10 leading-relaxed">
              Vous êtes professionnel de santé au Maroc et souhaitez rejoindre l’annuaire vérifié Coliaque.ma ? Contactez notre équipe via la page Livraison & Support.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
