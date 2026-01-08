import React, { useEffect, useState } from 'react';
import { dbGetSettings, SocialLink } from '@neximine/shared';
import { Send, Mail, Facebook, MessageCircle, ExternalLink } from 'lucide-react';

export const SocialHub: React.FC = () => {
  const [links, setLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    const settings = dbGetSettings();
    setLinks(settings.social_links.filter(l => l.enabled));
  }, []);

  const getIcon = (platform: string) => {
    switch(platform) {
      case 'Telegram': return <Send size={24} />;
      case 'WhatsApp': return <MessageCircle size={24} />;
      case 'Email': return <Mail size={24} />;
      case 'Facebook': return <Facebook size={24} />;
      default: return <ExternalLink size={24} />;
    }
  };

  const getColor = (platform: string) => {
    switch(platform) {
      case 'Telegram': return 'bg-[#0088cc] hover:bg-[#007dbb]';
      case 'WhatsApp': return 'bg-[#25D366] hover:bg-[#20bd5a]';
      case 'Email': return 'bg-slate-600 hover:bg-slate-700';
      case 'Facebook': return 'bg-[#1877F2] hover:bg-[#166fe5]';
      default: return 'bg-purple-600 hover:bg-purple-700';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] max-w-3xl mx-auto text-center">
      <div className="mb-10">
        <h2 className="text-3xl font-bold mb-4">Support & Community</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          Need a Premium Key? Have questions? Connect with our team through the official channels below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-4 p-6 rounded-2xl text-white shadow-lg transform transition-all hover:scale-105 ${getColor(link.platform)}`}
          >
            <div className="bg-white/20 p-3 rounded-xl">
              {getIcon(link.platform)}
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg">{link.platform}</h3>
              <p className="text-white/80 text-sm">Click to connect</p>
            </div>
          </a>
        ))}

        {links.length === 0 && (
          <div className="col-span-full p-8 border border-dashed border-gray-300 dark:border-slate-700 rounded-xl">
            <p className="text-gray-400">No support channels are currently active.</p>
          </div>
        )}
      </div>
    </div>
  );
};