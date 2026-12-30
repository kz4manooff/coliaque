import { Mail, MapPin, Phone } from 'lucide-react';
import { RouteView, WebsiteSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings?: WebsiteSettings;
  onNavigate: (view: RouteView) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#07552F] text-[#E6F0D7] mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#78B943] rounded-md"
            >
              <BrandLogo variant="light" />
            </button>
            <p className="text-sm leading-relaxed text-[#E6F0D7]/90 max-w-xs">
              Le sans gluten, autrement ! Une plateforme marocaine dédiée au bien-être des personnes cœliaques et de tous ceux qui cuisinent sans gluten.
            </p>
            <p className="font-display italic text-[15px] text-white">
              {settings?.heroSubtitle || 'Mangez librement. Vivez sereinement.'}
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-white">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-[#E6F0D7]/85">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-white transition-colors">
                  Accueil
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('boutique')} className="hover:text-white transition-colors">
                  Boutique sans gluten
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('recettes')} className="hover:text-white transition-colors">
                  Recettes sans gluten
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('annuaire')} className="hover:text-white transition-colors">
                  Annuaire médical
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-white">Informations</h3>
            <ul className="space-y-2.5 text-sm text-[#E6F0D7]/85">
              <li>
                <button type="button" onClick={() => onNavigate('livraison')} className="hover:text-white transition-colors">
                  Livraison partout au Maroc
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('livraison')} className="hover:text-white transition-colors">
                  Suivre une commande
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('a-propos')} className="hover:text-white transition-colors">
                  Notre histoire et nos valeurs
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-white">Service client</h3>
            <ul className="space-y-2.5 text-sm text-[#E6F0D7]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#A8DF76]" />
                <span>{settings?.contactLocation || 'Casablanca · Expédition nationale partout au Maroc'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0 text-[#A8DF76]" />
                <span>{settings?.contactEmail || 'bonjour@coliaque.ma'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-[#A8DF76]" />
                <span>{settings?.contactHours || 'Support lun–sam · 9h00 – 18h30'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#E6F0D7]/80">
          <p>© {new Date().getFullYear()} www.Coliaque.ma — Tous droits réservés.</p>
          <p>Les informations médicales présentées sont à titre indicatif et ne remplacent pas un avis médical.</p>
        </div>
      </div>
    </footer>
  );
}
