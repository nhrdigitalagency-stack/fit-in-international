import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { CONTACT_INFO, getPageWhatsappMessage } from '../../data/contact';
import { trackEvent } from '../../lib/analytics';
import { Lang } from '../../types';

interface WhatsAppButtonProps {
  lang: Lang;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ lang }) => {
  const { pathname } = useLocation();
  const message = getPageWhatsappMessage(pathname, lang);
  const href = `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackEvent('click_whatsapp', {
          action_location: 'floating_button',
          page_path: pathname,
          language: lang,
        })
      }
      aria-label={lang === 'fr' ? 'Contacter FIT IN sur WhatsApp' : 'Contact FIT IN on WhatsApp'}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 rounded-full border border-[#081B48]/15 dark:border-white/20 bg-[#081B48] dark:bg-[#2463BF] px-4 py-2.5 text-xs font-medium text-white shadow-lg transition-transform duration-200 hover:scale-[1.03] hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
