import { createPortal } from 'react-dom';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Image as ImageIcon, Upload, Eye, X, Check, MapPin, Calendar, Share2, Copy, Users, Wand2, Settings, Pencil, Music, Play, Pause, UtensilsCrossed } from 'lucide-react';
import { db, ensureUser, currentUid } from './firebase';
import { doc, setDoc, getDoc, collection, addDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { getTemplate, templateStyle, DEFAULT_TEMPLATE_ID, TIERS, tierPrice, tierSections, nextStepFor, type Section, type EventType, type InviteTemplate } from './templates';
import { peopleFor, displayNames } from './people';
import { EVENT_TYPES } from './templates';
import { EditDetails, type EditableEvent } from './EditDetails';
import { EventHome, PaymentModal, TemplatePicker } from './TemplateGallery';
import { InvitationCard } from './GrandEntrance';
import { SignatureCurtain } from './curtains/SignatureCurtain';
import { ClothCard, ClothSchedule, SilkEntrance, VelvetEntrance } from './curtains/ClothCurtains';
import { PalaceCard, PalaceEntrance, PalaceFestivities } from './palace/RoyalPalace';
import { ArtCover } from './art/ArtCover';
import { ArtPage, artOf, themeVars } from './art/PageArt';
import { DemoPage } from './DemoPage';
import { demoData } from './demoCouples';
import { FilmLoop, filmStill, filmVideo } from './FilmLoop';
import { HinduExtras } from './art/motion';
import { fromEventData } from './nikah/nikahData';
const NikahTemplate = React.lazy(() => import('./nikah/NikahTemplate'));
const MunnarInvite = React.lazy(() => import('./munnar/MunnarInvite'));
const SilkBowInvite = React.lazy(() => import('./silkbow/SilkBowInvite'));

type MessageType = 'text' | 'options' | 'input' | 'upload' | 'preview_btn' | 'upload_audio';

interface Option {
  id: string;
  label: string;
  image?: string;
  icon?: string;
}

interface RSVP {
  name: string;
  attending: string;
  guests: number;
  dietary: string;
  timestamp: number;
}

interface Message {
  id: string;
  sender: 'bot' | 'user';
  type: MessageType;
  content?: React.ReactNode;
  options?: Option[];
  inputType?: 'text' | 'date' | 'location' | 'time';
  inputPlaceholder?: string;
  step?: string;
  multiple?: boolean;
  imageUrls?: string[];
}

const CountdownTimer = ({ targetDate, targetTime }: { targetDate: string, targetTime?: string }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!targetDate) return;

    const calculateTime = () => {
      const now = new Date().getTime();
      let targetDateTimeStr = `${targetDate}T00:00:00`;
      if (targetTime) {
        targetDateTimeStr = `${targetDate}T${targetTime}:00`;
      }
      const distance = new Date(targetDateTimeStr).getTime() - now;

      if (distance < 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return false;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
      return true;
    };

    calculateTime();
    const interval = setInterval(() => {
      const shouldContinue = calculateTime();
      if (!shouldContinue) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  if (!targetDate) return null;

  return (
    <div className="grid grid-cols-4 gap-2">
      {[
        { label: 'Days', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Mins', value: timeLeft.minutes },
        { label: 'Secs', value: timeLeft.seconds }
      ].map((item, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="art-card w-full aspect-square max-w-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-[var(--accent)] font-['Playfair_Display',serif] lining-nums">
            {item.value.toString().padStart(2, '0')}
          </div>
          <span className="text-[10px] font-bold text-gray-500 mt-2 uppercase tracking-[0.12em]">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

const compressDecodable = async (file: File | Blob, isMultiple: boolean = false): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = isMultiple ? 600 : 800;
        const MAX_HEIGHT = isMultiple ? 600 : 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', isMultiple ? 0.6 : 0.7)); // compress more if multiple
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

const musicUrls: Record<string, string> = {
  'music_1': 'https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3?filename=romantic-piano-128166.mp3',
  'music_2': 'https://cdn.pixabay.com/download/audio/2022/02/07/audio_c6b122c508.mp3?filename=acoustic-guitar-wedding-115390.mp3',
  'music_3': 'https://cdn.pixabay.com/download/audio/2021/08/09/audio_88447e769f.mp3?filename=wedding-march-1-6812.mp3'
};
const MUSIC_OPTIONS = [
  { label: 'Romantic Piano', url: musicUrls.music_1 },
  { label: 'Acoustic Guitar', url: musicUrls.music_2 },
  { label: 'Wedding March', url: musicUrls.music_3 },
];

const DEFAULT_WEDDING_IMAGES = {
  banner: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
  groom: 'https://images.unsplash.com/photo-1550005809-91ad75fb315f?auto=format&fit=crop&w=400&q=80',
  bride: 'https://images.unsplash.com/photo-1585241920473-b472eb9ffbae?auto=format&fit=crop&w=400&q=80',
  gallery: [
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=800&q=80',
  ],
  memories: [
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80',
  ],
};

// Readable link names, e.g. "rahul-weds-anjali-wedding" or "rahul-and-anjali-haldi".
const slugify = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/g, '');

const buildInviteSlug = (data: { groomName: string; brideName: string; occasion: string }) => {
  const groom = slugify(data.groomName);
  const bride = slugify(data.brideName);
  const occasion = slugify(data.occasion) || 'invitation';
  const joiner = occasion === 'wedding' ? 'weds' : 'and';
  const names = groom && bride ? `${groom}-${joiner}-${bride}` : groom || bride;
  return names ? `${names}-${occasion}` : '';
};

// Uses the readable name if it's free, otherwise adds -2, -3, ... and finally a random id.
const pickInviteId = async (data: { groomName: string; brideName: string; occasion: string }) => {
  const base = buildInviteSlug(data);
  if (base) {
    for (let n = 1; n <= 20; n++) {
      const candidate = n === 1 ? base : `${base}-${n}`;
      const taken = await Promise.race([
        getDoc(doc(db, 'invitations', candidate)).then(snap => snap.exists()),
        new Promise<boolean>((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'save-timeout' })), 15000)),
      ]);
      if (!taken) return candidate;
    }
  }
  return doc(collection(db, 'invitations')).id;
};


const STOCK_PHOTOS = new Set([...DEFAULT_WEDDING_IMAGES.gallery, ...DEFAULT_WEDDING_IMAGES.memories]);

const AutoSlider = ({ photos }: { photos: string[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (photos.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [photos.length]);

  if (!photos.length) return null;

  return (
    <div className="relative w-full aspect-[4/5] overflow-hidden rounded-3xl art-photo">
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={photos[currentIndex]}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </AnimatePresence>
      {photos.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
          {photos.map((_, idx) => (
            <div key={idx} className={`w-2 h-2 rounded-full transition-colors ${idx === currentIndex ? 'bg-white' : 'bg-white/50'}`} />
          ))}
        </div>
      )}
    </div>
  );
};

const PreviewImage = ({ file }: { file: File }) => {
  const [url, setUrl] = useState<string>('');
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  
  const [failed, setFailed] = useState(false);

  if (!url) return null;
  // HEIC and other formats the browser can't show still upload (they get converted).
  if (failed) return <ImageIcon size={20} className="text-gray-400" />;

  return <img src={url} alt="preview" className="w-full h-full object-cover" onError={() => setFailed(true)} />;
};

const FileUploadArea = ({ msg, onFiles, onSkip }: { msg: Message, onFiles: (files: FileList | File[] | null, step?: string) => Promise<void>, onSkip: (step: string) => void }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (msg.multiple) {
        setSelectedFiles(prev => [...prev, ...Array.from(e.dataTransfer.files!)]);
      } else {
        runUpload(Array.from(e.dataTransfer.files));
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      if (msg.multiple) {
        setSelectedFiles(prev => [...prev, ...Array.from(e.target.files!)]);
      } else {
        runUpload(Array.from(e.target.files));
      }
    }
  };

  const [isUploading, setIsUploading] = useState(false);

  const runUpload = async (files: FileList | File[]) => {
    setIsUploading(true);
    try {
      await onFiles(files, msg.step);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadClick = () => {
    if (selectedFiles.length > 0 && !isUploading) runUpload(selectedFiles);
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`bg-white p-6 rounded-3xl shadow-sm border-2 w-full mt-2 flex flex-col items-center justify-center gap-4 transition-colors ${isDragging ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50' : 'border-gray-50'}`}
    >
      <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${isDragging ? 'bg-[var(--accent)] text-white' : 'bg-[var(--accent-soft)] text-[var(--accent)]'}`}>
        <ImageIcon size={32} />
      </div>
      <p className="text-gray-600 font-medium text-center">
        {msg.multiple ? "Select multiple photos from your device, then click Upload." : "Drag & drop a high-quality photo, or click to upload."}
      </p>
      
      {!msg.multiple && isUploading && (
        <p className="text-sm font-bold text-[var(--accent)]">Uploading...</p>
      )}

      {msg.multiple && selectedFiles.length > 0 && (
        <div className="flex flex-col items-center gap-2 w-full">
          <p className="text-sm font-bold text-[var(--accent)]">{selectedFiles.length} photos selected</p>
          <div className="flex gap-2 flex-wrap justify-center mb-2">
            {selectedFiles.slice(0, 5).map((f, i) => (
              <div key={i} className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden">
                <PreviewImage file={f} />
              </div>
            ))}
            {selectedFiles.length > 5 && (
              <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                +{selectedFiles.length - 5}
              </div>
            )}
          </div>
          <button 
            onClick={handleUploadClick}
            disabled={isUploading}
            className="bg-gray-900 text-white px-8 py-3 rounded-full font-bold cursor-pointer hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-2 w-full sm:w-auto disabled:opacity-60 disabled:cursor-wait"
          >
            <Upload size={18} />
            <span>{isUploading ? 'Uploading...' : `Upload ${selectedFiles.length} Pictures`}</span>
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
        <label className="bg-[var(--accent)] text-white px-6 py-3 rounded-full font-bold cursor-pointer hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-2">
          <Upload size={18} />
          <span>{msg.multiple ? (selectedFiles.length > 0 ? 'Add More Images' : 'Select Images') : 'Select Image'}</span>
          <input 
            type="file" 
            accept="image/*" 
            multiple={msg.multiple}
            className="hidden" 
            onChange={handleFileSelect}
          />
        </label>
      </div>
      <button 
        onClick={() => onSkip(msg.step!)}
        className="text-[13px] text-gray-400 hover:text-gray-600 mt-2 font-medium transition-colors"
      >
        Skip this step
      </button>
    </div>
  );
};

const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);

// Resizes a photo to a JPEG data URL. iPhone HEIC photos can't be decoded by most
// browsers, so they are converted first (the converter is only loaded when needed).
const compressImage = async (file: File, isMultiple: boolean = false): Promise<string> => {
  try {
    return await compressDecodable(file, isMultiple);
  } catch (err) {
    if (!isHeic(file)) throw err;
    const { default: heic2any } = await import('heic2any');
    const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.8 });
    return compressDecodable(Array.isArray(out) ? out[0] : out, isMultiple);
  }
};

// Compresses several photos, skipping any that can't be read instead of failing them all.
const compressMany = async (files: File[], limit: number) => {
  const results = await Promise.allSettled(files.slice(0, limit).map(f => compressImage(f, true)));
  const photos = results.flatMap(r => (r.status === 'fulfilled' ? [r.value] : []));
  return { photos, failed: results.length - photos.length };
};

const UNREADABLE_PHOTO_MSG = "couldn't be read. Please use JPG or PNG photos.";

// Turns "Starters: Paneer Tikka, Chicken 65; Desserts: Kheer" into courses with dishes.
// Courses are split by new lines or ';'.
const parseMenu = (menu: string) =>
  menu
    .split(/[\n;]/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const idx = line.indexOf(':');
      const course = idx > -1 ? line.slice(0, idx).trim() : '';
      const rest = idx > -1 ? line.slice(idx + 1) : line;
      const dishes = rest.split(',').map(d => d.trim()).filter(Boolean);
      return { course, dishes };
    });

const BonAppetitMenu = ({ menu, title = 'The Wedding Feast' }: { menu: string; title?: string }) => {
  const courses = parseMenu(menu);
  return (
    <div className="text-center">
      <UtensilsCrossed className="mx-auto text-[var(--accent)] mb-3" size={28} />
      <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)] mb-2">{title}</p>
      <h3 className="text-4xl font-serif text-gray-800 mb-2">Bon Appétit</h3>
      <div className="flex items-center justify-center gap-3 mb-8 text-[var(--accent)]">
        <span className="h-px w-12 bg-[var(--line)]" />
        <span className="text-lg">❦</span>
        <span className="h-px w-12 bg-[var(--line)]" />
      </div>
      <div className="space-y-7 relative">
        {courses.map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
          >
            {c.course && (
              <h4 className="text-sm font-bold uppercase tracking-[0.25em] text-[var(--accent)] mb-2">{c.course}</h4>
            )}
            <p className="text-gray-700 text-lg font-serif leading-relaxed">
              {c.dishes.join(' · ')}
            </p>
          </motion.div>
        ))}
      </div>
      <p className="mt-10 text-sm italic text-gray-500">Prepared with love, served with joy</p>
    </div>
  );
};

// navigator.clipboard only exists on https/localhost, so fall back to a hidden textarea.
const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

const WhatsAppIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const MusicPlayer = ({ url, name, isViewMode, isPublished, hasRsvps }: { url: string, name: string, isViewMode: boolean, isPublished: boolean, hasRsvps: boolean }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    // Guests opening the link: start the song straight away where the browser allows it,
    // otherwise on their first tap, swipe or key press anywhere on the page.
    const kick = () => { if (audio.paused) audio.play().then(stop, () => {}); };
    const evs = ['pointerdown', 'touchstart', 'click', 'keydown'] as const;
    const stop = () => evs.forEach(e => document.removeEventListener(e, kick, true));
    if (isViewMode) {
      evs.forEach(e => document.addEventListener(e, kick, { capture: true, passive: true }));
      audio.play().then(stop, () => {});
    }
    return () => {
      stop();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, [url, isViewMode]);

  if (!url) return null;

  return (
    <div className={`fixed left-6 z-50 bg-white p-3 rounded-full shadow-lg border border-gray-100 flex items-center gap-3 ${!isViewMode && (isPublished || hasRsvps) ? 'bottom-28' : 'bottom-6'}`}>
      <audio ref={audioRef} src={url} loop data-bg-music />
      <button 
        onClick={togglePlay}
        className="w-10 h-10 bg-[var(--accent)] text-white rounded-full flex items-center justify-center hover:bg-[var(--accent-dark)] transition-colors shadow-sm"
      >
        {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-1" />}
      </button>
      <div className="hidden md:block pr-4">
        <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">Background Music</p>
        <p className="text-xs text-gray-500 truncate max-w-[150px]">{name || 'Playing'}</p>
      </div>
    </div>
  );
};

// "Test fill" / "Test wedding" are for the owner: local dev, or add ?test=1 to the live link
// (remembered in this browser). Customers on invitationjs.vercel.app never see them.
const SHOW_TEST_FILL = (() => {
  if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return true;
  try {
    const q = new URLSearchParams(window.location.search).get('test');
    if (q === '1') localStorage.setItem('showTest', '1');
    if (q === '0') localStorage.removeItem('showTest');
    return localStorage.getItem('showTest') === '1';
  } catch { return false; }
})();

// Scrolls to a part of the invitation. Photos that load on the way push it down, so the position is
// corrected twice, unless the guest has started scrolling themselves.
const scrollToPart = (id: string) => {
  const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const timers = [1000, 2000].map(ms => setTimeout(() => {
    if (Math.abs(document.getElementById(id)?.getBoundingClientRect().top ?? 0) > 20) go();
  }, ms));
  const stop = () => timers.forEach(clearTimeout);
  ['wheel', 'touchstart', 'keydown'].forEach(e => window.addEventListener(e, stop, { once: true, passive: true }));
  go();
};

const BLANK_EVENT = {
  occasion: '',
  eventType: '',
  brideName: '',
  groomName: '',
  brideParents: '',
  groomParents: '',
  date: '',
  time: '',
  location: '',
  schedule: '',
  menu: '',
  bannerImage: '',
  bridePhoto: '',
  groomPhoto: '',
  galleryPhotos: [] as string[],
  memoriesPhotos: [] as string[],
  musicUrl: '',
  musicName: '',
  templateId: '',
  // Optional extras used by the Cloud Nikah design (hidden when empty).
  brideHouse: '',
  groomHouse: '',
  brideGrandparents: '',
  sharingHappiness: ''
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // State to store collected event data
  const [eventData, setEventData] = useState(BLANK_EVENT);

  // Start screens: pick an occasion, then a design, then the chat builds the rest.
  const [screen, setScreen] = useState<'home' | 'templates' | 'chat'>('home');
  const [selectedEvent, setSelectedEvent] = useState<EventType | null>(null);
  // The browser's Back button steps back through these screens (chat -> designs -> occasions)
  // instead of leaving the site: each move forward adds a history entry.
  const fromHistory = useRef(false);
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const s = e.state?.screen;
      if (s === 'home' || s === 'templates' || s === 'chat') { fromHistory.current = true; setScreen(s); }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (fromHistory.current) { fromHistory.current = false; return; }
    if (window.location.pathname.startsWith('/i/')) return;
    const st = window.history.state?.screen;
    if (!st) window.history.replaceState({ ...window.history.state, screen }, '');
    else if (st !== screen) window.history.pushState({ screen }, '');
  }, [screen]);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  // Design demo: sample invitation shown before the customer starts building.
  const [demo, setDemo] = useState<{ event: EventType; template: InviteTemplate } | null>(null);
  const [payFor, setPayFor] = useState<InviteTemplate | null>(null);
  // Curtain designs play their opening each time the invitation is shown.
  const [entranceDone, setEntranceDone] = useState(false);
  const [curtainMoving, setCurtainMoving] = useState(false);

  
  // State for preview modal
  const [showPreview, setShowPreview] = useState(false);
  useEffect(() => {
    if (showPreview) { setEntranceDone(false); setCurtainMoving(false); }
  }, [showPreview]);

  // State for RSVP form inside preview
  const [rsvpState, setRsvpState] = useState<'idle' | 'filling' | 'submitted'>('idle');
  const [rsvpForm, setRsvpForm] = useState({ name: '', attending: 'yes', guests: 1, dietary: '' });

  // State for publishing
  const [isPublished, setIsPublished] = useState(false);
  const [showEditDetails, setShowEditDetails] = useState(false);

  // State for RSVPs
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [showGuestList, setShowGuestList] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);

  // Firebase states
  const [inviteId, setInviteId] = useState<string | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  // Paid designs: set to true by the admin (Firebase console) after payment is confirmed.
  const [isPaid, setIsPaid] = useState(false);
  // Viewer is the person who made this invitation (can see RSVPs / edit).
  const [isCreator, setIsCreator] = useState(false);
  // Guest opened a paid design that hasn't been paid for yet.
  const [notActive, setNotActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // Share & Edit State
  const [showShareModal, setShowShareModal] = useState(false);
  const [editingMessage, setEditingMessage] = useState<{id: string, step: string, value: string} | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Location Search State
  const [locationSuggestions, setLocationSuggestions] = useState<{display_name: string}[]>([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lon: number} | null>(null);

  useEffect(() => {
    const currentMsg = messages[messages.length - 1];
    if (currentMsg?.inputType !== 'location') {
      setShowLocationSuggestions(false);
      return;
    }

    // Request location when the location step is active
    if (!userLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        (error) => {
          console.error("Error getting location", error);
        }
      );
    }

    const timer = setTimeout(async () => {
      if (inputValue.trim().length > 2) {
        try {
          let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(inputValue)}&limit=5`;
          if (userLocation) {
            url += `&lat=${userLocation.lat}&lon=${userLocation.lon}`;
          }
          const res = await fetch(url);
          const data = await res.json();
          setLocationSuggestions(data);
          setShowLocationSuggestions(true);
        } catch (e) {
          console.error(e);
        }
      } else {
        setLocationSuggestions([]);
        setShowLocationSuggestions(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [inputValue, messages, userLocation]);

  // Initial messages & Firebase Auth/Routing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Share links look like /i/<id>; older links use ?invite=<id>.
    const pathMatch = window.location.pathname.match(/^\/i\/([A-Za-z0-9-]+)\/?$/);
    const id = pathMatch?.[1] || params.get('invite');

    if (id) {
      setIsViewMode(true);
      setInviteId(id);
      const fetchInvite = async () => {
        try {
          const docRef = doc(db, 'invitations', id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as any;
            const uid = await currentUid();
            const mine = !!uid && data.creatorId === uid;
            setIsCreator(mine);
            setIsPaid(data.paid === true);
            if (!mine && data.paid !== true && tierPrice(getTemplate(data.templateId).tier) > 0) {
              setNotActive(true);
              return;
            }
            setEventData(prev => ({ ...prev, ...data }));
            setShowPreview(true);
            setIsPublished(true);
          } else {
            alert('Invitation not found!');
          }
        } catch (error) {
          console.error("Error fetching invite", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchInvite();
      return;
    }

    // /?demo=<design id> opens that design's wedding demo (used by the design row on /nikah).
    const demoId = params.get('demo');
    if (demoId) {
      window.history.replaceState({}, '', window.location.pathname);
      const template = getTemplate(demoId);
      const wedding = EVENT_TYPES.find(e => e.id === 'wedding')!;
      if (template.id === demoId) {
        setSelectedEvent(wedding);
        setScreen('templates');
        setDemo({ event: wedding, template });
      }
    }

    // /?show=<design id>&event=<occasion>&c=<couple> is the bare guest view inside the demo phone (see DemoPage).
    const showId = params.get('show');
    if (showId) {
      const template = getTemplate(showId);
      const event = EVENT_TYPES.find(e => e.id === params.get('event')) || EVENT_TYPES.find(e => e.id === 'wedding')!;
      setIsViewMode(true);
      setDemo({ event, template });
      fillTestData(template.id, event.label, event.id);
      const sample = demoData(event.id, template.style, Number(params.get('c')) || 0);
      setEventData(prev => ({ ...prev, ...sample }));
    }

    // /?create=<design id> starts a wedding invitation with that design (used by the /nikah sample page).
    const createId = params.get('create');
    if (createId) {
      window.history.replaceState({}, '', window.location.pathname);
      const template = getTemplate(createId);
      const wedding = EVENT_TYPES.find(e => e.id === 'wedding')!;
      if (template.id === createId) {
        setSelectedEvent(wedding);
        startChat(wedding, template);
      }
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Creator watches the paid flag so sharing unlocks as soon as the admin confirms payment.
  useEffect(() => {
    if (!inviteId || (isViewMode && !isCreator)) return;
    return onSnapshot(doc(db, 'invitations', inviteId), snap => {
      setIsPaid(snap.data()?.paid === true);
    }, () => {});
  }, [inviteId, isViewMode, isCreator]);

  useEffect(() => {
    // Only the creator may read RSVPs (see firestore.rules).
    if (!inviteId || (isViewMode && !isCreator)) return;
    const rsvpsRef = collection(db, 'invitations', inviteId, 'rsvps');
    const unsubscribe = onSnapshot(rsvpsRef, (snapshot) => {
      const rsvpData: RSVP[] = [];
      snapshot.forEach((doc) => {
        rsvpData.push(doc.data() as RSVP);
      });
      // Sort by timestamp descending
      rsvpData.sort((a, b) => b.timestamp - a.timestamp);
      setRsvps(rsvpData);
    }, (error) => {
      console.error("Error fetching RSVPs", error);
    });
    return () => unsubscribe();
  }, [inviteId, isViewMode, isCreator]);

  // TEMP test helper: fills sample details and opens the preview. Remove before launch.
  const fillTestData = (templateId?: string, occasion?: string, eventType?: string) => {
    const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;
    const p = peopleFor(eventType);
    const couplePhotos = p === peopleFor('wedding');
    const eventImage = EVENT_TYPES.find(e => e.id === eventType)?.image || '';
    setEventData(prev => ({
      ...prev,
      occasion: occasion || prev.occasion || 'Wedding',
      eventType: eventType || prev.eventType,
      templateId: templateId || prev.templateId,
      groomName: p.p1Ex,
      brideName: p.p2Ex || '',
      groomParents: p.parents ? 'Mr. & Mrs. Kumar' : '',
      brideParents: p.parents ? 'Mr. & Mrs. Nair' : '',
      date: '2026-12-12',
      time: '10:30',
      location: 'Kochi, Kerala',
      schedule: couplePhotos ? '10:30 AM - Ceremony, 12:30 PM - Lunch, 6:00 PM - Reception' : p.scheduleEx,
      menu: 'Kerala Sadya, Biryani, Payasam',
      bridePhoto: couplePhotos ? u('1583939003579-730e3918a45a') : '',
      groomPhoto: couplePhotos ? u('1507003211169-0a1dd7228f2d') : eventImage,
      galleryPhotos: couplePhotos ? [u('1519741497674-611481863552'), u('1511285560929-80b456fea0bc'), u('1465495976277-4387d4b0b4c6')] : [eventImage],
      memoriesPhotos: couplePhotos ? [u('1522673607200-164d1b6ce486')] : [eventImage],
    }));
    setShowPreview(true);
  };

  const createFromDemo = () => {
    if (!demo) return;
    const { event, template } = demo;
    setDemo(null);
    startChat(event, template);
  };

  const startChat = (event: EventType, template: InviteTemplate) => {
    const p = peopleFor(event.id);
    setEventData(prev => ({ ...prev, occasion: p.askEventName ? '' : event.label, eventType: event.id, templateId: template.id }));
    setScreen('chat');
    const initial: Message[] = [
      {
        id: 'welcome',
        sender: 'bot',
        type: 'text',
        content: (
          <span>
            Welcome to Invitation! I'm here to help you design your <span className="text-[var(--accent)] font-bold">{event.label} Website</span> easily and quickly.
          </span>
        ),
      },
      {
        id: 'design',
        sender: 'bot',
        type: 'text',
        content: (
          <span>
            Lovely choice — you picked the <span className="text-[var(--accent)] font-bold">{template.name}</span> design. You can change it any time.
          </span>
        ),
      },
      {
        id: 'ask-groom',
        sender: 'bot',
        type: 'text',
        content: <span>{p.askEventName ? "Let's begin! What is the event called? (e.g. Anniversary Dinner)" : p.p1Ask}</span>,
      },
      {
        id: 'input-groom',
        sender: 'bot',
        type: 'input',
        inputType: 'text',
        inputPlaceholder: p.askEventName ? 'e.g. Anniversary Dinner' : `e.g. ${p.p1Ex}`,
        step: p.askEventName ? 'occasion' : 'groomName',
      },
    ];
    initial.forEach((msg, index) => {
      setTimeout(() => {
        setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
      }, index * 700);
    });
  };

  const addBotMessage = (content: React.ReactNode) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      sender: 'bot',
      type: 'text',
      content
    }]);
  };

  const addBotInput = (inputType: 'text' | 'date' | 'location' | 'time', inputPlaceholder: string, step: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      sender: 'bot',
      type: 'input',
      inputType,
      inputPlaceholder,
      step
    }]);
  };

  const addBotUpload = (step: string, multiple: boolean = false) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      sender: 'bot',
      type: 'upload',
      step,
      multiple
    }]);
  };

  const handleOptionSelect = (option: Option) => {
    if (option.id === 'upload_music') {
      setMessages(prev => [...prev.filter(m => m.type !== 'options'), {
        id: Date.now().toString(),
        sender: 'user',
        type: 'text',
        content: option.label,
      }]);
      setTimeout(() => {
        addBotMessage("Please upload your music file (MP3/WAV).");
        setMessages(prev => [...prev, {
          id: Date.now().toString() + Math.random(),
          sender: 'bot',
          type: 'upload_audio',
          step: 'music'
        }]);
      }, 1000);
    } else if (option.id === 'choose_music') {
      setMessages(prev => [...prev.filter(m => m.type !== 'options'), {
        id: Date.now().toString(),
        sender: 'user',
        type: 'text',
        content: option.label,
      }]);
      setTimeout(() => {
        addBotMessage("Choose a track from the list:");
        setMessages(prev => [...prev, {
          id: Date.now().toString() + Math.random(),
          sender: 'bot',
          type: 'options',
          options: [
            { id: 'music_1', label: 'Romantic Piano', icon: '🎹' },
            { id: 'music_2', label: 'Acoustic Guitar', icon: '🎸' },
            { id: 'music_3', label: 'Wedding March', icon: '💒' }
          ]
        }]);
      }, 1000);
    } else if (option.id === 'skip_music') {
      setMessages(prev => [...prev.filter(m => m.type !== 'options'), {
        id: Date.now().toString(),
        sender: 'user',
        type: 'text',
        content: option.label,
      }]);
      proceedToNextStep('music');
    } else if (option.id.startsWith('music_')) {
      setEventData(prev => ({ ...prev, musicUrl: musicUrls[option.id], musicName: option.label }));
      setMessages(prev => [...prev.filter(m => m.type !== 'options'), {
        id: Date.now().toString(),
        sender: 'user',
        type: 'text',
        content: option.label,
      }]);
      proceedToNextStep('music');
    }
  };

  const proceedToNextStep = (step: string) => {
    const ppl = peopleFor(eventData.eventType);
    const next = nextStepFor(getTemplate(eventData.templateId).tier, step, ppl);
    if (next === 'groomName') {
      setTimeout(() => {
        addBotMessage(ppl.p1Ask);
        addBotInput('text', `e.g. ${ppl.p1Ex}`, 'groomName');
      }, 1000);
    } else if (next === 'brideName') {
      setTimeout(() => {
        addBotMessage(ppl.p2Ask || '');
        addBotInput('text', `e.g. ${ppl.p2Ex}`, 'brideName');
      }, 1000);
    } else if (next === 'groomParents') {
      setTimeout(() => {
        addBotMessage("What are the Groom's parents' names?");
        addBotInput('text', 'e.g. Mr. & Mrs. Verma', 'groomParents');
      }, 1000);
    } else if (next === 'brideParents') {
      setTimeout(() => {
        addBotMessage("What are the Bride's parents' names?");
        addBotInput('text', 'e.g. Mr. & Mrs. Sharma', 'brideParents');
      }, 1000);
    } else if (next === 'date') {
      setTimeout(() => {
        addBotMessage("When is the big day?");
        addBotInput('date', '', 'date');
        setInputValue(new Date().toISOString().split('T')[0]);
      }, 1000);
    } else if (next === 'time') {
      setTimeout(() => {
        addBotMessage("What time does the event start?");
        addBotInput('time', '', 'time');
        setInputValue('10:00');
      }, 1000);
    } else if (next === 'location') {
      setTimeout(() => {
        addBotMessage("Where is the event taking place? (Search for Venue & City)");
        addBotInput('location', 'Search location...', 'location');
      }, 1000);
    } else if (next === 'schedule') {
      setTimeout(() => {
        addBotMessage(`Do you have a specific schedule or timings for different events? (e.g., ${ppl.scheduleEx}. Or type 'Skip')`);
        addBotInput('text', 'e.g. 10 AM: Ceremony, 1 PM: Reception', 'schedule');
      }, 1000);
    } else if (next === 'menu') {
      setTimeout(() => {
        addBotMessage("Bon appétit! 🍽️ What's on the menu? Separate courses with ';' (e.g. Welcome Drinks: Mojito, Fresh Lime; Main Course: Biryani, Butter Chicken). Or type 'Skip'");
        addBotInput('text', 'e.g. Starters: Paneer Tikka; Desserts: Gulab Jamun', 'menu');
      }, 1000);
    } else if (next === 'bannerImage') {
      setTimeout(() => {
        addBotMessage("Awesome! Let's set up a beautiful banner for your website. Please upload one.");
        addBotUpload('bannerImage');
      }, 1000);
    } else if (next === 'groomPhoto') {
      setTimeout(() => {
        addBotMessage(ppl.p1Photo);
        addBotUpload('groomPhoto');
      }, 1500);
    } else if (next === 'bridePhoto') {
      setTimeout(() => {
        addBotMessage(ppl.p2Photo || '');
        addBotUpload('bridePhoto');
      }, 1500);
    } else if (next === 'galleryPhotos') {
      setTimeout(() => {
        addBotMessage(`Great! Finally, upload a few more pictures ${ppl.galleryWho} (up to 4 photos) for the gallery.`);
        addBotUpload('galleryPhotos', true);
      }, 1500);
    } else if (next === 'memoriesPhotos') {
      setTimeout(() => {
        addBotMessage("Awesome! Now, let's add some special 'Memories'. Upload photos for an auto-sliding memories section (up to 10 photos).");
        addBotUpload('memoriesPhotos', true);
      }, 1500);
    } else if (next === 'music') {
      setTimeout(() => {
        addBotMessage("Would you like to add background music to your website?");
        setMessages(prev => [...prev, {
          id: Date.now().toString() + Math.random(),
          sender: 'bot',
          type: 'options',
          options: [
            { id: 'upload_music', label: 'Upload Music', icon: '🎵' },
            { id: 'choose_music', label: 'Choose from List', icon: '🎶' },
            { id: 'skip_music', label: 'Skip', icon: '⏭️' }
          ]
        }]);
      }, 1500);
    } else if (next === 'done') {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          type: 'text',
          content: <span>Perfect! I have all the details. I've generated your beautiful event website... ✨</span>
        }, {
          id: (Date.now() + 2).toString(),
          sender: 'bot',
          type: 'preview_btn'
        }]);
      }, 1500);
    }
  };

  const handleSkip = (step: string) => {
    // Add user message indicating skip
    setMessages(prev => [...prev.filter(m => m.type !== 'input' && m.type !== 'upload'), {
      id: Date.now().toString(),
      sender: 'user',
      type: 'text',
      content: 'Skip',
      step
    }]);
    setInputValue('');
    setShowLocationSuggestions(false);

    // Add related image automatically if it's an image step
    if (step === 'bannerImage') {
      // Leave it empty so the chosen design's own cover photo is used.
      setEventData(prev => ({ ...prev, bannerImage: '' }));
    } else if (step === 'groomPhoto') {
      // Empty = the invitation falls back to a default picture for this occasion.
      setEventData(prev => ({ ...prev, groomPhoto: '' }));
    } else if (step === 'bridePhoto') {
      setEventData(prev => ({ ...prev, bridePhoto: '' }));
    } else if (step === 'galleryPhotos') {
      setEventData(prev => ({ ...prev, galleryPhotos: [] }));
    } else if (step === 'memoriesPhotos') {
      setEventData(prev => ({ ...prev, memoriesPhotos: [] }));
    }

    // Proceed to the next step
    proceedToNextStep(step);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const currentInputMsg = messages[messages.length - 1];
    const step = currentInputMsg.step;
    
    // Add user message
    setMessages(prev => [...prev.filter(m => m.type !== 'input'), {
      id: Date.now().toString(),
      sender: 'user',
      type: 'text',
      content: inputValue,
      step: step
    }]);
    setInputValue('');
    setShowLocationSuggestions(false);

    if (step === 'occasion') {
      setEventData(prev => ({ ...prev, occasion: inputValue }));
    } else if (step === 'brideName') {
      setEventData(prev => ({ ...prev, brideName: inputValue }));
    } else if (step === 'groomName') {
      setEventData(prev => ({ ...prev, groomName: inputValue }));
    } else if (step === 'brideParents') {
      setEventData(prev => ({ ...prev, brideParents: inputValue }));
    } else if (step === 'groomParents') {
      setEventData(prev => ({ ...prev, groomParents: inputValue }));
    } else if (step === 'date') {
      setEventData(prev => ({ ...prev, date: inputValue }));
    } else if (step === 'time') {
      setEventData(prev => ({ ...prev, time: inputValue }));
    } else if (step === 'location') {
      setEventData(prev => ({ ...prev, location: inputValue }));
    } else if (step === 'schedule') {
      setEventData(prev => ({ ...prev, schedule: inputValue }));
    } else if (step === 'menu') {
      setEventData(prev => ({ ...prev, menu: inputValue }));
    }

    if (step) {
      proceedToNextStep(step);
    }
  };

  const processFiles = async (files: FileList | File[] | null, step?: string) => {
    if (!files || files.length === 0) return;

    if (step === 'galleryPhotos' || step === 'memoriesPhotos') {
      const limit = step === 'galleryPhotos' ? 4 : 10;
      const { photos: newPhotos, failed } = await compressMany(Array.from(files), limit);
      if (newPhotos.length === 0) {
        alert(`Sorry, ${failed === 1 ? 'that photo' : 'those photos'} ${UNREADABLE_PHOTO_MSG}`);
        return;
      }
      if (failed > 0) alert(`${failed} photo${failed > 1 ? 's' : ''} ${UNREADABLE_PHOTO_MSG} The rest were uploaded.`);
      
      if (step === 'galleryPhotos') {
        setEventData(prev => ({ ...prev, galleryPhotos: newPhotos }));
      } else {
        setEventData(prev => ({ ...prev, memoriesPhotos: newPhotos }));
      }
      
      setMessages(prev => [...prev.filter(m => m.type !== 'upload'), {
        id: Date.now().toString(),
        sender: 'user',
        type: 'text',
        content: `Uploaded ${newPhotos.length} photos`,
        imageUrls: newPhotos,
        step: step
      }]);

      setTimeout(() => {
        proceedToNextStep(step!);
      }, 1500);

    } else {
      let imageUrl: string;
      try {
        imageUrl = await compressImage(files[0]);
      } catch {
        alert(`Sorry, that photo ${UNREADABLE_PHOTO_MSG}`);
        return;
      }
      
      if (step === 'bannerImage') {
        setEventData(prev => ({ ...prev, bannerImage: imageUrl }));
      } else if (step === 'bridePhoto') {
        setEventData(prev => ({ ...prev, bridePhoto: imageUrl }));
      } else if (step === 'groomPhoto') {
        setEventData(prev => ({ ...prev, groomPhoto: imageUrl }));
      }
      
      setMessages(prev => [...prev.filter(m => m.type !== 'upload'), {
        id: Date.now().toString(),
        sender: 'user',
        type: 'text',
        content: 'Uploaded photo',
        imageUrls: [imageUrl],
        step: step
      }]);

      if (step) proceedToNextStep(step);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, step?: string) => {
    processFiles(e.target.files, step);
  };

  const handleEditUpload = async (e: React.ChangeEvent<HTMLInputElement>, messageId: string, step: string) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (step === 'galleryPhotos' || step === 'memoriesPhotos') {
      const limit = step === 'galleryPhotos' ? 4 : 10;
      const { photos: newPhotos, failed } = await compressMany(Array.from(files), limit);
      if (newPhotos.length === 0) {
        alert(`Sorry, ${failed === 1 ? 'that photo' : 'those photos'} ${UNREADABLE_PHOTO_MSG}`);
        return;
      }
      if (failed > 0) alert(`${failed} photo${failed > 1 ? 's' : ''} ${UNREADABLE_PHOTO_MSG} The rest were uploaded.`);
      
      if (step === 'galleryPhotos') {
        setEventData(prev => ({ ...prev, galleryPhotos: newPhotos }));
      } else {
        setEventData(prev => ({ ...prev, memoriesPhotos: newPhotos }));
      }
      
      setMessages(prev => prev.map(m => m.id === messageId ? {
        ...m,
        content: `Uploaded ${newPhotos.length} photos`,
        imageUrls: newPhotos
      } : m));

    } else {
      let imageUrl: string;
      try {
        imageUrl = await compressImage(files[0]);
      } catch {
        alert(`Sorry, that photo ${UNREADABLE_PHOTO_MSG}`);
        return;
      }
      
      if (step === 'bannerImage') {
        setEventData(prev => ({ ...prev, bannerImage: imageUrl }));
      } else if (step === 'bridePhoto') {
        setEventData(prev => ({ ...prev, bridePhoto: imageUrl }));
      } else if (step === 'groomPhoto') {
        setEventData(prev => ({ ...prev, groomPhoto: imageUrl }));
      }
      
      setMessages(prev => prev.map(m => m.id === messageId ? {
        ...m,
        imageUrls: [imageUrl]
      } : m));
    }
  };

  const getInviteShareUrl = () => {
    if (inviteId) {
      return `${window.location.origin}/i/${inviteId}`;
    }
    return window.location.href;
  };

  const getWhatsAppShareUrl = () => {
    const shareUrl = getInviteShareUrl();
    const coupleNames = eventData.groomName
      ? displayNames(peopleFor(eventData.eventType), eventData.groomName, eventData.brideName)
      : 'Our celebration';
    const message = `You're invited to ${eventData.occasion || 'our special event'}!\n\n${coupleNames}\n\nView the invitation and RSVP here:\n${shareUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  };

  const canShareInvite = Boolean(inviteId);

  const handleShareClick = async () => {
    // Paid designs: building and previewing is free, sharing needs payment.
    const needsPayment = tierPrice(getTemplate(eventData.templateId).tier) > 0 && !isPaid;
    setIsPublishing(true);
    try {
      const uid = await ensureUser();
      const isFirstPublish = !inviteId;
      let finalId = inviteId;

      if (!finalId) {
        finalId = await pickInviteId(eventData);
      }

      const inviteRef = doc(db, 'invitations', finalId);
      
      // `paid` is never written by the app; only the admin can set it.
      const { paid: _paid, ...rest } = eventData as any;
      const dataToSave: any = {
        ...rest,
        creatorId: uid,
      };

      // Avoid a blocking pre-read; reads fail first when client is offline.
      if (isFirstPublish) {
        dataToSave.createdAt = Date.now();
      }

      // Firestore retries forever when it can't connect, so stop waiting after 15s.
      await Promise.race([
        setDoc(inviteRef, dataToSave, { merge: true }),
        new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'save-timeout' })), 15000)),
      ]);

      setInviteId(finalId);
      setIsCreator(true);

      // Saved as a draft so the admin can find it by ID; guests see it only once paid.
      if (needsPayment) {
        setPayFor(getTemplate(eventData.templateId));
        setIsPublishing(false);
        return;
      }
      setIsPublished(true);
      
      const newUrl = `${window.location.origin}/i/${finalId}`;
      window.history.pushState({ path: newUrl }, '', newUrl);

      // Build the link-preview card now, so it is ready (cached) by the time WhatsApp asks for it.
      fetch(`/og/v5/${finalId}.jpg`, { cache: 'no-store' }).catch(() => {});
      setShowShareModal(true);
    } catch (error: any) {
      console.error("Error publishing", error);
      
      let errorMessage = "Failed to generate share link. Please try again.";
      
      if (error?.code === 'save-timeout') {
        errorMessage = "Couldn't reach the database to save your invitation. Check your internet connection and try again. If it keeps happening, the Firebase project may be misconfigured.";
      } else if (error?.code === 'permission-denied' || error?.message?.includes('Missing or insufficient permissions')) {
        errorMessage = "Permission denied. Your Firebase Security Rules might be blocking this action, or the data is too large/invalid.";
      } else if (error?.code === 'unavailable' || error?.message?.toLowerCase?.().includes('client is offline')) {
        errorMessage = "You're currently offline. Reconnect to the internet and try sharing again.";
      } else if (error?.message?.includes('payload size exceeds the limit') || error?.code === 'resource-exhausted') {
        errorMessage = "The total size of your images and music exceeds the 1MB limit. Please try using smaller files or fewer images.";
      } else if (error instanceof Error) {
        errorMessage = `Publish failed: ${error.message}`;
      }
      
      alert(errorMessage);
    }
    setIsPublishing(false);
  };

  // Admin marked it paid while the payment window was open: continue to sharing.
  useEffect(() => {
    if (isPaid && payFor) {
      setPayFor(null);
      handleShareClick();
    }
  }, [isPaid]);

  // Edit form opened from the preview. Invitations that were already shared are updated online too.
  const saveDetails = async (changes: Partial<EditableEvent>) => {
    if (Object.keys(changes).length === 0) return;
    if (inviteId) {
      try {
        const uid = await ensureUser();
        await Promise.race([
          setDoc(doc(db, 'invitations', inviteId), { ...changes, creatorId: uid }, { merge: true }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 15000)),
        ]);
      } catch (e) {
        console.error('Error saving edits', e);
        throw new Error("Couldn't update your shared invitation. Check your connection, or use fewer or smaller photos, and try again.");
      }
    }
    setEventData(prev => ({ ...prev, ...changes }));
    // Keep the answers shown in the chat in step.
    setMessages(prev => prev.map(m => {
      const v = m.sender === 'user' && m.step ? (changes as any)[m.step] : undefined;
      if (v === undefined) return m;
      if (m.imageUrls) return { ...m, imageUrls: Array.isArray(v) ? v : v ? [v] : [] };
      return typeof v === 'string' && !/Image|Photo/.test(m.step!) ? { ...m, content: v || 'Skip' } : m;
    }));
  };

  const handleEditSave = () => {
    if (!editingMessage) return;

    const { id, step, value } = editingMessage;

    // Update message content
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content: value } : m));

    // Update eventData based on step
    setEventData(prev => {
      const newData = { ...prev };
      if (step === 'occasion') newData.occasion = value;
      else if (step === 'brideName') newData.brideName = value;
      else if (step === 'groomName') newData.groomName = value;
      else if (step === 'brideParents') newData.brideParents = value;
      else if (step === 'groomParents') newData.groomParents = value;
      else if (step === 'date') newData.date = value;
      else if (step === 'time') newData.time = value;
      else if (step === 'location') newData.location = value;
      else if (step === 'schedule') newData.schedule = value;
      else if (step === 'menu') newData.menu = value;
      return newData;
    });

    setEditingMessage(null);
  };



  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Wand2 className="animate-spin text-[var(--accent)]" size={32} /></div>;
  }

  if (notActive) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-[#fdf8f3]">
        <h1 className="text-2xl font-bold text-gray-800 font-['Playfair_Display',serif]">This invitation isn't live yet</h1>
        <p className="text-gray-500 mt-2 max-w-sm">The hosts are still finishing it. Please check back soon.</p>
      </div>
    );
  }

  if (!isViewMode && screen === 'home') {
    return <EventHome onSelect={(ev) => { setSelectedEvent(ev); setScreen('templates'); }} />;
  }
  if (!isViewMode && demo) {
    return (
      <DemoPage template={demo.template} eventType={demo.event.id} onPick={template => setDemo({ ...demo, template })} onCreate={createFromDemo} onClose={() => setDemo(null)} />
    );
  }
  if (!isViewMode && screen === 'templates' && selectedEvent) {
    return (
      <div className="min-h-screen bg-[#fffdfc]">
        <TemplatePicker
          eventLabel={selectedEvent.label}
          eventType={selectedEvent.id}
          onBack={() => setScreen('home')}
          backLabel="All occasions"
          onSelect={(t) => setDemo({ event: selectedEvent, template: t })}
        />
      </div>
    );
  }

  const activeTemplate = getTemplate(eventData.templateId || DEFAULT_TEMPLATE_ID);
  const darkHero = activeTemplate.hero === 'dark';
  const hinduFx = activeTemplate.style === 'hindu' && activeTemplate.hero !== 'art';
  const sections = tierSections(activeTemplate.tier);
  const has = (sec: Section) => sections.includes(sec);
  const people = peopleFor(eventData.eventType);
  const eventImage = EVENT_TYPES.find(e => e.id === eventData.eventType)?.image;
  const weddingStyle = people === peopleFor('wedding');
  const previewBanner = eventData.bannerImage || (weddingStyle ? '' : eventImage) || activeTemplate.image || DEFAULT_WEDDING_IMAGES.banner;
  // The design's moving cover, unless the couple put their own photo there.
  const film = weddingStyle && !eventData.bannerImage ? activeTemplate.film : undefined;
  // Photos the couple skipped are left out. Older invitations saved stock pictures when skipping; drop those too.
  const ownPhotos = (list?: string[]) => (list || []).filter(x => demo || !STOCK_PHOTOS.has(x));
  const previewGalleryPhotos = ownPhotos(eventData.galleryPhotos);
  const previewMemoriesPhotos = ownPhotos(eventData.memoriesPhotos);
  const said = (v?: string) => !!v && v.trim().toLowerCase() !== 'skip';
  const portrait = (photo: string, name: string) => photo
    ? <img src={photo} className="w-full h-full object-cover" alt={name} />
    : <div className="w-full h-full flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)] font-serif text-8xl" aria-hidden>{name.replace(/^The\s+/i, '').charAt(0).toUpperCase()}</div>;
  // Basic illustrated invitations are just the cover, so its paper colour fills the page.
  // The pages after the cover repeat its frame, colours and movement.
  const pageArt = artOf(activeTemplate);
  const coverOnly = activeTemplate.hero === 'art' && !has('venue');
  const paper = { background: coverOnly ? `linear-gradient(${pageArt.colors.bg} 50%, ${pageArt.colors.bg2} 50%)` : pageArt.colors.bg2 };
  const coupleDisplayName = displayNames(people, eventData.groomName, eventData.brideName);

  return (
    <div className={`min-h-screen ${isViewMode && activeTemplate.layout === 'emerald-munnar' ? '' : 'max-w-2xl'} mx-auto ${isViewMode ? 'p-0' : 'p-4 md:p-6'} flex flex-col`} style={templateStyle(activeTemplate)}>
      {!isViewMode && (
        <div className="flex-1 pb-24">
          <div className="sticky top-2 z-30 mb-6 flex justify-center">
            <div className="bg-white/90 backdrop-blur rounded-full shadow-sm border border-gray-100 pl-2 pr-1.5 py-1.5 flex items-center gap-3 text-sm">
              <img src={activeTemplate.image} alt="" className="w-8 h-8 rounded-full object-cover" />
              <span className="text-gray-600">
                {eventData.occasion || 'Event'} · <span className="font-bold text-gray-800">{activeTemplate.name}</span>
              </span>
              <button
                onClick={() => setShowTemplatePicker(true)}
                className="bg-[var(--accent-soft)] text-[var(--accent-dark)] font-bold px-3 py-1.5 rounded-full hover:brightness-95 transition"
              >
                Change design
              </button>
              {SHOW_TEST_FILL && (
              <button
                onClick={() => fillTestData()}
                className="bg-amber-100 text-amber-800 font-bold px-3 py-1.5 rounded-full hover:brightness-95 transition"
              >
                Test fill
              </button>
              )}
              {SHOW_TEST_FILL && (
              <a
                href="/nikah"
                className="bg-sky-100 text-sky-900 font-bold px-3 py-1.5 rounded-full hover:brightness-95 transition"
              >
                Test wedding
              </a>
              )}
            </div>
          </div>
          <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, type: 'spring', bounce: 0.3 }}
              className={`mb-6 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'bot' && (
                <div className="flex items-start gap-3 max-w-[90%] md:max-w-[85%]">
                  <div className="w-10 h-10 rounded-full flex-shrink-0 relative z-10 flex items-center justify-center">
                    <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Mimi&backgroundColor=transparent" alt="Bot" className="w-full h-full object-contain" />
                  </div>
                  
                  <div className="flex flex-col gap-2 w-full">
                    {msg.type === 'text' && (
                      <div className="bg-white px-6 py-4 rounded-3xl rounded-tl-sm shadow-sm border border-gray-100 text-gray-700 font-medium text-[17px] leading-relaxed relative group">
                        {/* Little tail */}
                        <div className="absolute top-0 -left-2 w-3 h-4 bg-white" style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }}></div>
                        {msg.id === 'design' ? <span>Lovely choice — you picked the <span className="text-[var(--accent)] font-bold">{activeTemplate.name}</span> design. You can change it any time.</span> : msg.content}
                        {msg.imageUrls && msg.imageUrls.length > 0 && (
                          <div className="mt-2 flex gap-2 flex-wrap">
                            {msg.imageUrls.map((url, i) => (
                              <img key={i} src={url} alt="Generated" className="w-48 h-32 object-cover rounded-xl shadow-sm" />
                            ))}
                            {msg.step && (
                              <label className="absolute -top-3 -right-3 bg-white text-gray-600 p-2 rounded-full shadow-md cursor-pointer hover:text-[var(--accent)] transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 z-10">
                                <Pencil size={14} />
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  multiple={msg.step === 'galleryPhotos' || msg.step === 'memoriesPhotos'}
                                  className="hidden" 
                                  onChange={(e) => handleEditUpload(e, msg.id, msg.step!)}
                                />
                              </label>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    
                    {msg.type === 'options' && (
                      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 w-full mt-2">
                        <h3 className="text-[#2c3e50] font-semibold text-xl mb-5">Choose :</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {msg.options?.map(opt => (
                            <button 
                              key={opt.id}
                              onClick={() => handleOptionSelect(opt)}
                              className="bg-[var(--accent)] rounded-2xl p-3 flex flex-col items-center justify-center gap-3 hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-md overflow-hidden relative group"
                            >
                              <div className="w-full aspect-square rounded-xl overflow-hidden bg-white/20">
                                {opt.image ? (
                                  <img src={opt.image} alt={opt.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-4xl shadow-inner">
                                    {opt.icon}
                                  </div>
                                )}
                              </div>
                              <span className="text-white font-bold text-lg">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.type === 'input' && (
                      <div className="flex flex-col items-center gap-1 w-full mt-2 relative">
                        <form onSubmit={handleInputSubmit} className="bg-white p-2 rounded-full shadow-sm border border-gray-100 flex items-center gap-2 w-full">
                          <input
                            type={msg.inputType === 'location' ? 'text' : (msg.inputType || 'text')}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={msg.inputPlaceholder}
                            className="flex-1 bg-transparent px-4 py-2 outline-none text-gray-600 font-medium placeholder:text-gray-400"
                            autoFocus
                          />
                          {msg.inputType === 'location' && (
                            <button
                              type="button"
                              onClick={() => {
                                if (navigator.geolocation) {
                                  navigator.geolocation.getCurrentPosition(async (position) => {
                                    try {
                                      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}`);
                                      const data = await res.json();
                                      if (data && data.display_name) {
                                        setInputValue(data.display_name);
                                      }
                                    } catch (e) {
                                      console.error(e);
                                    }
                                  });
                                }
                              }}
                              className="text-gray-400 hover:text-[var(--accent)] p-2 transition-colors"
                              title="Use current location"
                            >
                              <MapPin size={18} />
                            </button>
                          )}
                          <button 
                            type="submit"
                            disabled={!inputValue.trim()}
                            className="bg-[#e8b4b4] text-white p-2.5 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Send size={18} />
                          </button>
                        </form>
                        
                        {/* Location Suggestions Dropdown */}
                        {msg.inputType === 'location' && showLocationSuggestions && locationSuggestions.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden z-50">
                            {locationSuggestions.map((s, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => {
                                  setInputValue(s.display_name);
                                  setShowLocationSuggestions(false);
                                }}
                                className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0 text-sm text-gray-700 transition-colors"
                              >
                                {s.display_name}
                              </button>
                            ))}
                          </div>
                        )}

                        <button 
                          onClick={() => handleSkip(msg.step!)}
                          className="text-[13px] text-gray-400 hover:text-gray-600 font-medium transition-colors mt-1"
                        >
                          Skip this step
                        </button>
                      </div>
                    )}

                    {msg.type === 'upload' && (
                      <FileUploadArea 
                        msg={msg} 
                        onFiles={processFiles} 
                        onSkip={handleSkip} 
                      />
                    )}

                    {msg.type === 'upload_audio' && (
                      <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-gray-50 w-full mt-2 flex flex-col items-center justify-center gap-4">
                        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Music size={32} />
                        </div>
                        <p className="text-gray-600 font-medium text-center">
                          Select an audio file (MP3, WAV)
                        </p>
                        <label className="bg-[var(--accent)] text-white px-6 py-3 rounded-full font-bold cursor-pointer hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-2">
                          <Upload size={18} />
                          <span>Select Audio</span>
                          <input 
                            type="file" 
                            accept="audio/*" 
                            className="hidden" 
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 700 * 1024) {
                                  alert("File is too large. Please choose a file under 700KB, or select from the pre-defined list.");
                                  return;
                                }
                                const reader = new FileReader();
                                reader.onload = (event) => {
                                  const base64 = event.target?.result as string;
                                  setEventData(prev => ({ ...prev, musicUrl: base64, musicName: file.name }));
                                  setMessages(prev => [...prev.filter(m => m.type !== 'upload_audio'), {
                                    id: Date.now().toString(),
                                    sender: 'user',
                                    type: 'text',
                                    content: `Uploaded ${file.name}`
                                  }]);
                                  proceedToNextStep('music');
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}

                    {msg.type === 'preview_btn' && (
                      <div className="mt-2 flex flex-wrap gap-3">
                        <button
                          onClick={() => setShowPreview(true)}
                          className="bg-gray-900 text-white px-6 py-3 rounded-full font-bold cursor-pointer hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-md flex items-center gap-2"
                        >
                          <Eye size={18} />
                          <span>Preview Website</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {msg.sender === 'user' && (
                <div className="bg-[var(--accent)] text-white px-6 py-4 rounded-3xl rounded-tr-sm shadow-sm max-w-[80%] font-medium text-[17px] leading-relaxed relative group">
                   {/* Little tail for user */}
                   <div className="absolute top-0 -right-2 w-3 h-4 bg-[var(--accent)]" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
                  {typeof msg.content === 'string' && msg.content.toLowerCase() === 'skip' ? <span className="italic text-white/80">Skipped</span> : msg.content}
                  
                  {msg.type === 'text' && msg.step && msg.step !== 'music' && (!msg.imageUrls || msg.imageUrls.length === 0) && typeof msg.content === 'string' && (
                    ['bannerImage', 'bridePhoto', 'groomPhoto', 'galleryPhotos', 'memoriesPhotos'].includes(msg.step) ? (
                      <label className="absolute -top-3 -left-3 bg-white text-gray-600 p-2 rounded-full shadow-md cursor-pointer hover:text-[var(--accent)] transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 z-10">
                        <Pencil size={14} />
                        <input 
                          type="file" 
                          accept="image/*" 
                          multiple={msg.step === 'galleryPhotos' || msg.step === 'memoriesPhotos'}
                          className="hidden" 
                          onChange={(e) => handleEditUpload(e, msg.id, msg.step!)}
                        />
                      </label>
                    ) : (
                      <button 
                        onClick={() => setEditingMessage({ id: msg.id, step: msg.step!, value: (typeof msg.content === 'string' && msg.content.toLowerCase() === 'skip') ? '' : String(msg.content ?? '') })}
                        className="absolute -top-3 -left-3 bg-white text-gray-600 p-2 rounded-full shadow-md cursor-pointer hover:text-[var(--accent)] transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 z-10"
                      >
                        <Pencil size={14} />
                      </button>
                    )
                  )}

                  {msg.imageUrls && msg.imageUrls.length > 0 && (
                    <div className="mt-2 flex gap-2 flex-wrap justify-end">
                      {msg.imageUrls.map((url, i) => (
                        <img key={i} src={url} alt="Uploaded" className={`object-cover rounded-lg shadow-sm ${msg.imageUrls!.length > 1 ? 'w-20 h-20' : 'w-48 h-32'}`} />
                      ))}
                      {msg.step && (
                        <label className="absolute -top-3 -left-3 bg-white text-gray-600 p-2 rounded-full shadow-md cursor-pointer hover:text-[var(--accent)] transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 z-10">
                          <Pencil size={14} />
                          <input 
                            type="file" 
                            accept="image/*" 
                            multiple={msg.step === 'galleryPhotos' || msg.step === 'memoriesPhotos'}
                            className="hidden" 
                            onChange={(e) => handleEditUpload(e, msg.id, msg.step!)}
                          />
                        </label>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>
      )}

      {isViewMode && <div className="fixed inset-0 -z-10" style={paper} aria-hidden />}
      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div 
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${isViewMode ? 'static min-h-screen' : 'bg-white'}`}
          >
            {/* Modal Header */}
            {!isViewMode && (
              <div className="h-16 border-b border-gray-100 flex items-center justify-between px-6 bg-white shrink-0">
                <h2 className="font-bold text-gray-800 text-lg">Website Preview</h2>
                <button 
                  onClick={() => setShowPreview(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-gray-600" />
                </button>
              </div>
            )}

            {/* Generated Website Content */}
            {activeTemplate.layout ? (
              <div className={isViewMode ? 'flex-1 flex flex-col' : 'nk-contain flex-1 min-h-0 flex flex-col overflow-hidden'}>
              <div className={`flex-1 overflow-y-auto ${isViewMode ? '' : 'min-h-0'}`}>
                <React.Suspense fallback={null}>
                  {activeTemplate.layout === 'silk-bow' ? <SilkBowInvite faith={activeTemplate.style === 'nikah' ? 'nikah' : activeTemplate.style === 'christian' ? 'christian' : 'hindu'} event={eventData} inviteId={inviteId} showRsvp={has('rsvp')} showMusic={has('music')} /> : activeTemplate.layout === 'emerald-munnar' ? <MunnarInvite event={eventData} inviteId={inviteId} showRsvp={has('rsvp')} showMusic={has('music')} /> : <NikahTemplate
                    data={fromEventData(eventData, activeTemplate.image, film)}
                    showRsvp={has('rsvp')}
                    showWishes={has('rsvp')}
                    showCountdown={has('countdown')}
                    showMusic={has('music')}
                    onRsvp={inviteId ? async r => {
                      await addDoc(collection(db, 'invitations', inviteId, 'rsvps'), { ...r, dietary: '', timestamp: Date.now() });
                    } : undefined}
                    wishesPath={inviteId ? ['invitations', inviteId, 'wishes'] : undefined}
                  />}
                </React.Suspense>
              </div>
              </div>
            ) : (
            <div className={`art-theme flex-1 overflow-y-auto overflow-x-hidden ${coverOnly ? 'flex flex-col' : ''}`} style={{ ...themeVars(pageArt), ...paper }}>
              <div className={`max-w-[480px] w-full mx-auto relative ${coverOnly ? 'my-auto' : 'min-h-full'}`}>
                
                {/* Music Player */}
                {has('music') && eventData.musicUrl && (
                  <MusicPlayer 
                    url={eventData.musicUrl} 
                    name={eventData.musicName} 
                    isViewMode={isViewMode}
                    isPublished={isPublished}
                    hasRsvps={rsvps.length > 0}
                  />
                )}

                {/* Hero Section */}
                {/* Hindu designs not drawn by ArtCover get its gold extras laid over them. */}
                <div className={hinduFx ? 'relative art-live art-hindu-fx' : undefined} style={hinduFx ? { containerType: 'inline-size', ['--ink' as any]: 'currentColor', ['--l' as any]: pageArt.colors.line } : undefined}>
                {hinduFx && <div key={`fx-${curtainMoving}-${entranceDone}`} className="absolute inset-0 z-20 pointer-events-none overflow-hidden" aria-hidden><HinduExtras c={pageArt.colors} halo={activeTemplate.hero === 'light'} /></div>}
                {activeTemplate.hero === 'art' ? (
                  <div>
                    <div className="max-w-[480px] mx-auto">
                      <ArtCover
                        // Curtain designs start their movement as the curtain opens.
                        key={`${activeTemplate.id}-${curtainMoving}`}
                        live
                        template={activeTemplate}
                        photo={eventData.bannerImage || undefined}
                        text={{
                          names: [eventData.groomName || people.p1, ...(people.couple ? [eventData.brideName || people.p2 || ''] : [])],
                          top: people.cardTop,
                          occasion: eventData.occasion || 'Celebration',
                          wedding: people.parents,
                          date: eventData.date ? new Date(`${eventData.date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Save the Date',
                          time: eventData.time ? new Date(`2000-01-01T${eventData.time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '',
                          venue: eventData.location,
                        }}
                      />
                    </div>
                  </div>
                ) : activeTemplate.hero === 'palace' ? (
                  <PalaceCard
                    names={[eventData.groomName || people.p1, ...(people.couple ? [eventData.brideName || people.p2 || ''] : [])]}
                    top={people.cardTop} occasion={eventData.occasion} wedding={people.couple && people.parents}
                    date={eventData.date} time={eventData.time} location={eventData.location} photo={eventData.bannerImage || undefined}
                    onAccept={has('rsvp') ? () => {
                      if (rsvpState === 'idle') setRsvpState('filling');
                      scrollToPart('invite-rsvp');
                    } : undefined}
                    onFestivities={said(eventData.schedule) ? () => scrollToPart('invite-schedule') : undefined}
                    onCloseDoors={() => setEntranceDone(false)}
                  />
                ) : activeTemplate.hero === 'velvet' || activeTemplate.hero === 'silk' ? (
                  <ClothCard
                    key={activeTemplate.id}
                    cloth={activeTemplate.hero}
                    names={[eventData.groomName || people.p1, ...(people.couple ? [eventData.brideName || people.p2 || ''] : [])]}
                    top={people.cardTop} occasion={eventData.occasion} wedding={people.couple && people.parents}
                    date={eventData.date} time={eventData.time} location={eventData.location} photo={eventData.bannerImage || undefined}
                    onReply={has('rsvp') ? () => {
                      if (rsvpState === 'idle') setRsvpState('filling');
                      scrollToPart('invite-rsvp');
                    } : undefined}
                    onSchedule={said(eventData.schedule) ? () => scrollToPart('invite-schedule') : undefined}
                    onReplay={() => setEntranceDone(false)}
                  />
                ) : activeTemplate.hero === 'card' ? (
                  <InvitationCard
                    template={activeTemplate}
                    groomName={eventData.groomName}
                    brideName={eventData.brideName}
                    people={people}
                    occasion={eventData.occasion}
                    date={eventData.date}
                    time={eventData.time}
                    location={eventData.location}
                  />
                ) : (
                <div className={`relative ${film ? 'h-[100svh] min-h-[560px] max-h-[900px] items-end' : `items-center ${has('venue') ? 'h-[75vh] min-h-[480px]' : 'min-h-[100svh]'}`} ${darkHero ? 'bg-gray-900' : 'bg-[var(--paper)]'} w-full flex justify-center overflow-hidden`}>
                  {film ? <FilmLoop src={filmVideo(film)} poster={filmStill(film)} className="absolute inset-0 w-full h-full object-cover object-top" /> : <img 
                    src={previewBanner} 
                    alt="Hero" 
                    className={`art-zoom absolute inset-0 w-full h-full object-cover ${darkHero ? '' : 'opacity-40 blur-[2px]'}`}
                  />}
                  <div className="absolute inset-0" style={{ background: film ? `linear-gradient(rgba(0,0,0,.12), transparent 22%, transparent 40%, ${pageArt.colors.bg}b3 64%, ${pageArt.colors.bg}e6 84%, ${pageArt.colors.bg})` : darkHero ? `linear-gradient(rgba(0,0,0,.2), rgba(0,0,0,.45) 55%, rgba(0,0,0,.72) 88%, ${pageArt.colors.bg})` : `linear-gradient(${pageArt.colors.bg}66, ${pageArt.colors.bg}cc 70%, ${pageArt.colors.bg})` }}></div>
                  
                  <div className={`relative z-10 text-center p-6 ${film ? '!pb-[84px] [&_p_svg]:hidden' : ''} ${darkHero ? '[&_h1]:!text-white [&_h3]:!text-white/90 [&_p]:!text-white/90 [&_a]:!text-white/90 [&_svg]:!text-[var(--line)]' : ''}`}>
                    <motion.div 
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                    >
                      <h3 className="text-xl md:text-2xl font-medium tracking-widest uppercase mb-4 text-[var(--accent)]">
                        {eventData.occasion} Celebration
                      </h3>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                    >
                      <h1 className="text-5xl font-serif mb-6 text-gray-800 drop-shadow-sm">
                        {coupleDisplayName}
                      </h1>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      whileInView={{ opacity: 1, width: 96 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.6 }}
                      className="h-1 bg-[var(--accent)] mx-auto mb-6 rounded-full"
                    ></motion.div>
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.8 }}
                      className="flex flex-col items-center gap-3 text-gray-700"
                    >
                      <p className="text-xl md:text-2xl font-light tracking-wider flex items-center gap-2 text-center flex-wrap justify-center">
                        <Calendar size={24} className="text-[var(--accent)]" />
                        <span>
                          {eventData.date ? new Date(`${eventData.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Save the Date'}
                          {eventData.time && ` at ${new Date(`2000-01-01T${eventData.time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`}
                        </span>
                      </p>
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventData.location || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-medium flex items-center gap-2 hover:text-[var(--accent)] transition-colors"
                      >
                        <MapPin size={20} className="text-[var(--accent)]" />
                        {eventData.location || 'Location TBD'}
                      </a>
                    </motion.div>
                  </div>
                </div>
                )}
                </div>

                {/* Countdown Section */}
                {has('countdown') && eventData.date && (
                  <ArtPage art={pageArt}>
                    <h2 className="text-3xl font-serif text-gray-800">Counting the days</h2>
                    <div className="art-rule"><span /></div>
                    <CountdownTimer targetDate={eventData.date} targetTime={eventData.time} />
                  </ArtPage>
                )}

                {/* Couple Section */}
                {has('couple') && <ArtPage art={pageArt}>
                  <div className="flex flex-col items-center justify-center gap-8">
                    <motion.div 
                      initial={{ opacity: 0, x: -50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.8 }}
                      className="text-center flex-1"
                    >
                      <div className="w-[46cqw] h-[46cqw] mx-auto rounded-full overflow-hidden mb-5 art-photo">
                        {portrait(eventData.groomPhoto, eventData.groomName || people.p1)}
                      </div>
                      <h2 className="text-4xl font-serif text-gray-800 mb-2">{eventData.groomName || people.p1}</h2>
                      {people.parents ? (<>
                        {said(eventData.groomParents) && <>
                          <p className="text-gray-500 italic mb-1">Son of</p>
                          <p className="text-gray-700 font-medium text-lg">{eventData.groomParents}</p>
                        </>}
                      </>) : (
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">{people.p1}</p>
                      )}
                    </motion.div>
                    {people.couple && (<>
                    
                    <motion.div 
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 0.5, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                      className="text-5xl text-[var(--accent)] font-serif"
                    >
                      &
                    </motion.div>
                    
                    <motion.div 
                      initial={{ opacity: 0, x: 50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.8 }}
                      className="text-center flex-1"
                    >
                      <div className="w-[46cqw] h-[46cqw] mx-auto rounded-full overflow-hidden mb-5 art-photo">
                        {portrait(eventData.bridePhoto, eventData.brideName || people.p2 || '')}
                      </div>
                      <h2 className="text-4xl font-serif text-gray-800 mb-2">{eventData.brideName || people.p2}</h2>
                      {people.parents ? (<>
                        {said(eventData.brideParents) && <>
                          <p className="text-gray-500 italic mb-1">Daughter of</p>
                          <p className="text-gray-700 font-medium text-lg">{eventData.brideParents}</p>
                        </>}
                      </>) : (
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">{people.p2}</p>
                      )}
                    </motion.div>
                    </>)}
                  </div>
                </ArtPage>}

                {/* Gallery Section */}
                {has('gallery') && previewGalleryPhotos.length > 0 && <ArtPage art={pageArt}>
                    <motion.h2 
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="text-3xl text-gray-800 mb-7 font-serif"
                    >
                      Captured Moments
                    </motion.h2>
                    <div className="grid grid-cols-2 gap-3">
                      {previewGalleryPhotos.map((url, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: i * 0.1 }}
                          className={`rounded-2xl overflow-hidden art-photo ${i === previewGalleryPhotos.length - 1 && i % 2 === 0 ? 'col-span-2 aspect-[4/3]' : 'aspect-square'}`}
                        >
                          <img src={url} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" alt={`Gallery ${i}`} />
                        </motion.div>
                      ))}
                    </div>
                  </ArtPage>}

                {/* Memories Section */}
                {has('memories') && previewMemoriesPhotos.length > 0 && <ArtPage art={pageArt}>
                    <motion.h2 
                      initial={{ opacity: 0, x: 30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="text-3xl text-gray-800 mb-7 font-serif"
                    >
                      Sweet Memories
                    </motion.h2>
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                    >
                      <AutoSlider photos={previewMemoriesPhotos} />
                    </motion.div>
                  </ArtPage>}

                {/* Venue & Location Section */}
                {has('venue') && eventData.location && (
                  <ArtPage art={pageArt}>
                    <motion.h2 
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="text-3xl font-bold text-gray-800 mb-6 font-serif"
                    >
                      Venue & Location
                    </motion.h2>
                    <motion.div 
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className="art-card p-3 pb-5 rounded-3xl"
                    >
                      <div className="w-full h-48 rounded-2xl overflow-hidden bg-gray-100 mb-4 relative">
                        <iframe
                          title="Venue Map"
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          loading="lazy"
                          allowFullScreen
                          referrerPolicy="no-referrer-when-downgrade"
                          src={`https://maps.google.com/maps?q=${encodeURIComponent(eventData.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                        ></iframe>
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2 uppercase tracking-wide">
                        {eventData.location.split(',')[0].trim()}
                      </h3>
                      {eventData.location.split(',').length > 1 && (
                        <p className="text-gray-500 uppercase text-sm tracking-wider mb-4">
                          {eventData.location.split(',').slice(1).join(',').trim()}
                        </p>
                      )}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventData.location)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 art-btn px-6 py-3 rounded-full font-bold transition-colors mt-4 whitespace-nowrap"
                      >
                        <MapPin size={18} />
                        <span>Navigate Location</span>
                      </a>
                    </motion.div>
                  </ArtPage>
                )}

                {/* Details Section & RSVP */}
                {has('rsvp') && <ArtPage art={pageArt}>
                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-3xl font-bold text-gray-800 mb-6 font-serif"
                  >
                    Join us to celebrate!
                  </motion.h2>
                  <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-gray-600 text-lg leading-relaxed"
                  >
                    We are so excited to share this special {eventData.occasion.toLowerCase() || 'event'} with our favorite people. 
                    Please explore the website for more details about the event, travel information, and to RSVP.
                  </motion.p>


                  <div className="mt-8 text-left">
                    {has('schedule') && ((eventData.schedule && eventData.schedule.toLowerCase() !== 'skip') || !isViewMode) && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        id="invite-schedule"
                        className="art-card p-6 rounded-3xl relative group"
                      >
                        {!isViewMode && (
                          <button onClick={() => setEditingMessage({ id: 'schedule', step: 'schedule', value: (!eventData.schedule || eventData.schedule.toLowerCase() === 'skip') ? '' : eventData.schedule })} className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-gray-800">
                            <Pencil size={16} />
                          </button>
                        )}
                        <h3 className="text-2xl font-bold text-gray-800 mb-4 font-serif flex items-center gap-2">
                          <Calendar className="text-[var(--accent)]" /> Schedule
                        </h3>
                        <div className="text-gray-600 whitespace-pre-line leading-relaxed">
                          {(!eventData.schedule || eventData.schedule.toLowerCase() === 'skip') ? (
                            <span className="italic opacity-50">No schedule added. Click the pencil icon to add one.</span>
                          ) : activeTemplate.hero === 'palace' ? <PalaceFestivities schedule={eventData.schedule} /> : activeTemplate.hero === 'velvet' || activeTemplate.hero === 'silk' ? <ClothSchedule schedule={eventData.schedule} /> : (
                            eventData.schedule
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </ArtPage>}

                {/* Bon Appétit Menu Section */}
                    {has('menu') && ((eventData.menu && eventData.menu.toLowerCase() !== 'skip') || !isViewMode) && (
                      <ArtPage art={pageArt}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="relative group"
                      >
                        {!isViewMode && (
                          <button onClick={() => setEditingMessage({ id: 'menu', step: 'menu', value: (!eventData.menu || eventData.menu.toLowerCase() === 'skip') ? '' : eventData.menu })} className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-gray-800">
                            <Pencil size={16} />
                          </button>
                        )}
                        {(!eventData.menu || eventData.menu.toLowerCase() === 'skip') ? (
                          <div className="art-card p-6 rounded-3xl text-center">
                            <h3 className="text-2xl font-bold text-gray-800 mb-2 font-serif flex items-center justify-center gap-2">
                              <UtensilsCrossed className="text-[var(--accent)]" /> Bon Appétit
                            </h3>
                            <span className="italic opacity-50 text-gray-600">No menu added. Click the pencil icon to add one.</span>
                          </div>
                        ) : (
                          <BonAppetitMenu menu={eventData.menu} title={people.feast} />
                        )}
                      </motion.div>
                      </ArtPage>
                    )}

                  {/* RSVP Section */}
                  {has('rsvp') && <div id="invite-rsvp"><ArtPage art={pageArt}>
                  <h2 className="text-3xl font-serif text-gray-800">Will you join us?</h2>
                  <div className="art-rule !mb-0"><span /></div>
                  {rsvpState === 'idle' && (
                    <button 
                      onClick={() => setRsvpState('filling')}
                      className="art-btn mt-8 mx-auto px-10 py-4 rounded-full font-bold text-lg transition-colors"
                    >
                      RSVP Now
                    </button>
                  )}

                  {rsvpState === 'filling' && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      onSubmit={async (e) => { 
                        e.preventDefault(); 
                        if (inviteId) {
                          try {
                            await addDoc(collection(db, 'invitations', inviteId, 'rsvps'), {
                              ...rsvpForm,
                              timestamp: Date.now()
                            });
                            setRsvpState('submitted');
                          } catch (error) {
                            console.error("Error submitting RSVP", error);
                            alert("Failed to submit RSVP.");
                          }
                        } else {
                          setRsvps(prev => [...prev, { ...rsvpForm, timestamp: Date.now() }]);
                          setRsvpState('submitted'); 
                        }
                      }} 
                      className="art-card mt-8 p-5 rounded-3xl text-left"
                    >
                      <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">RSVP</h3>
                      <div className="space-y-5">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                          <input 
                            required 
                            type="text" 
                            placeholder="e.g. Jane Doe"
                            value={rsvpForm.name} 
                            onChange={e => setRsvpForm({...rsvpForm, name: e.target.value})} 
                            className="w-full art-input px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Will you attend?</label>
                          <div className="flex flex-col gap-3">
                            <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${rsvpForm.attending === 'yes' ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50' : 'border-[var(--line)]/40'}`}>
                              <input 
                                type="radio" 
                                name="attending" 
                                value="yes" 
                                checked={rsvpForm.attending === 'yes'} 
                                onChange={e => setRsvpForm({...rsvpForm, attending: e.target.value})} 
                                className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" 
                              />
                              <span className="font-medium text-gray-700">Joyfully Accept</span>
                            </label>
                            <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${rsvpForm.attending === 'no' ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50' : 'border-[var(--line)]/40'}`}>
                              <input 
                                type="radio" 
                                name="attending" 
                                value="no" 
                                checked={rsvpForm.attending === 'no'} 
                                onChange={e => setRsvpForm({...rsvpForm, attending: e.target.value})} 
                                className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" 
                              />
                              <span className="font-medium text-gray-700">Regretfully Decline</span>
                            </label>
                          </div>
                        </div>
                        
                        {rsvpForm.attending === 'yes' && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Guests</label>
                              <input 
                                type="number" 
                                min="1" 
                                max="10" 
                                value={rsvpForm.guests} 
                                onChange={e => setRsvpForm({...rsvpForm, guests: parseInt(e.target.value) || 1})} 
                                className="w-full art-input px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all" 
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Dietary Restrictions (Optional)</label>
                              <textarea 
                                placeholder="e.g. Vegetarian, Gluten-free"
                                value={rsvpForm.dietary} 
                                onChange={e => setRsvpForm({...rsvpForm, dietary: e.target.value})} 
                                className="w-full art-input px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all resize-none" 
                                rows={2}
                              ></textarea>
                            </div>
                          </motion.div>
                        )}
                        
                        <button type="submit" className="art-btn w-full px-6 py-4 rounded-xl font-bold text-lg transition-colors mt-2">
                          Send RSVP
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setRsvpState('idle')}
                          className="w-full text-gray-500 font-medium py-2 hover:text-gray-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {rsvpState === 'submitted' && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="art-card mt-8 p-6 rounded-3xl"
                    >
                      <div className="art-btn w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check size={32} />
                      </div>
                      <h3 className="text-2xl font-bold mb-2">Thank you, {rsvpForm.name}!</h3>
                      <p className="text-gray-600 mb-6">
                        Your RSVP has been received. <br/>
                        {rsvpForm.attending === 'yes' 
                          ? "We can't wait to celebrate with you!" 
                          : "We will miss you!"}
                      </p>
                      <button 
                        onClick={() => { 
                          setRsvpState('idle'); 
                          setRsvpForm({ name: '', attending: 'yes', guests: 1, dietary: '' }); 
                        }} 
                        className="text-sm font-bold text-[var(--accent)] hover:text-[var(--accent-dark)] transition-colors"
                      >
                        Submit another response
                      </button>
                    </motion.div>
                  )}
                </ArtPage></div>}
              </div>
            </div>

            )}

            {/* Floating Map Button */}
            {eventData.location && !activeTemplate.layout ? (
              <div className={`${isViewMode ? 'fixed' : 'absolute'} right-3 md:right-6 z-40 flex flex-col gap-3 ${!isViewMode ? 'bottom-28' : 'bottom-6'}`}>
                {eventData.location && (
                  <button
                    onClick={() => setShowMapModal(true)}
                    className="bg-white text-[var(--accent)] p-3 md:p-4 rounded-full shadow-lg hover:bg-gray-50 transition-colors flex items-center justify-center border border-gray-100"
                    title="View Location"
                  >
                    <MapPin size={24} />
                  </button>
                )}
              </div>
            ) : null}

            {/* Action Bar */}
            {!isViewMode && (
              <div className="h-20 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between px-6 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-3">
                  {rsvps.length > 0 && (
                    <button 
                      onClick={() => setShowGuestList(true)}
                      className="bg-[var(--accent-soft)] text-[var(--accent)] px-5 py-3 rounded-full font-bold hover:bg-pink-100 transition-colors flex items-center gap-2"
                    >
                      <Users size={20} />
                      <span className="hidden sm:inline">Guest List ({rsvps.length})</span>
                    </button>
                  )}
                </div>
                
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={() => setShowEditDetails(true)}
                    className="bg-[var(--accent)] text-white px-5 py-3 rounded-full font-bold hover:bg-[var(--accent-dark)] transition-colors flex items-center gap-2 shadow-md"
                  >
                    <Pencil size={20} />
                    <span>Edit</span>
                  </button>
                  <button
                    aria-label="Change design"
                    onClick={() => setShowTemplatePicker(true)}
                    className="bg-[var(--accent-soft)] text-[var(--accent-dark)] px-5 py-3 rounded-full font-bold hover:brightness-95 transition flex items-center gap-2"
                  >
                    <Wand2 size={20} />
                    <span className="hidden sm:inline">Design</span>
                  </button>
                  <button
                    aria-label="Share"
                    onClick={handleShareClick}
                    disabled={isPublishing}
                    className="bg-gray-100 text-gray-800 px-5 py-3 rounded-full font-bold hover:bg-gray-200 transition-colors flex items-center gap-2 shadow-md disabled:opacity-70"
                  >
                    <Share2 size={20} />
                    <span className="hidden sm:inline">{isPublishing ? 'Saving...' : 'Share'}</span>
                    {tierPrice(activeTemplate.tier) > 0 && <span className="text-xs bg-[var(--accent)] text-white rounded-full px-2 py-0.5">₹{tierPrice(activeTemplate.tier)}</span>}
                  </button>
                </div>
              </div>
            )}
            
            {/* Map Modal */}
            <AnimatePresence>
              {showMapModal && eventData.location && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                >
                  <motion.div 
                    initial={{ scale: 0.95, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl w-full max-w-2xl flex flex-col overflow-hidden shadow-2xl"
                  >
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/80">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800 font-serif">Venue Location</h2>
                        <p className="text-sm text-gray-500 mt-1">{eventData.location}</p>
                      </div>
                      <button onClick={() => setShowMapModal(false)} className="p-3 hover:bg-gray-200 rounded-full transition-colors bg-white shadow-sm">
                        <X size={20} className="text-gray-600" />
                      </button>
                    </div>
                    <div className="p-6 bg-white">
                      <div className="w-full h-[60vh] bg-gray-100 rounded-2xl overflow-hidden relative">
                        <iframe 
                          width="100%" 
                          height="100%" 
                          style={{ border: 0 }} 
                          loading="lazy" 
                          allowFullScreen 
                          referrerPolicy="no-referrer-when-downgrade" 
                          src={`https://maps.google.com/maps?q=${encodeURIComponent(eventData.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                        ></iframe>
                      </div>
                      <div className="mt-6 flex justify-center">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventData.location)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[var(--accent)] text-white px-8 py-3 rounded-full font-bold hover:bg-[var(--accent-dark)] transition-colors shadow-md"
                        >
                          <MapPin size={18} />
                          Open in Google Maps
                        </a>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Guest List Modal */}
            <AnimatePresence>
              {showGuestList && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                >
                  <motion.div 
                    initial={{ scale: 0.95, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
                  >
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/80">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800 font-serif">Guest List</h2>
                        <p className="text-sm text-gray-500 mt-1">Manage your RSVPs</p>
                      </div>
                      <button onClick={() => setShowGuestList(false)} className="p-3 hover:bg-gray-200 rounded-full transition-colors bg-white shadow-sm">
                        <X size={20} className="text-gray-600" />
                      </button>
                    </div>
                    <div className="p-6 overflow-y-auto flex-1 bg-white">
                      {rsvps.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <Users size={32} />
                          </div>
                          <p className="text-gray-500 font-medium text-lg">No RSVPs yet.</p>
                          <p className="text-gray-400 text-sm mt-1">Share your website to start receiving responses!</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {rsvps.map((rsvp, idx) => (
                            <div key={idx} className="p-5 border border-gray-100 rounded-2xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 hover:shadow-md transition-shadow bg-gray-50/30">
                              <div>
                                <h4 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                                  {rsvp.name}
                                  {rsvp.attending === 'yes' ? (
                                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-md font-bold tracking-wide uppercase">Attending</span>
                                  ) : (
                                    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-md font-bold tracking-wide uppercase">Declined</span>
                                  )}
                                </h4>
                                {rsvp.attending === 'yes' && (
                                  <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
                                    <Users size={14} className="text-gray-400" />
                                    {rsvp.guests} {rsvp.guests === 1 ? 'Guest' : 'Guests'}
                                  </p>
                                )}
                                {rsvp.dietary && (
                                  <p className="text-sm text-gray-600 mt-2 bg-white px-3 py-1.5 rounded-lg border border-gray-100 inline-block shadow-sm">
                                    <span className="font-semibold text-gray-700">Dietary:</span> {rsvp.dietary}
                                  </p>
                                )}
                              </div>
                              <div className="text-xs font-medium text-gray-400 bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm self-start sm:self-auto">
                                {new Date(rsvp.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-between items-center text-sm font-medium">
                      <div className="flex items-center gap-2 text-green-700 bg-green-100/50 px-4 py-2 rounded-xl">
                        <Check size={16} />
                        <span>Total Attending: {rsvps.filter(r => r.attending === 'yes').reduce((acc, curr) => acc + curr.guests, 0)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-red-700 bg-red-100/50 px-4 py-2 rounded-xl">
                        <X size={16} />
                        <span>Declined: {rsvps.filter(r => r.attending === 'no').length}</span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Creator reopening their own shared link (same browser). Guests never get this. */}
      {isViewMode && isCreator && showPreview && !showEditDetails && (
        <button
          onClick={() => setShowEditDetails(true)}
          className="fixed left-4 z-[70] bg-[var(--accent)] text-white pl-4 pr-5 py-2.5 rounded-full font-bold hover:bg-[var(--accent-dark)] transition-colors flex items-center gap-2 shadow-lg"
          style={{ top: 'calc(16px + env(safe-area-inset-top))' }}
        >
          <Pencil size={18} /> Edit
        </button>
      )}

      {/* Edit all details, from the preview */}
      <AnimatePresence>
        {showEditDetails && (
          <EditDetails
            data={eventData}
            people={people}
            has={has}
            nikah={!!activeTemplate.layout}
            musicOptions={MUSIC_OPTIONS}
            compressOne={compressImage}
            compressMany={compressMany}
            onSave={saveDetails}
            onClose={() => setShowEditDetails(false)}
          />
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingMessage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setEditingMessage(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Detail</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2 capitalize">
                  {editingMessage.step.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                {(editingMessage.step === 'schedule' || editingMessage.step === 'menu') ? (
                  <textarea
                    value={editingMessage.value}
                    onChange={(e) => setEditingMessage({ ...editingMessage, value: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all min-h-[120px]"
                    autoFocus
                  />
                ) : (
                  <input
                    type={editingMessage.step === 'date' ? 'date' : editingMessage.step === 'time' ? 'time' : 'text'}
                    value={editingMessage.value}
                    onChange={(e) => setEditingMessage({ ...editingMessage, value: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all"
                    autoFocus
                  />
                )}
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setEditingMessage(null)}
                  className="px-6 py-3 rounded-full font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleEditSave}
                  className="bg-[var(--accent)] text-white px-6 py-3 rounded-full font-bold hover:bg-[var(--accent-dark)] transition-colors shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/80">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 font-serif">Share Invitation</h2>
                  <p className="text-sm text-gray-500 mt-1">Invite your friends and family</p>
                </div>
                <button onClick={() => setShowShareModal(false)} className="p-3 hover:bg-gray-200 rounded-full transition-colors bg-white shadow-sm">
                  <X size={20} className="text-gray-600" />
                </button>
              </div>
              <div className="p-6 bg-white space-y-4">
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      const shareUrl = getInviteShareUrl();
                      const shareData = {
                        title: `${coupleDisplayName} — ${eventData.occasion || 'Invitation'}`,
                        text: `You're invited! View our ${eventData.occasion || 'event'} invitation and RSVP.`,
                        url: shareUrl,
                      };
                      if (navigator.share) {
                        try {
                          await navigator.share(shareData);
                          return;
                        } catch (error) {
                          if ((error as Error).name === 'AbortError') return;
                        }
                      }
                      if (await copyText(shareUrl)) {
                        alert('Invitation link copied to clipboard!');
                      } else {
                        window.prompt('Copy your invitation link:', shareUrl);
                      }
                    }}
                    className="w-full bg-gray-100 text-gray-800 py-4 rounded-xl font-bold hover:bg-gray-200 transition-colors shadow-sm flex items-center justify-center gap-3"
                  >
                    <Copy size={20} />
                    <span>Copy Link / Share</span>
                  </button>

                  <a
                    href={getWhatsAppShareUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] text-white py-4 rounded-xl font-bold hover:bg-[#20bd5a] transition-colors shadow-sm flex items-center justify-center gap-3"
                  >
                    <WhatsAppIcon />
                    <span>Share on WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Curtain opening for curtain designs */}
      <AnimatePresence>
        {showPreview && activeTemplate.entrance === 'palace' && !entranceDone && (
          <PalaceEntrance
            key="palace"
            names={[eventData.groomName || people.p1, ...(people.couple ? [eventData.brideName || people.p2 || ''] : [])]}
            onOpenStart={() => {
              setCurtainMoving(true);
              document.querySelector<HTMLAudioElement>('audio[data-bg-music]')?.play().catch(() => {});
            }}
            onOpened={() => setEntranceDone(true)}
          />
        )}
        {showPreview && activeTemplate.entrance === 'velvet' && !entranceDone && (
          <VelvetEntrance
            key="velvet"
            names={[eventData.groomName || people.p1, ...(people.couple ? [eventData.brideName || people.p2 || ''] : [])]}
            date={eventData.date}
            onOpenStart={() => {
              setCurtainMoving(true);
              document.querySelector<HTMLAudioElement>('audio[data-bg-music]')?.play().catch(() => {});
            }}
            onOpened={() => setEntranceDone(true)}
          />
        )}
        {showPreview && activeTemplate.entrance === 'silk' && !entranceDone && <SilkEntrance key="silk" onOpened={() => setEntranceDone(true)} />}
        {showPreview && activeTemplate.entrance === 'curtain' && !entranceDone && (
          <SignatureCurtain
            key="entrance"
            template={activeTemplate}
            names={[eventData.groomName || people.p1, ...(people.couple ? [eventData.brideName || people.p2 || ''] : [])]}
            onOpenStart={() => {
              setCurtainMoving(true);
              // Designs with a cover button of their own open it behind the curtain, so one tap is enough.
              document.querySelector<HTMLElement>('[data-open-invite]')?.click();
              // Must run inside the tap so browsers allow sound.
              document.querySelector<HTMLAudioElement>('audio[data-bg-music]')?.play().catch(() => {});
            }}
            onOpened={() => setEntranceDone(true)}
          />
        )}
      </AnimatePresence>
      {/* Hindu designs: warm light glowing through the gap until the entrance opens. */}
      {showPreview && activeTemplate.style === 'hindu' && activeTemplate.entrance && activeTemplate.entrance !== 'silk' && !entranceDone && !curtainMoving && (
        createPortal(<div className="art-seam-wait" aria-hidden />, document.body)
      )}

      {/* Change Design Modal */}
      <AnimatePresence>
        {showTemplatePicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-[#fffdfc] overflow-y-auto"
          >
            <TemplatePicker
              eventLabel={eventData.occasion || 'Event'}
              eventType={eventData.eventType}
              selectedId={activeTemplate.id}
              onBack={() => setShowTemplatePicker(false)}
              backLabel="Done"
              onSelect={(t) => {
                setEventData(prev => ({ ...prev, templateId: t.id }));
                setShowTemplatePicker(false);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {payFor && (
          <PaymentModal
            template={payFor}
            price={tierPrice(payFor.tier)}
            tierLabel={TIERS.find(x => x.id === payFor.tier)!.label}
            inviteId={inviteId}
            onClose={() => setPayFor(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
