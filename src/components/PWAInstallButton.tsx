import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {compact ? (
        <button
          onClick={handleClick}
          className="p-1.5 rounded border border-[#D4A24E]/30 bg-[#191C22] text-[#EAB656] hover:bg-[#D4A24E]/15 transition-colors cursor-pointer"
          title="Install app on Android or desktop"
        >
          <Download className="w-3.5 h-3.5" />
        </button>
      ) : (
        <button
          onClick={handleClick}
          className="w-full sm:w-auto px-5 py-2.5 rounded text-sm font-medium border border-[#D4A24E]/45 text-[#EAB656] hover:bg-[#D4A24E]/14 transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4" />
          <span>{isInstallable ? 'Install App' : 'Install on Android'}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-[#07090D]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="max-w-sm w-full bg-[#111318] border border-[#D4A24E]/45 rounded-lg p-5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#EAB656]" style={{ fontFamily: 'var(--font-display)' }}>
                Install Deep Base
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                className="text-[#9C9486] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-xs text-[#CFC4B0] list-decimal list-inside leading-relaxed">
                <li>Tap the <strong>Share</strong> button in Safari.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch fullscreen offline.</li>
              </ol>
            ) : isAndroid ? (
              <ol className="space-y-2 text-xs text-[#CFC4B0] list-decimal list-inside leading-relaxed">
                <li>Open this link in <strong>Chrome</strong> on Android.</li>
                <li>Tap the <strong>three-dot menu</strong> in the top-right corner.</li>
                <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).</li>
              </ol>
            ) : (
              <ol className="space-y-2 text-xs text-[#CFC4B0] list-decimal list-inside leading-relaxed">
                <li>On Android Chrome, open this app&apos;s URL.</li>
                <li>Tap the browser menu and select <strong>Install app</strong>.</li>
                <li>It runs fullscreen offline with its own icon and saves locally.</li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full py-2 rounded text-xs font-semibold bg-[#D4A24E] text-[#111317] hover:bg-[#EAB656] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded border border-[#D4A24E]/40 bg-[#1B1710]/95 px-3 py-1.5 text-[11px] font-medium text-[#FDE68A] shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline mode — local saves active</span>
    </div>
  );
};
