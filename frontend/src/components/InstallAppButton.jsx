import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function InstallAppButton() {
  const { pushToast } = useToast();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      pushToast('Sri Ganesh Home Foods App installed! 🎉');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [pushToast]);

  if (!deferredPrompt || installed) return null;

  const handleInstall = async () => {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  return (
    <button
      type="button"
      onClick={handleInstall}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-turmeric hover:bg-amber-400 text-espresso text-xs font-extrabold shadow-sm transition-colors"
      title="Install Sri Ganesh Home Foods Mobile App"
    >
      <Download className="w-3.5 h-3.5" />
      <span className="hidden xl:inline">Install App</span>
    </button>
  );
}
