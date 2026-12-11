import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, Plus, X } from 'lucide-react';
import type { Section } from './templates';
import type { People } from './people';

export interface EditableEvent {
  occasion: string; groomName: string; brideName: string; groomParents: string; brideParents: string;
  date: string; time: string; location: string; schedule: string; menu: string;
  bannerImage: string; groomPhoto: string; bridePhoto: string; galleryPhotos: string[]; memoriesPhotos: string[];
  musicUrl: string; musicName: string;
  brideHouse: string; groomHouse: string; brideGrandparents: string; sharingHappiness: string;
}
type TextKey = { [K in keyof EditableEvent]: EditableEvent[K] extends string ? K : never }[keyof EditableEvent];
type ListKey = 'galleryPhotos' | 'memoriesPhotos';

const MAX_AUDIO = 700 * 1024; // same limit as the chat upload
const inputCls = 'w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[var(--accent)]';

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--accent-dark)] mb-3">{title}</h3>
    <div className="space-y-4">{children}</div>
  </section>
);

// One form with every detail of the invitation. Nothing changes until Save is tapped.
export const EditDetails = ({ data, people, has, nikah, musicOptions, compressOne, compressMany, onSave, onClose }: {
  data: EditableEvent;
  people: People;
  has: (s: Section) => boolean;
  nikah: boolean;
  musicOptions: { label: string; url: string }[];
  compressOne: (f: File) => Promise<string>;
  compressMany: (f: File[], limit: number) => Promise<{ photos: string[]; failed: number }>;
  // Throw to keep the form open and show the message.
  onSave: (changes: Partial<EditableEvent>) => Promise<void>;
  onClose: () => void;
}) => {
  // "Skip" is what the chat stores for skipped answers.
  const [draft, setDraft] = useState<EditableEvent>(() => Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, typeof v === 'string' && v.trim().toLowerCase() === 'skip' ? '' : v]),
  ) as unknown as EditableEvent);
  const [touched, setTouched] = useState<Set<keyof EditableEvent>>(new Set());
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const set = (c: Partial<EditableEvent>) => {
    setDraft(d => ({ ...d, ...c }));
    setTouched(t => new Set([...t, ...(Object.keys(c) as (keyof EditableEvent)[])]));
  };
  const close = () => {
    if (busy) return;
    if (touched.size === 0 || window.confirm('Close without saving your changes?')) onClose();
  };

  const text = (key: TextKey, label: string, opts: { type?: string; placeholder?: string; long?: boolean } = {}) => (
    <label key={key} className="block">
      <span className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</span>
      {opts.long
        ? <textarea rows={3} className={inputCls} value={draft[key] || ''} placeholder={opts.placeholder} onChange={e => set({ [key]: e.target.value })} />
        : <input type={opts.type || 'text'} className={inputCls} value={draft[key] || ''} placeholder={opts.placeholder} onChange={e => set({ [key]: e.target.value })} />}
    </label>
  );

  const pick = async (what: string, work: () => Promise<void>) => {
    setBusy(what); setError('');
    try { await work(); } catch { setError("That file couldn't be read. Please use a JPG or PNG photo."); }
    setBusy('');
  };

  const remove = (onClick: () => void, label: string) => (
    <button type="button" onClick={onClick} aria-label={label} className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white shadow border border-gray-200 text-gray-600 flex items-center justify-center"><X size={14} /></button>
  );
  const add = (label: string, multiple: boolean, onFiles: (f: File[]) => Promise<void>) => (
    <label className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 flex flex-col items-center justify-center text-xs font-semibold cursor-pointer hover:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]">
      {busy === label ? <Loader2 size={18} className="animate-spin" /> : <><Plus size={18} /> Add</>}
      <input type="file" accept="image/*" multiple={multiple} disabled={!!busy} aria-label={`Add ${label}`} className="sr-only"
        onChange={e => { const f = Array.from(e.target.files || []) as File[]; e.target.value = ''; if (f.length) pick(label, () => onFiles(f)); }} />
    </label>
  );
  const photo = (key: 'bannerImage' | 'groomPhoto' | 'bridePhoto', label: string) => (
    <div key={key}>
      <span className="block text-sm font-semibold text-gray-700 mb-2">{label}</span>
      {draft[key]
        ? <div className="relative w-20 h-20"><img src={draft[key]} alt={label} className="w-20 h-20 rounded-xl object-cover" />{remove(() => set({ [key]: '' }), `Remove ${label}`)}</div>
        : add(label, false, async f => set({ [key]: await compressOne(f[0]) }))}
    </div>
  );
  const photos = (key: ListKey, label: string, limit: number) => {
    const list = draft[key] || [];
    return (
      <div key={key}>
        <span className="block text-sm font-semibold text-gray-700 mb-2">{label} ({list.length}/{limit})</span>
        <div className="flex flex-wrap gap-3">
          {list.map((src, i) => (
            <div key={i} className="relative w-20 h-20"><img src={src} alt={`${label} ${i + 1}`} className="w-20 h-20 rounded-xl object-cover" />
              {remove(() => set({ [key]: list.filter((_, n) => n !== i) }), `Remove ${label} ${i + 1}`)}</div>
          ))}
          {list.length < limit && add(label, true, async f => {
            const r = await compressMany(f, limit - list.length);
            if (r.photos.length) set({ [key]: [...list, ...r.photos] });
            if (r.failed) setError(`${r.failed} photo${r.failed > 1 ? 's' : ''} couldn't be read. Please use JPG or PNG.`);
          })}
        </div>
      </div>
    );
  };

  const onAudio = (f?: File) => {
    if (!f) return;
    if (f.size > MAX_AUDIO) { setError('That song is too large. Please choose a file under 700KB, or pick one from the list.'); return; }
    setError('');
    const r = new FileReader();
    r.onload = () => set({ musicUrl: String(r.result), musicName: f.name });
    r.onerror = () => setError("That song couldn't be read. Please try another file.");
    r.readAsDataURL(f);
  };
  const known = musicOptions.some(m => m.url === draft.musicUrl);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!draft.groomName?.trim()) { setError(`Please enter the ${people.p1.toLowerCase()}'s name.`); return; }
    setBusy('save'); setError('');
    try {
      await onSave(Object.fromEntries([...touched].map(k => [k, draft[k]])) as Partial<EditableEvent>);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Could not save. Please try again.');
      setBusy('');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] bg-black/50 flex items-end sm:items-center justify-center sm:p-4" onKeyDown={e => e.key === 'Escape' && close()}>
      <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="edit-title"
        initial={{ y: 30 }} animate={{ y: 0 }} exit={{ y: 30 }}
        className="bg-white w-full max-w-xl max-h-[92dvh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 id="edit-title" className="text-xl font-bold text-gray-800">Edit details</h2>
          <button type="button" autoFocus onClick={close} aria-label="Close" className="p-2 rounded-full hover:bg-gray-100 text-gray-600"><X size={22} /></button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-6 space-y-8">
          <Group title="Names">
            {people.askEventName && text('occasion', 'Event name')}
            {text('groomName', people.couple ? `${people.p1}'s name` : people.p1)}
            {people.couple && text('brideName', `${people.p2}'s name`)}
            {has('couple') && people.parents && text('groomParents', `${people.p1}'s parents`)}
            {has('couple') && people.parents && text('brideParents', `${people.p2}'s parents`)}
          </Group>
          <Group title="When and where">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{text('date', 'Date', { type: 'date' })}{text('time', 'Time', { type: 'time' })}</div>
            {text('location', 'Venue', { placeholder: 'Venue name, town' })}
          </Group>
          {nikah && (
            <Group title="Family details (optional)">
              {text('brideHouse', "Bride's house", { placeholder: 'House name, town' })}
              {text('groomHouse', "Groom's house", { placeholder: 'House name, town' })}
              {text('brideGrandparents', "Bride's grandparents", { placeholder: 'Granddaughter of ...' })}
              {text('sharingHappiness', 'Sharing the happiness', { placeholder: 'Names of siblings or relatives' })}
            </Group>
          )}
          {/* The Cloud Nikah design has no schedule, menu, portrait or gallery sections. */}
          {!nikah && (has('schedule') || has('menu')) && (
            <Group title="Programme">
              {has('schedule') && text('schedule', 'Schedule', { long: true, placeholder: people.scheduleEx })}
              {has('menu') && text('menu', people.feast, { long: true })}
            </Group>
          )}
          <Group title="Photos">
            <div className="flex flex-wrap gap-6">
              {photo('bannerImage', 'Cover photo')}
              {!nikah && has('couple') && photo('groomPhoto', people.p1)}
              {!nikah && has('couple') && people.couple && photo('bridePhoto', people.p2 || '')}
            </div>
            {!nikah && has('gallery') && photos('galleryPhotos', 'Gallery', 4)}
            {!nikah && has('memories') && photos('memoriesPhotos', 'Memories', 10)}
          </Group>
          {has('music') && (
            <Group title="Music">
              <label className="block">
                <span className="block text-sm font-semibold text-gray-700 mb-1.5">Song</span>
                <select className={inputCls} value={draft.musicUrl || ''}
                  onChange={e => set({ musicUrl: e.target.value, musicName: musicOptions.find(m => m.url === e.target.value)?.label || '' })}>
                  <option value="">No music</option>
                  {musicOptions.map(m => <option key={m.url} value={m.url}>{m.label}</option>)}
                  {draft.musicUrl && !known && <option value={draft.musicUrl}>{draft.musicName || 'Your song'}</option>}
                </select>
              </label>
              <label className="block">
                <span className="block text-sm font-semibold text-gray-700 mb-1.5">Or upload your own (under 700KB)</span>
                <input type="file" accept="audio/*" className="text-sm text-gray-600 max-w-full" onChange={e => onAudio(e.target.files?.[0])} />
              </label>
            </Group>
          )}
        </div>

        <div className="border-t border-gray-100 px-6 py-4" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>
          {error && <p role="alert" className="text-sm text-red-700 mb-3">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={close} className="px-5 py-3 rounded-full font-bold text-gray-600 hover:bg-gray-100">Cancel</button>
            <button type="submit" disabled={!!busy} className="bg-[var(--accent)] text-white px-6 py-3 rounded-full font-bold hover:bg-[var(--accent-dark)] shadow-md disabled:opacity-60">
              {busy === 'save' ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
};
