import { ArrowLeft, Wand2 } from 'lucide-react';
import NikahTemplate from './NikahTemplate';
import { DesignStrip } from '../DesignStrip';

// /nikah ("Test wedding"): the sample couple, every other Nikah design in a row underneath,
// and the same action bar as the in-app design demos.
export default function NikahDemoPage() {
  return (
    <div className="h-dvh flex flex-col overflow-hidden" style={{ ['--nk-h' as any]: 'calc(100dvh - 180px)' }}>
      {/* The transform keeps the template's fixed parts (cover, petals, sound button) above the bar. */}
      <div className="flex-1 min-h-0 relative overflow-hidden" style={{ transform: 'translateZ(0)' }}>
        <div className="h-full overflow-y-auto">
          <NikahTemplate />
        </div>
      </div>
      <DesignStrip style="nikah" selectedId="cloud-nikah" names={['Fidha', 'Kabeer']} onPick={t => { window.location.href = `/?demo=${t.id}`; }} />
      <div className="border-t border-gray-100 bg-white shrink-0 flex items-center justify-between gap-3 px-4 md:px-6 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
        style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
        <a href="/" aria-label="Back to home" className="bg-gray-100 text-gray-800 px-4 md:px-5 py-3 rounded-full font-bold hover:bg-gray-200 transition-colors flex items-center gap-2">
          <ArrowLeft size={18} /> <span className="hidden sm:inline">Back</span>
        </a>
        <a href="/?create=cloud-nikah" className="flex-1 sm:flex-none bg-[#1f3358] text-white px-5 md:px-7 py-3 rounded-full font-bold hover:brightness-110 transition flex items-center justify-center gap-2 shadow-md">
          <Wand2 size={18} /> Create &amp; invite yours
        </a>
      </div>
    </div>
  );
}
