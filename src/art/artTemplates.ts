// The illustrated designs. Each one is a frame + motif + colour palette + lettering,
// drawn by ArtCover.tsx. To add a design, add a row to ROWS.
// A design's id comes from its name, and shared invitations store that id: don't rename designs.
import type { DesignStyle, InviteTemplate, Tier } from '../templates';

export type Frame =
  | 'line' | 'deco' | 'arch' | 'mughal' | 'temple' | 'gothic' | 'corners' | 'wreath' | 'garland' | 'sprigs'
  | 'scallop' | 'jali' | 'band' | 'editorial' | 'bunting' | 'balloons' | 'confetti' | 'stars' | 'clouds' | 'gingham' | 'rays' | 'hills';
export type Motif =
  | 'crescent' | 'lantern' | 'mosque' | 'star8' | 'mandala' | 'lotus' | 'diya' | 'kalash' | 'peacock'
  | 'cross' | 'church' | 'bells' | 'rings' | 'candle' | 'rose' | 'sprig' | 'monogram' | 'heart'
  | 'cake' | 'balloon' | 'crown' | 'gift' | 'teddy' | 'moon' | 'rainbow' | 'bottle' | 'pram'
  | 'house' | 'key' | 'door' | 'sun' | 'marigold' | 'bowl' | 'glasses'
  | 'om' | 'elephant' | 'gopuram' | 'dove' | 'lily' | 'book' | 'none';

export interface Palette {
  bg: string; bg2: string;    // paper, top to bottom
  ink: string; line: string;  // lettering, and fine ornament lines
  a: string; b: string; leaf: string; // flowers / shapes
  accent: string; deep: string; soft: string; // buttons and small headings on the pages after the cover
}
const p = (bg: string, bg2: string, ink: string, line: string, a: string, b: string, leaf: string, accent: string, deep: string, soft: string): Palette =>
  ({ bg, bg2, ink, line, a, b, leaf, accent, deep, soft });

export const PALETTES = {
  ivory:    p('#fdfaf3', '#f7efe0', '#4a3a24', '#b8924a', '#e3c48d', '#f0dfc0', '#a3a77f', '#a37c35', '#7d5d24', '#f8f1e3'),
  emerald:  p('#0f3d33', '#0a2b25', '#f5ead0', '#d3b06a', '#d3b06a', '#1c5a4b', '#3f8069', '#1f6b58', '#124a3c', '#e9f3ef'),
  mint:     p('#f2f8f3', '#dfeee3', '#1f4d3d', '#b0924f', '#a9d0b6', '#cfe5d5', '#7fae90', '#3f7d63', '#2a5c47', '#edf6f0'),
  navy:     p('#14213f', '#0d162c', '#f3ead6', '#d2b271', '#d2b271', '#243660', '#5c7198', '#33497a', '#1f3058', '#edf0f7'),
  teal:     p('#eef7f7', '#d8ebeb', '#14494d', '#b48f4c', '#8cc3c4', '#bfe0df', '#6da29b', '#23797d', '#15565a', '#e8f4f4'),
  maroon:   p('#5c1020', '#3f0a16', '#fbe9c9', '#dcb163', '#e8a33d', '#7c1d30', '#6f8a4a', '#8c1d33', '#661324', '#fbecee'),
  crimson:  p('#fff6ec', '#fde6d2', '#7d1526', '#c48a32', '#d9353f', '#f4a52f', '#5f8f4f', '#b3243a', '#861728', '#fdeeea'),
  marigold: p('#fff8e1', '#ffe9ad', '#7a3d06', '#d18a12', '#f6a313', '#fcc53a', '#6f9a3e', '#b96a06', '#985706', '#fff4d9'),
  saffron:  p('#fff3e6', '#ffdcbc', '#84300b', '#cf7a25', '#f0762a', '#fbb347', '#6c9351', '#cc5b17', '#9a4010', '#ffefe2'),
  peacock:  p('#e9f6f4', '#cfeae8', '#0d4657', '#b98e3c', '#1c8a94', '#3aa985', '#3f8f6d', '#12707d', '#0b5260', '#e4f3f4'),
  plum:     p('#42173f', '#2d0e2c', '#fae6ee', '#dcb27b', '#c9669b', '#5e2859', '#7d9a78', '#83337c', '#5f2259', '#f8edf7'),
  blush:    p('#fff6f5', '#fbe3e2', '#6b3540', '#c79a6b', '#eea9ae', '#f8d2d0', '#9fb493', '#c2606f', '#974452', '#fdf0f0'),
  rosewood: p('#f9eeea', '#efd8d0', '#5d2a27', '#b3805a', '#c9776c', '#e3aca0', '#8e9a76', '#a8534a', '#7f3a33', '#faefec'),
  lilac:    p('#f8f5fc', '#e9e1f5', '#45335f', '#a98fbe', '#bfa5dc', '#ddceef', '#9db39d', '#7d5fa5', '#5b427e', '#f4effa'),
  sage:     p('#f6f8f2', '#e3eadb', '#35462f', '#a39a62', '#c9d6b8', '#f1e3cf', '#7f9a72', '#5f7d53', '#455e3b', '#eff4eb'),
  olive:    p('#faf8ef', '#ece8d3', '#434320', '#a3904e', '#dccf9f', '#efe6c4', '#8a8d52', '#77752f', '#55541f', '#f5f3e4'),
  dusty:    p('#f4f7fa', '#dde6ee', '#2f4459', '#8fa3b5', '#a9c0d4', '#d0dde8', '#93aaa0', '#4f7191', '#36536e', '#edf3f8'),
  mono:     p('#ffffff', '#f5f5f4', '#1c1b1a', '#8b8781', '#d8d5d0', '#ecebe8', '#a5a39c', '#3d3b38', '#1f1e1c', '#f4f3f1'),
  noir:     p('#171513', '#0d0c0b', '#f4ecdc', '#c8a565', '#c8a565', '#2b2723', '#6c6a53', '#8d6d32', '#5f4820', '#f6f1e6'),
  wine:     p('#faf3f0', '#f0dfda', '#571c2c', '#a97b55', '#8f2f45', '#d99aa0', '#7f8d6c', '#8f2f45', '#6a1f31', '#faeef0'),
  terra:    p('#fbf3ea', '#f3dfcb', '#6a3520', '#b97a4c', '#cf7f56', '#e9b48f', '#93976a', '#b2603a', '#864526', '#fbf0e8'),
  sand:     p('#f7f1e8', '#e9ddca', '#4d4030', '#a38c68', '#d6c09b', '#e8dac1', '#a3a184', '#8b7248', '#665232', '#f6f0e5'),
  sky:      p('#eff8ff', '#d3eafb', '#1f4868', '#6aa5cc', '#8cc4ea', '#fbd27a', '#93c3a5', '#3783b2', '#24618a', '#e9f5fd'),
  candy:    p('#fff4f8', '#ffdfeb', '#7c2350', '#ea7ba6', '#f58fb4', '#ffd166', '#7ccfc0', '#d04480', '#9d2d5e', '#fff0f6'),
  party:    p('#fffdf6', '#fff1cf', '#33306b', '#f2a03d', '#f2617a', '#42b8c4', '#7bc67e', '#5a53b8', '#3f3990', '#f0effb'),
  night:    p('#20244d', '#13163a', '#fff4d8', '#f4cf7a', '#f4cf7a', '#5d64b0', '#8087cf', '#4b52a0', '#333a7d', '#eeeffa'),
  jungle:   p('#f3f9ea', '#d9ecc2', '#24502d', '#b4883a', '#f4b544', '#f07f53', '#5aa15c', '#3c8443', '#28622f', '#eef7ea'),
  peach:    p('#fff8f1', '#ffe5d2', '#7c4330', '#e0a077', '#f8b593', '#ffd9b8', '#a5c0a0', '#c2673c', '#9d5431', '#fff2e9'),
  cocoa:    p('#f8f0e6', '#ead8c3', '#553722', '#b18a61', '#c49a6c', '#e4c9a5', '#9aa57f', '#8d6239', '#694627', '#f7efe5'),
};
export type PaletteName = keyof typeof PALETTES;

const FONT = {
  vibes: '"Great Vibes", cursive',
  pinyon: '"Pinyon Script", "Great Vibes", cursive',
  parisienne: '"Parisienne", "Great Vibes", cursive',
  cormorant: '"Cormorant Garamond", Georgia, serif',
  playfair: '"Playfair Display", Georgia, serif',
  cinzel: '"Cinzel", Georgia, serif',
  marcellus: '"Marcellus", Georgia, serif',
  italiana: '"Italiana", Georgia, serif',
  rozha: '"Rozha One", "Playfair Display", serif',
  dm: '"DM Serif Display", Georgia, serif',
  poiret: '"Poiret One", "Jost", sans-serif',
  fredoka: '"Fredoka", "Quicksand", sans-serif',
  pacifico: '"Pacifico", "Great Vibes", cursive',
};
type FontName = keyof typeof FONT;
export const isScript = (font: string) => /cursive$/.test(font);

type Row = [name: string, tier: Tier, style: DesignStyle, tagline: string, frame: Frame, motif: Motif, palette: PaletteName, font: FontName, extra?: 'curtain' | 'top'];
const L: Tier = 'luxury', P: Tier = 'premium', S: Tier = 'standard', B: Tier = 'basic';

const ROWS: Row[] = [
  // ---- Nikah
  ['Emerald Mihrab', L, 'nikah', 'Deep green and gold arch', 'mughal', 'lantern', 'emerald', 'cormorant', 'top'],
  ['Pearl Nikah', L, 'nikah', 'Ivory curtains and gold lattice', 'jali', 'crescent', 'ivory', 'pinyon', 'curtain'],
  ['Midnight Crescent', P, 'nikah', 'Gold moon on a navy sky', 'stars', 'mosque', 'navy', 'cinzel'],
  ['Mint Mughal', P, 'nikah', 'Soft green palace arch', 'mughal', 'star8', 'mint', 'cormorant'],
  ['Noor', P, 'nikah', 'Golden rays of light', 'rays', 'crescent', 'ivory', 'marcellus'],
  ['Teal Minaret', S, 'nikah', 'Mosque domes in teal', 'arch', 'mosque', 'teal', 'playfair'],
  ['Rose Nikah', S, 'nikah', 'Blush roses and crescent', 'corners', 'crescent', 'blush', 'vibes'],
  ['Geometric Gold', S, 'nikah', 'Eight-point star border', 'jali', 'star8', 'sand', 'cinzel'],
  ['Simple Crescent', B, 'nikah', 'Quiet, thin gold lines', 'line', 'crescent', 'ivory', 'cormorant'],
  ['White Lantern', B, 'nikah', 'Lantern on clean white', 'arch', 'lantern', 'mono', 'marcellus'],
  ['Olive Nikah', B, 'nikah', 'Olive leaves and calm', 'sprigs', 'star8', 'olive', 'cormorant'],
  ['Green Dome', B, 'nikah', 'Mosque in soft green', 'line', 'mosque', 'mint', 'marcellus'],
  ['Blue Crescent', B, 'nikah', 'Crescent on powder blue', 'scallop', 'crescent', 'dusty', 'cormorant'],
  ['Blush Nikah', B, 'nikah', 'Pink arch and lantern', 'arch', 'lantern', 'blush', 'parisienne'],
  ['Emerald Simple', B, 'nikah', 'Dark green, gold crescent', 'line', 'crescent', 'emerald', 'cinzel'],
  ['Nikah Rings', B, 'nikah', 'Two rings and green leaves', 'sprigs', 'rings', 'sage', 'vibes'],
  ['Golden Border', B, 'nikah', 'Gold bands, eight-point star', 'band', 'star8', 'ivory', 'cormorant'],
  ['Lilac Nikah', B, 'nikah', 'Lavender flowers and crescent', 'corners', 'crescent', 'lilac', 'pinyon'],
  ['Desert Mosque', B, 'nikah', 'Warm sand and terracotta', 'arch', 'mosque', 'terra', 'italiana'],
  ['Navy Lantern', B, 'nikah', 'Gold lantern on navy', 'deco', 'lantern', 'navy', 'marcellus'],
  ['Teal Lattice', B, 'nikah', 'Star lattice in teal', 'jali', 'monogram', 'teal', 'playfair'],
  ['Ivory Minaret', S, 'nikah', 'Gold mosque, art deco lines', 'deco', 'mosque', 'ivory', 'cormorant'],
  ['Sage Crescent', S, 'nikah', 'Garden wreath and crescent', 'wreath', 'crescent', 'sage', 'pinyon'],
  ['Plum Arabesque', S, 'nikah', 'Deep plum with gold bands', 'band', 'crescent', 'plum', 'cormorant'],
  ['Rosewood Lantern', S, 'nikah', 'Antique roses and lantern', 'corners', 'lantern', 'rosewood', 'parisienne'],
  ['Lace Mosque', S, 'nikah', 'Mosque framed in lace', 'scallop', 'mosque', 'cocoa', 'marcellus'],
  ['Starlit Nikah', S, 'nikah', 'Gold stars on black', 'stars', 'crescent', 'noir', 'italiana'],
  ['Mint Lattice', S, 'nikah', 'Star lattice in mint', 'jali', 'lantern', 'mint', 'cormorant'],
  ['Golden Dawn', S, 'nikah', 'Sun rays over the mosque', 'rays', 'mosque', 'marigold', 'playfair'],
  ['Lilac Arch', S, 'nikah', 'Lavender arch and star', 'arch', 'star8', 'lilac', 'cinzel'],
  ['Olive Lantern', S, 'nikah', 'Olive branches and lantern', 'sprigs', 'lantern', 'olive', 'vibes'],

  ['Sapphire Arch', P, 'nikah', 'Navy palace arch, gold crescent', 'mughal', 'crescent', 'navy', 'cormorant', 'top'],
  ['Wine Garden', P, 'nikah', 'Wine roses and crescent', 'corners', 'crescent', 'wine', 'pinyon'],
  ['Teal Palace', P, 'nikah', 'Teal palace arch and lantern', 'mughal', 'lantern', 'teal', 'playfair'],
  ['Emerald Lattice', P, 'nikah', 'Gold lattice on dark green', 'jali', 'mosque', 'emerald', 'marcellus'],
  ['Blush Wreath', P, 'nikah', 'Pink flowers round your initials', 'wreath', 'monogram', 'blush', 'parisienne'],
  ['Gilded Noir', P, 'nikah', 'Black and gold eight-point star', 'deco', 'star8', 'noir', 'cinzel'],
  ['Peach Minaret', P, 'nikah', 'Peach flowers and mosque', 'corners', 'mosque', 'peach', 'vibes'],
  ['Moonlit Nikah', P, 'nikah', 'Lantern under a starry sky', 'stars', 'lantern', 'night', 'marcellus'],
  ['Silver Crescent', P, 'nikah', 'Silver-blue light rays', 'rays', 'crescent', 'dusty', 'italiana'],
  ['Terracotta Mihrab', P, 'nikah', 'Earthy palace arch', 'mughal', 'star8', 'terra', 'cormorant'],

  ['Black Mihrab', L, 'nikah', 'Black palace arch, gold mosque', 'mughal', 'mosque', 'noir', 'cormorant', 'top'],
  ['Pearl Garden', L, 'nikah', 'Curtains open to an ivory wreath', 'wreath', 'crescent', 'ivory', 'vibes', 'curtain'],
  ['Royal Plum', L, 'nikah', 'Plum palace arch and lantern', 'mughal', 'lantern', 'plum', 'pinyon'],
  ['Blush Palace', L, 'nikah', 'Pink curtains, palace arch', 'mughal', 'crescent', 'blush', 'vibes', 'curtain'],
  ['Sultan Lattice', L, 'nikah', 'Gold lattice on navy', 'jali', 'star8', 'navy', 'cinzel'],
  ['Lavender Nikah', L, 'nikah', 'Lilac curtains and flowers', 'wreath', 'lantern', 'lilac', 'pinyon', 'curtain'],
  ['Burgundy Court', L, 'nikah', 'Maroon with gold lattice', 'jali', 'crescent', 'maroon', 'cormorant'],
  ['Mint Pavilion', L, 'nikah', 'Green curtains, mosque in flowers', 'corners', 'mosque', 'mint', 'parisienne', 'curtain'],
  ['Emerald Night', L, 'nikah', 'Gold stars on deep green', 'stars', 'crescent', 'emerald', 'italiana'],
  ['Peacock Mihrab', L, 'nikah', 'Peacock-blue palace arch', 'mughal', 'mosque', 'peacock', 'playfair'],

  // ---- Hindu
  ['Royal Mandapam', L, 'hindu', 'Temple pillars in maroon and gold', 'temple', 'kalash', 'maroon', 'cormorant', 'top'],
  ['Peacock Palace', P, 'hindu', 'Peacock feather and palace arch', 'mughal', 'peacock', 'peacock', 'playfair'],
  ['Marigold Toran', P, 'hindu', 'Marigold strings at the door', 'garland', 'diya', 'crimson', 'rozha'],
  ['Lotus Pond', S, 'hindu', 'Pink lotus in soft light', 'arch', 'lotus', 'blush', 'cormorant'],
  ['Saffron Mandala', S, 'hindu', 'Mandala in warm saffron', 'scallop', 'mandala', 'saffron', 'marcellus'],
  ['Plum Mandala', S, 'hindu', 'Evening plum and rose gold', 'band', 'mandala', 'plum', 'cinzel'],
  ['Simple Diya', B, 'hindu', 'A single lamp, clean lines', 'line', 'diya', 'crimson', 'cormorant'],
  ['Kasavu', B, 'hindu', 'Kerala cream with a gold border', 'band', 'lotus', 'ivory', 'marcellus'],
  ['Om Shubh', B, 'hindu', 'Golden Om on ivory', 'line', 'om', 'ivory', 'cormorant'],
  ['Little Elephant', B, 'hindu', 'Festive elephant in pink', 'scallop', 'elephant', 'candy', 'rozha'],
  ['Tulsi Leaf', B, 'hindu', 'Fresh green leaves and lamp', 'sprigs', 'diya', 'sage', 'marcellus'],
  ['Temple Bell', B, 'hindu', 'Temple bells on sandstone', 'arch', 'bells', 'sand', 'cinzel'],
  ['Turmeric Thread', B, 'hindu', 'Turmeric yellow and kalash', 'band', 'kalash', 'marigold', 'marcellus'],
  ['Peacock Note', B, 'hindu', 'A single peacock feather', 'line', 'peacock', 'peacock', 'italiana'],
  ['Maroon Simple', B, 'hindu', 'Gold Om on deep maroon', 'deco', 'om', 'maroon', 'cormorant'],
  ['Lotus Line', B, 'hindu', 'Lotus on clean white', 'line', 'lotus', 'mono', 'parisienne'],
  ['Saffron Steps', B, 'hindu', 'Temple tower in saffron', 'arch', 'gopuram', 'saffron', 'playfair'],
  ['Jasmine White', B, 'hindu', 'Soft flowers and two rings', 'corners', 'rings', 'ivory', 'vibes'],

  ['Gopuram Gold', S, 'hindu', 'Temple tower between pillars', 'temple', 'gopuram', 'ivory', 'cinzel'],
  ['Crimson Toran', S, 'hindu', 'Flower strings and Om', 'garland', 'om', 'crimson', 'marcellus'],
  ['Elephant Parade', S, 'hindu', 'Elephant under a teal arch', 'arch', 'elephant', 'teal', 'playfair'],
  ['Lilac Lotus', S, 'hindu', 'Lotus and lavender flowers', 'corners', 'lotus', 'lilac', 'vibes'],
  ['Banana Grove', S, 'hindu', 'South Indian green and gold', 'sprigs', 'kalash', 'jungle', 'cormorant'],
  ['Rose Mandala', S, 'hindu', 'Mandala in antique rose', 'scallop', 'mandala', 'rosewood', 'pinyon'],
  ['Deepam', S, 'hindu', 'Lamp with golden rays', 'rays', 'diya', 'marigold', 'rozha'],
  ['Navy Mandala', S, 'hindu', 'Gold mandala on navy', 'deco', 'mandala', 'navy', 'marcellus'],
  ['Terracotta Temple', S, 'hindu', 'Earthy pillars and lamp', 'temple', 'diya', 'terra', 'cormorant'],
  ['Feather Garden', S, 'hindu', 'Peacock feather in flowers', 'wreath', 'peacock', 'mint', 'parisienne'],

  ['Madurai Evening', P, 'hindu', 'Temple tower under stars', 'stars', 'gopuram', 'night', 'cinzel'],
  ['Rajwada Elephant', P, 'hindu', 'Royal elephant, palace arch', 'mughal', 'elephant', 'crimson', 'rozha'],
  ['Golden Kalash', P, 'hindu', 'Kalash in rays of light', 'rays', 'kalash', 'saffron', 'playfair'],
  ['Emerald Temple', P, 'hindu', 'Green and gold pillars', 'temple', 'lotus', 'emerald', 'cormorant'],
  ['Pink Haveli', P, 'hindu', 'Blush palace arch and lotus', 'mughal', 'lotus', 'blush', 'pinyon'],
  ['Marigold Mandap', P, 'hindu', 'Marigold strings and kalash', 'garland', 'kalash', 'marigold', 'rozha'],
  ['Om Lattice', P, 'hindu', 'Maroon lattice, gold Om', 'jali', 'om', 'maroon', 'marcellus'],
  ['Wine Wreath', P, 'hindu', 'Wine flowers round a lamp', 'wreath', 'diya', 'wine', 'parisienne'],
  ['Peacock Bloom', P, 'hindu', 'Teal flowers and feather', 'corners', 'peacock', 'teal', 'vibes'],
  ['Noir Mandala', P, 'hindu', 'Gold mandala on black', 'jali', 'mandala', 'noir', 'italiana'],

  ['Mysore Palace', L, 'hindu', 'Maroon palace, royal elephant', 'mughal', 'elephant', 'maroon', 'cormorant'],
  ['Lotus Curtain', L, 'hindu', 'Pink curtains open to a lotus', 'wreath', 'lotus', 'blush', 'vibes', 'curtain'],
  ['Tirupati Gold', L, 'hindu', 'Black and gold temple', 'temple', 'gopuram', 'noir', 'cinzel'],
  ['Peacock Curtain', L, 'hindu', 'Teal curtains, peacock feather', 'mughal', 'peacock', 'teal', 'playfair', 'curtain'],
  ['Sapphire Mandap', L, 'hindu', 'Navy pillars, gold kalash', 'temple', 'kalash', 'navy', 'cormorant'],
  ['Royal Toran', L, 'hindu', 'Plum with strings of flowers', 'garland', 'elephant', 'plum', 'rozha'],
  ['Saffron Curtain', L, 'hindu', 'Saffron curtains and golden Om', 'garland', 'om', 'saffron', 'marcellus', 'curtain'],
  ['Emerald Haveli', L, 'hindu', 'Dark green arch and lamp', 'mughal', 'diya', 'emerald', 'playfair'],
  ['Starlit Mandap', L, 'hindu', 'Mandala among gold stars', 'stars', 'mandala', 'plum', 'italiana'],
  ['Ivory Temple', L, 'hindu', 'Ivory curtains, temple pillars', 'temple', 'om', 'ivory', 'pinyon', 'curtain'],

  // ---- Christian
  ['Cathedral Light', L, 'christian', 'Stained glass window', 'gothic', 'cross', 'lilac', 'cormorant', 'top'],
  ['Chapel Garden', P, 'christian', 'White chapel and greenery', 'wreath', 'church', 'sage', 'pinyon'],
  ['Sacred Vows', S, 'christian', 'Cross framed with roses', 'corners', 'cross', 'dusty', 'vibes'],
  ['Wedding Bells', S, 'christian', 'Bells ringing in gold', 'deco', 'bells', 'ivory', 'playfair'],
  ['Simple Cross', B, 'christian', 'White, quiet and sacred', 'line', 'cross', 'mono', 'cormorant'],
  ['Olive Branch', B, 'christian', 'Peaceful olive leaves', 'sprigs', 'cross', 'olive', 'marcellus'],
  ['Candlelight', B, 'christian', 'Warm light on ivory', 'arch', 'candle', 'sand', 'parisienne'],
  ['White Dove', B, 'christian', 'A dove on clean white', 'line', 'dove', 'mono', 'parisienne'],
  ['Little Chapel', B, 'christian', 'Small chapel, blue arch', 'arch', 'church', 'dusty', 'cormorant'],
  ['Lily Note', B, 'christian', 'White lily and green leaves', 'sprigs', 'lily', 'sage', 'pinyon'],
  ['Holy Book', B, 'christian', 'Open Bible on warm paper', 'line', 'book', 'sand', 'marcellus'],
  ['Blue Bells', B, 'christian', 'Bells on powder blue', 'scallop', 'bells', 'dusty', 'vibes'],
  ['Navy Cross', B, 'christian', 'Gold cross on navy', 'line', 'cross', 'navy', 'cinzel'],
  ['Blush Dove', B, 'christian', 'Dove under a pink arch', 'arch', 'dove', 'blush', 'cormorant'],
  ['Golden Band', B, 'christian', 'Two rings, gold border', 'band', 'rings', 'ivory', 'italiana'],
  ['Peach Candle', B, 'christian', 'Soft peach and candlelight', 'scallop', 'candle', 'peach', 'playfair'],
  ['Lilac Cross', B, 'christian', 'Cross with lilac flowers', 'corners', 'cross', 'lilac', 'cormorant'],

  ['Garden Dove', S, 'christian', 'Dove in a garden wreath', 'wreath', 'dove', 'sage', 'vibes'],
  ['Ivory Chapel', S, 'christian', 'Chapel in an ivory window', 'gothic', 'church', 'ivory', 'cormorant'],
  ['Lily Garden', S, 'christian', 'Lilies and blush roses', 'corners', 'lily', 'blush', 'pinyon'],
  ['Morning Grace', S, 'christian', 'Golden rays over the cross', 'rays', 'cross', 'ivory', 'marcellus'],
  ['Wine Vows', S, 'christian', 'Wine roses and rings', 'corners', 'rings', 'wine', 'parisienne'],
  ['Olive Dove', S, 'christian', 'Dove and olive branches', 'sprigs', 'dove', 'olive', 'playfair'],
  ['Starlit Chapel', S, 'christian', 'Chapel under the stars', 'stars', 'church', 'night', 'italiana'],
  ['Lace Bells', S, 'christian', 'Bells framed in lace', 'scallop', 'bells', 'cocoa', 'vibes'],
  ['Teal Window', S, 'christian', 'Church window in teal', 'gothic', 'candle', 'teal', 'cinzel'],
  ['Scripture', S, 'christian', 'Open Bible, art deco lines', 'deco', 'book', 'dusty', 'cormorant'],

  ['Rose Window', P, 'christian', 'Rosewood church window', 'gothic', 'cross', 'rosewood', 'cormorant'],
  ['Dove in Flight', P, 'christian', 'Dove in silver-blue light', 'rays', 'dove', 'dusty', 'italiana'],
  ['Lily Wreath', P, 'christian', 'Lily in an ivory wreath', 'wreath', 'lily', 'ivory', 'pinyon'],
  ['Emerald Chapel', P, 'christian', 'Green and gold chapel', 'deco', 'church', 'emerald', 'cinzel'],
  ['Silent Night', P, 'christian', 'Gold cross, starry navy sky', 'stars', 'cross', 'navy', 'marcellus'],
  ['Peach Chapel', P, 'christian', 'Chapel in peach flowers', 'corners', 'church', 'peach', 'vibes'],
  ['Candle Window', P, 'christian', 'Candle in a plum window', 'gothic', 'candle', 'plum', 'playfair'],
  ['Blush Bells', P, 'christian', 'Bells in a pink wreath', 'wreath', 'bells', 'blush', 'parisienne'],
  ['Noir Cross', P, 'christian', 'Black and gold, very formal', 'deco', 'cross', 'noir', 'poiret'],
  ['Covenant', P, 'christian', 'Bible and olive leaves', 'sprigs', 'book', 'sage', 'cormorant'],

  ['Sapphire Cathedral', L, 'christian', 'Navy stained glass window', 'gothic', 'cross', 'navy', 'cinzel'],
  ['Dove Curtain', L, 'christian', 'Ivory curtains open to a dove', 'wreath', 'dove', 'ivory', 'vibes', 'curtain'],
  ['Burgundy Chapel', L, 'christian', 'Maroon window, gold chapel', 'gothic', 'church', 'maroon', 'cormorant'],
  ['Lily Curtain', L, 'christian', 'Green curtains and white lilies', 'corners', 'lily', 'mint', 'pinyon', 'curtain'],
  ['Emerald Cathedral', L, 'christian', 'Deep green church window', 'gothic', 'bells', 'emerald', 'playfair'],
  ['Powder Blue Vows', L, 'christian', 'Blue curtains and flowers', 'wreath', 'cross', 'dusty', 'parisienne', 'curtain'],
  ['Heavenly Stars', L, 'christian', 'Dove among gold stars', 'stars', 'dove', 'noir', 'italiana'],
  ['Rose Cathedral', L, 'christian', 'Pink curtains, church window', 'gothic', 'rings', 'blush', 'vibes', 'curtain'],
  ['Golden Altar', L, 'christian', 'Candlelight in golden rays', 'rays', 'candle', 'noir', 'cormorant'],
  ['Plum Chapel', L, 'christian', 'Plum and gold art deco', 'deco', 'church', 'plum', 'poiret'],

  // ---- Classic
  ['Gatsby Gold', L, 'classic', 'Black and gold art deco', 'deco', 'monogram', 'noir', 'poiret', 'top'],
  ['Ivory Monogram', L, 'classic', 'Your initials in a gold seal', 'wreath', 'monogram', 'ivory', 'cormorant', 'curtain'],
  ['Bordeaux Roses', L, 'classic', 'Wine roses on cream', 'corners', 'monogram', 'wine', 'pinyon'],
  ['English Garden', L, 'classic', 'Garden wreath in blush', 'wreath', 'rose', 'blush', 'vibes', 'curtain'],
  ['Sapphire Evening', L, 'classic', 'Navy, stars and gold', 'stars', 'rings', 'navy', 'italiana'],
  ['Emerald Estate', L, 'classic', 'Old-world green and gold', 'deco', 'sprig', 'emerald', 'cinzel'],
  ['Dusty Blue Letters', P, 'classic', 'Powder blue botanicals', 'sprigs', 'monogram', 'dusty', 'pinyon', 'top'],
  ['Terracotta Arch', P, 'classic', 'Warm boho arches', 'arch', 'sun', 'terra', 'italiana'],
  ['Rosewood Romance', P, 'classic', 'Antique rose florals', 'corners', 'rose', 'rosewood', 'parisienne'],
  ['Vintage Lace', P, 'classic', 'Scalloped lace on cream', 'scallop', 'monogram', 'cocoa', 'vibes'],
  ['Champagne Toast', P, 'classic', 'Golden rays and glasses', 'rays', 'glasses', 'sand', 'poiret'],
  ['Lilac Wreath', P, 'classic', 'Lavender flowers all round', 'wreath', 'none', 'lilac', 'vibes'],
  ['Editorial', S, 'classic', 'Magazine-style, bold type', 'editorial', 'none', 'mono', 'dm', 'top'],
  ['Olive Grove', S, 'classic', 'Olive sprigs on linen', 'sprigs', 'rings', 'olive', 'cormorant'],
  ['Wine Letterpress', S, 'classic', 'Pressed wine ink', 'deco', 'heart', 'wine', 'playfair'],
  ['Peach Blossom', S, 'classic', 'Fresh peach flowers', 'corners', 'none', 'peach', 'parisienne'],
  ['Fine Line', B, 'classic', 'One thin border, nothing more', 'line', 'monogram', 'mono', 'italiana'],
  ['Linen', B, 'classic', 'Warm paper and serif type', 'editorial', 'none', 'sand', 'cormorant'],
  ['Sage Note', B, 'classic', 'A sprig of sage', 'line', 'sprig', 'sage', 'marcellus'],
  ['Blush Arch', B, 'classic', 'Simple pink arch', 'arch', 'heart', 'blush', 'cormorant'],
  ['Blue Letter', B, 'classic', 'Handwritten on pale blue', 'scallop', 'none', 'dusty', 'pinyon'],

  // ---- Haldi
  ['Golden Haldi', L, 'haldi', 'Marigold strings and turmeric', 'garland', 'bowl', 'marigold', 'rozha', 'top'],
  ['Genda Phool', L, 'haldi', 'A full marigold wreath', 'wreath', 'sun', 'marigold', 'vibes', 'curtain'],
  ['Haldi Haveli', L, 'haldi', 'Courtyard arch in saffron', 'mughal', 'marigold', 'saffron', 'cormorant'],
  ['Sunshine Haldi', P, 'haldi', 'Bright rays of yellow', 'rays', 'sun', 'marigold', 'pacifico'],
  ['Mehendi & Haldi', P, 'haldi', 'Green leaves, golden flowers', 'corners', 'bowl', 'jungle', 'vibes'],
  ['Pink Pithi', P, 'haldi', 'Festive pink and gold', 'garland', 'marigold', 'candy', 'rozha'],
  ['Turmeric Mandala', S, 'haldi', 'Yellow mandala', 'scallop', 'mandala', 'marigold', 'marcellus'],
  ['Saffron Bells', S, 'haldi', 'Temple bells and flowers', 'garland', 'bells', 'saffron', 'playfair'],
  ['Banana Leaf', S, 'haldi', 'Green leaf, yellow bowl', 'sprigs', 'bowl', 'jungle', 'cormorant'],
  ['Little Marigold', B, 'haldi', 'One flower, warm paper', 'line', 'marigold', 'marigold', 'parisienne'],
  ['Simple Haldi', B, 'haldi', 'Plain and sunny', 'arch', 'bowl', 'marigold', 'marcellus'],
  ['Haldi Border', B, 'haldi', 'A neat saffron border', 'band', 'sun', 'saffron', 'cinzel'],

  // ---- Birthday
  ['Golden Birthday', L, 'birthday', 'Black, gold and a crown', 'deco', 'crown', 'noir', 'poiret', 'top'],
  ['Starry Night Party', L, 'birthday', 'Gold stars on midnight', 'stars', 'cake', 'night', 'fredoka'],
  ['Princess Garden', L, 'birthday', 'Pink flowers and a crown', 'wreath', 'crown', 'candy', 'vibes', 'curtain'],
  ['Balloon Party', P, 'birthday', 'Bright balloons everywhere', 'balloons', 'cake', 'party', 'fredoka', 'top'],
  ['Jungle Birthday', P, 'birthday', 'Leaves and a little bear', 'sprigs', 'teddy', 'jungle', 'fredoka'],
  ['Sweet Candy', P, 'birthday', 'Pink scallops and cake', 'scallop', 'cake', 'candy', 'pacifico'],
  ['Confetti Pop', S, 'birthday', 'Confetti and a gift', 'confetti', 'gift', 'party', 'fredoka'],
  ['Bunting Day', S, 'birthday', 'Party flags and balloons', 'bunting', 'balloon', 'sky', 'fredoka'],
  ['Milestone', S, 'birthday', 'Grown-up, gold and calm', 'rays', 'glasses', 'ivory', 'italiana'],
  ['Little Cake', B, 'birthday', 'A cake and a thin line', 'line', 'cake', 'candy', 'pacifico'],
  ['Blue Balloon', B, 'birthday', 'Balloons in a blue sky', 'clouds', 'balloon', 'sky', 'fredoka'],
  ['Picnic Party', B, 'birthday', 'Gingham and cake', 'gingham', 'cake', 'crimson', 'playfair'],

  // ---- Baby shower
  ['Dreamy Clouds', L, 'baby', 'Moon and soft clouds', 'clouds', 'moon', 'dusty', 'vibes', 'top'],
  ['Twinkle Little Star', L, 'baby', 'Stars over a sleepy moon', 'stars', 'moon', 'night', 'parisienne'],
  ['Blooming Baby', L, 'baby', 'Pram in a flower wreath', 'wreath', 'pram', 'peach', 'vibes', 'curtain'],
  ['Teddy Picnic', P, 'baby', 'Bear and warm gingham', 'gingham', 'teddy', 'cocoa', 'fredoka', 'top'],
  ['Over the Rainbow', P, 'baby', 'Boho rainbow', 'clouds', 'rainbow', 'peach', 'pacifico'],
  ['Little Safari', P, 'baby', 'Green leaves and teddy', 'sprigs', 'teddy', 'sage', 'fredoka'],
  ['Pink Pram', S, 'baby', 'Blush flowers and pram', 'corners', 'pram', 'blush', 'parisienne'],
  ['Blue Pram', S, 'baby', 'Bunting in baby blue', 'bunting', 'pram', 'sky', 'fredoka'],
  ['Lilac Lullaby', S, 'baby', 'Moon on soft lilac', 'scallop', 'moon', 'lilac', 'vibes'],
  ['Little Bottle', B, 'baby', 'Simple and sweet', 'line', 'bottle', 'dusty', 'fredoka'],
  ['Hello Baby', B, 'baby', 'Peach arch and a heart', 'arch', 'heart', 'peach', 'pacifico'],
  ['Baby Confetti', B, 'baby', 'Mint confetti', 'confetti', 'bottle', 'mint', 'fredoka'],

  // ---- Housewarming
  ['Griha Pravesh', L, 'home', 'Toran, kalash and blessings', 'garland', 'kalash', 'maroon', 'rozha', 'top'],
  ['Grand Doorway', L, 'home', 'Palace arch in emerald', 'mughal', 'door', 'emerald', 'cormorant'],
  ['Garden Villa', L, 'home', 'Home in a green wreath', 'wreath', 'house', 'sage', 'pinyon', 'curtain'],
  ['Sunrise Home', P, 'home', 'Morning rays over the roof', 'rays', 'house', 'marigold', 'marcellus'],
  ['New Keys', P, 'home', 'Gold key on navy', 'deco', 'key', 'navy', 'poiret', 'top'],
  ['Hillside Home', P, 'home', 'A house on the hills', 'hills', 'sun', 'sage', 'italiana'],
  ['Terracotta Home', S, 'home', 'Warm arch and doorway', 'arch', 'door', 'terra', 'marcellus'],
  ['Temple Lamp', S, 'home', 'A lamp for the new home', 'temple', 'diya', 'crimson', 'cormorant'],
  ['Our New Nest', S, 'home', 'Olive sprigs and a house', 'sprigs', 'house', 'olive', 'parisienne'],
  ['Simple Key', B, 'home', 'One key, one line', 'line', 'key', 'sand', 'cormorant'],
  ['Little House', B, 'home', 'Hills and blue sky', 'hills', 'none', 'sky', 'fredoka'],
  ['Open House', B, 'home', 'Bold type, warm paper', 'editorial', 'none', 'terra', 'dm'],
];

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
// Photo used only where a real picture is needed (curtain backdrop, small round thumbnail).
const STYLE_IMAGE: Record<DesignStyle, string> = {
  nikah: u('1519225421980-715cb0215aed'), hindu: u('1478146896981-b80fe463b330'), christian: u('1525258946800-98cfd641d0de'), classic: u('1469371670807-013ccf25f16a'),
  haldi: u('1457089328109-e5d9bd499191'), birthday: u('1530103862676-de8c9debad1d'), baby: u('1555252333-9f8e92e65df9'), home: u('1560448204-e02f11c3d0e2'),
};

export const ART_TEMPLATES: InviteTemplate[] = ROWS.map(([name, tier, style, tagline, frame, motif, palette, font, extra]) => {
  const c = PALETTES[palette];
  return {
    id: name.toLowerCase().replace(/[^a-z]+/g, '-'),
    name, tier, style, tagline,
    image: STYLE_IMAGE[style],
    accent: c.accent, accentDark: c.deep, accentSoft: c.soft,
    font: FONT[font],
    hero: 'art',
    art: { frame, motif, colors: c },
    ...(extra === 'curtain' ? { entrance: 'curtain' as const, scene: { from: c.bg, to: c.bg2, petal: c.b, rose: c.a } } : {}),
    ...(extra === 'top' ? { topPick: true } : {}),
  };
});
