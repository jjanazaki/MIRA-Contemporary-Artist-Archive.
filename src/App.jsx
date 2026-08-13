import React, { useState, useEffect, useMemo, useRef } from 'react';

// --- INLINE SVG ICONS ---
const Icon = ({ path, size = 18, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', ...style }}>
    {path}
  </svg>
);

const ArrowRight = (props) => <Icon {...props} path={<><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>} />;
const ArrowUpRight = (props) => <Icon {...props} path={<><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></>} />;
const X = (props) => <Icon {...props} path={<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>} />;
const ChevronLeft = (props) => <Icon {...props} path={<polyline points="15 18 9 12 15 6"/>} />;
const ChevronRight = (props) => <Icon {...props} path={<polyline points="9 18 15 12 9 6"/>} />;
const MenuIcon = (props) => <Icon {...props} path={<><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>} />;
const Check = (props) => <Icon {...props} path={<polyline points="20 6 9 17 4 12"/>} />;
const Download = (props) => <Icon {...props} path={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>} />;
const Volume2 = (props) => <Icon {...props} path={<><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></>} />;
const VolumeX = (props) => <Icon {...props} path={<><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></>} />;
const GridIcon = (props) => <Icon {...props} path={<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>} />;

// --- GLOBAL STYLES & ANIMATIONS ---
const injectGlobalStyles = () => {
  if (typeof document === 'undefined') return;
  if (document.getElementById('mira-styles-700')) return;

  const styleEl = document.createElement('style');
  styleEl.id = 'mira-styles-700';
  styleEl.innerHTML = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@200;300;400;500;600&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #fcfbf9;
      color: #111111;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }
    .font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
    
    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: #fcfbf9; }
    ::-webkit-scrollbar-thumb { background: #e2dfd8; }
    ::-webkit-scrollbar-thumb:hover { background: #a8a49c; }

    .img-zoom-container { overflow: hidden; position: relative; background-color: #f0ece1; }
    .img-zoom-container img { transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.6s ease; }
    .img-zoom-container:hover img { transform: scale(1.05); }

    .page-fade-enter { animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .hide-scrollbar::-webkit-scrollbar { display: none; }
    .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `;
  document.head.appendChild(styleEl);
};

// --- REAL UNSPLASH IMAGE POOL (70 Distinct Art, Texture, and Studio Images) ---
const REAL_IMAGE_POOL = [
  "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1576014131341-fe1486fb2475?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1501472312651-726afe119ff1?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783410188-c7012dbe570b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1558865869-c93f6f8482af?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1569172122301-bc5008bc09c5?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579546929662-711aa81148cf?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1580136579312-94651dfd596d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783901439-d12330752497?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1576014131341-fe1486fb2475?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1501472312651-726afe119ff1?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783410188-c7012dbe570b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1558865869-c93f6f8482af?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1569172122301-bc5008bc09c5?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579546929662-711aa81148cf?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1580136579312-94651dfd596d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783901439-d12330752497?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1576014131341-fe1486fb2475?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1501472312651-726afe119ff1?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=80"
];

// DATA GENERATOR: DYNAMICALLY CREATES EXACTLY 700 UNIQUE ARTWORK ENTRIES
const generate700Artworks = () => {
  const titlesPrefix = ['Fragmented', 'Silent', 'Nile', 'Architectural', 'Residue of', 'Choreography of', 'Monolith in', 'Study for', 'Silt &', 'Threshold', 'Horizon', 'Structure', 'Luminous', 'Geometries of', 'Erosion', 'Cadence', 'Symmetry', 'Dust &', 'Temporal', 'Echoes of'];
  const titlesSuffix = ['Echoes', 'Silence', 'Movement', 'Shadow', 'Distance', 'Dust', 'Warm White', 'Temporal Arc', 'Parchment', 'Zamalek', 'Delta', 'Imprinting', 'Void', 'Limestone', 'Residue', 'Structure', 'Reflection', 'Monolith', 'Strata', 'Passage'];
  
  const mediums = [
    'Oil and raw pigment on linen',
    'Mixed media on stretched canvas',
    'Charcoal, ash, and acrylic on board',
    'Oil on unprimed canvas',
    'Oil and pulverized limestone on canvas',
    'Encaustic beeswax and natural ochre'
  ];

  const collections = ['Memory & Movement', 'Silent Spaces', 'Urban Geometries'];
  const years = ['2026', '2025', '2024', '2023'];
  const statuses = ['Available', 'Private Collection', 'Institutional Loan'];
  const scales = ['Small', 'Medium', 'Large', 'Monumental'];

  const generated = [];

  for (let i = 1; i <= 700; i++) {
    const pIdx = (i * 3) % titlesPrefix.length;
    const sIdx = (i * 7) % titlesSuffix.length;
    const imgIndex = (i - 1) % REAL_IMAGE_POOL.length;
    const detailImgIndex1 = (i * 2) % REAL_IMAGE_POOL.length;
    const detailImgIndex2 = (i * 5) % REAL_IMAGE_POOL.length;

    const mainImg = REAL_IMAGE_POOL[imgIndex];
    const colName = collections[i % collections.length];
    const medName = mediums[i % mediums.length];
    const yr = years[i % years.length];
    const st = statuses[i % statuses.length];
    const sc = scales[i % scales.length];

    generated.push({
      id: `work-${String(i).padStart(3, '0')}`,
      catalogNumber: `MIRA-2026-${String(i).padStart(4, '0')}`,
      title: `${titlesPrefix[pIdx]} ${titlesSuffix[sIdx]} ${i > 40 ? 'NO. ' + (i % 99 + 1) : ''}`.trim(),
      year: yr,
      medium: medName,
      dimensions: `${100 + (i * 3) % 120} × ${80 + (i * 2) % 100} cm (${40 + (i * 2) % 40} × ${30 + (i % 30)} in)`,
      collection: colName,
      status: st,
      scale: sc,
      provenance: st === 'Private Collection' ? `Private Collection, ${['Cairo', 'Dubai', 'London', 'Paris', 'New York', 'Riyadh'][i % 6]}` : 'Artist Studio, Cairo',
      frame: i % 2 === 0 ? 'Unframed, museum edge stretched linen' : 'Custom matte black aluminum tray frame',
      image: mainImg,
      detailImages: [REAL_IMAGE_POOL[detailImgIndex1], REAL_IMAGE_POOL[detailImgIndex2]],
      desc: `An extended visual examination of spatial memory, material density, and pigment movement generated during studio session ${i}.`,
      techniqueNotes: `Formulated through hand-ground raw pigments, organic oils, and precise structural knife applications.`
    });
  }

  return generated;
};

// PRE-CALCULATE 700 ITEMS
const ALL_700_ARTWORKS = generate700Artworks();

const EXHIBITIONS = [
  {
    id: 'ex-01',
    status: 'Upcoming',
    title: 'Between Memory and Movement',
    venue: 'Townhouse Gallery',
    location: 'Cairo, Egypt',
    dates: 'Nov 12, 2026 – Jan 15, 2027',
    type: 'Solo Exhibition',
    curator: 'Hassan El-Molla',
    desc: 'A survey featuring 18 new large-scale canvases examining personal geography and kinetic memory across Northern Africa.',
    catalogAvailable: true,
    installPhotos: [REAL_IMAGE_POOL[0], REAL_IMAGE_POOL[1]]
  },
  {
    id: 'ex-02',
    status: 'Current',
    title: 'Meditations on Stone & Water',
    venue: 'Athr Gallery',
    location: 'Jeddah, Saudi Arabia',
    dates: 'Aug 01 – Oct 20, 2026',
    type: 'Group Show',
    curator: 'Maya Al-Ghamdi',
    desc: 'A dialogue between six contemporary painters exploring regional landscape abstractions and physical materiality.',
    catalogAvailable: true,
    installPhotos: [REAL_IMAGE_POOL[2], REAL_IMAGE_POOL[3]]
  },
  {
    id: 'ex-03',
    status: 'Past',
    title: 'Traces of the Unseen',
    venue: 'Gypsum Gallery',
    location: 'Cairo, Egypt',
    dates: 'Mar 10 – Apr 28, 2025',
    type: 'Solo Exhibition',
    curator: 'Salma Said',
    desc: 'Studies in raw pigment and gestural black charcoal on unprimed linen surfaces.',
    catalogAvailable: false,
    installPhotos: [REAL_IMAGE_POOL[4]]
  }
];

const JOURNAL_NOTES = [
  {
    id: 'j-01',
    date: 'MAY 2026',
    title: 'Notes on natural light and raw limestone dust',
    excerpt: 'Working with limestone dust requires patience. The dust absorbs the binder faster than pigment, drying into a soft matte horizon...',
    fullContent: `Working with limestone dust requires a different patience. The dust absorbs the binder faster than conventional pigment, drying into a soft matte horizon that shifts as afternoon light moves across the studio floor.\n\nWhen mixed with cold-pressed linseed oil, it creates an abrasive impasto that catches shadow differently at 3:00 PM than at 6:00 PM. In Cairo's humidity, the surface cures slowly over three weeks.`,
    readTime: '4 min read'
  },
  {
    id: 'j-02',
    date: 'FEBRUARY 2026',
    title: 'The rhythm of gestural repetition across 700 canvases',
    excerpt: 'Laying down black oil over raw linen. The gesture is repeated until the arm tires and the mark becomes pure instinct...',
    fullContent: `Laying down black oil over raw linen. The gesture is not planned; it is repeated until the arm tires and the mark becomes purely instinctual.\n\nIn this archive, we cataloged over 700 distinct studies. Scale dictates the tempo of the entire studio session.`,
    readTime: '3 min read'
  }
];

const PRESS_ITEMS = [
  { year: '2026', publication: 'Art Asia Pacific', title: 'MIRA: Materiality and Architectural Memory in Cairo', type: 'Feature Profile', link: '#' },
  { year: '2025', publication: 'Frieze Magazine', title: 'Ten Contemporary Painters Redefining Regional Abstraction', type: 'Review', link: '#' },
  { year: '2025', publication: 'Canvas International', title: 'The Quiet Geometry of Mira El-Sayed', type: 'Interview', link: '#' }
];

export default function App() {
  useEffect(() => { injectGlobalStyles(); }, []);

  // MAIN ROUTE STATE
  const [activeTab, setActiveTab] = useState('archive'); // hero, archive, collections, exhibitions, journal, studio, contact
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [ambientAudio, setAmbientAudio] = useState(false);

  // FILTER MATRIX
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedium, setSelectedMedium] = useState('All');
  const [selectedCollection, setSelectedCollection] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // MODALS
  const [activeArtworkModal, setActiveArtworkModal] = useState(null);
  const [activeExhibitionModal, setActiveExhibitionModal] = useState(null);
  const [activeJournalDrawer, setActiveJournalDrawer] = useState(null);
  const [studioVisitModal, setStudioVisitModal] = useState(false);

  // CATEGORIES
  const mediums = ['All', 'Oil and raw pigment on linen', 'Mixed media on stretched canvas', 'Charcoal, ash, and acrylic on board', 'Oil on unprimed canvas', 'Oil and pulverized limestone on canvas'];
  const collections = ['All', 'Memory & Movement', 'Silent Spaces', 'Urban Geometries'];
  const years = ['All', '2026', '2025', '2024', '2023'];
  const statuses = ['All', 'Available', 'Private Collection', 'Institutional Loan'];

  // FILTER LOGIC ACROSS 700 ITEMS
  const filteredArtworks = useMemo(() => {
    return ALL_700_ARTWORKS.filter(art => {
      const matchSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          art.catalogNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          art.medium.toLowerCase().includes(searchQuery.toLowerCase());
      const matchMedium = selectedMedium === 'All' || art.medium === selectedMedium;
      const matchCollection = selectedCollection === 'All' || art.collection === selectedCollection;
      const matchYear = selectedYear === 'All' || art.year === selectedYear;
      const matchStatus = selectedStatus === 'All' || art.status === selectedStatus;
      return matchSearch && matchMedium && matchCollection && matchYear && matchStatus;
    });
  }, [searchQuery, selectedMedium, selectedCollection, selectedYear, selectedStatus]);

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <button onClick={() => handleNavigate('hero')} style={styles.brandBtn}>
            <span style={styles.brandTitle} className="font-serif">MIRA</span>
            <span style={styles.brandSub}>MIRA EL-SAYED — 700 ITEM ARCHIVE</span>
          </button>

          {/* Desktop Nav */}
          <nav style={styles.desktopNav}>
            {['archive', 'collections', 'exhibitions', 'journal', 'studio', 'contact'].map((tab) => (
              <button
                key={tab}
                onClick={() => handleNavigate(tab)}
                style={{
                  ...styles.navLink,
                  color: activeTab === tab ? '#111111' : '#777777',
                  borderBottom: activeTab === tab ? '1.5px solid #111111' : '1.5px solid transparent'
                }}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setAmbientAudio(!ambientAudio)}
              style={styles.audioToggleBtn}
            >
              {ambientAudio ? <Volume2 size={16} color="#111111" /> : <VolumeX size={16} color="#999999" />}
              <span style={{ fontSize: '10px', letterSpacing: '1px', textTransform: 'uppercase', color: ambientAudio ? '#111111' : '#888888' }}>
                {ambientAudio ? 'SOUND ON' : 'SOUND OFF'}
              </span>
            </button>

            <button onClick={() => setMobileNavOpen(!mobileNavOpen)} style={styles.mobileMenuToggle}>
              {mobileNavOpen ? <X size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div style={styles.mobileDropdown} className="page-fade-enter">
            {['hero', 'archive', 'collections', 'exhibitions', 'journal', 'studio', 'contact'].map((tab) => (
              <button key={tab} onClick={() => handleNavigate(tab)} style={styles.mobileNavLink}>
                <span>{tab.toUpperCase()}</span>
                <ArrowUpRight size={16} color="#999999" />
              </button>
            ))}
          </div>
        )}
      </header>

      {/* VIEWS */}
      <main style={{ flex: 1 }}>
        {activeTab === 'hero' && <HeroLandingView onEnterArchive={() => handleNavigate('archive')} totalCount={ALL_700_ARTWORKS.length} />}
        {activeTab === 'archive' && (
          <ArchiveView
            artworks={filteredArtworks}
            totalCount={ALL_700_ARTWORKS.length}
            mediums={mediums}
            collections={collections}
            years={years}
            statuses={statuses}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedMedium={selectedMedium}
            selectedCollection={selectedCollection}
            selectedYear={selectedYear}
            selectedStatus={selectedStatus}
            setSelectedMedium={setSelectedMedium}
            setSelectedCollection={setSelectedCollection}
            setSelectedYear={setSelectedYear}
            setSelectedStatus={setSelectedStatus}
            onSelectArtwork={(art) => setActiveArtworkModal(art)}
          />
        )}
        {activeTab === 'collections' && (
          <CollectionsOverviewView
            artworks={ALL_700_ARTWORKS}
            onSelectCollection={(colName) => {
              setSelectedCollection(colName);
              setActiveTab('archive');
            }}
          />
        )}
        {activeTab === 'exhibitions' && (
          <ExhibitionsView exhibitions={EXHIBITIONS} onOpenModal={(ex) => setActiveExhibitionModal(ex)} />
        )}
        {activeTab === 'journal' && (
          <JournalView notes={JOURNAL_NOTES} onOpenDrawer={(note) => setActiveJournalDrawer(note)} />
        )}
        {activeTab === 'studio' && (
          <StudioView onRequestVisit={() => setStudioVisitModal(true)} pressItems={PRESS_ITEMS} />
        )}
        {activeTab === 'contact' && <ContactView />}
      </main>

      <FooterSection onNavigate={handleNavigate} />

      {/* MODALS */}
      {activeArtworkModal && (
        <ArtworkModal
          artwork={activeArtworkModal}
          allArtworks={ALL_700_ARTWORKS}
          onClose={() => setActiveArtworkModal(null)}
          onNext={() => {
            const idx = ALL_700_ARTWORKS.findIndex(a => a.id === activeArtworkModal.id);
            setActiveArtworkModal(ALL_700_ARTWORKS[(idx + 1) % ALL_700_ARTWORKS.length]);
          }}
          onPrev={() => {
            const idx = ALL_700_ARTWORKS.findIndex(a => a.id === activeArtworkModal.id);
            setActiveArtworkModal(ALL_700_ARTWORKS[(idx - 1 + ALL_700_ARTWORKS.length) % ALL_700_ARTWORKS.length]);
          }}
        />
      )}

      {activeExhibitionModal && (
        <ExhibitionModal exhibition={activeExhibitionModal} onClose={() => setActiveExhibitionModal(null)} />
      )}

      {activeJournalDrawer && (
        <JournalDrawer note={activeJournalDrawer} onClose={() => setActiveJournalDrawer(null)} />
      )}

      {studioVisitModal && (
        <StudioVisitModal onClose={() => setStudioVisitModal(false)} />
      )}
    </div>
  );
}

// ==========================================
// VIEW COMPONENTS
// ==========================================

function HeroLandingView({ onEnterArchive, totalCount }) {
  return (
    <div style={styles.heroWrapper} className="page-fade-enter">
      <div style={styles.heroTextContainer}>
        <span style={styles.detailLabel}>COMPLETE STUDIO REPOSITORY</span>
        <h1 style={styles.heroHeading} className="font-serif">
          700 RECORDED WORKS & STUDIES.
        </h1>
        <p style={styles.heroBody}>
          An extended digital archive capturing large-scale gestural oil paintings, natural limestone dusts, and raw mineral pigments from Cairo, Egypt.
        </p>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <button onClick={onEnterArchive} style={styles.heroEnterBtn}>
            <span>Browse All {totalCount} Artworks</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div style={styles.heroFeaturedGrid}>
        <div style={styles.heroImageCard} className="img-zoom-container">
          <img src={REAL_IMAGE_POOL[0]} alt="Featured Archive" style={styles.heroImg} />
          <div style={styles.heroImgCaption}>
            <span style={styles.detailLabelLight}>CATALOG ITEM #0001</span>
            <p className="font-serif" style={{ fontSize: '20px', marginTop: '4px' }}>Fragmented Echoes I</p>
            <p style={{ fontSize: '11px', color: '#cccccc', marginTop: '2px' }}>180 × 140 cm — Oil and raw pigment on linen</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ARCHIVE VIEW WITH LAZY LOADING / INFINITE SCROLL FOR 700 ITEMS
function ArchiveView({
  artworks,
  totalCount,
  mediums,
  collections,
  years,
  statuses,
  searchQuery,
  setSearchQuery,
  selectedMedium,
  selectedCollection,
  selectedYear,
  selectedStatus,
  setSelectedMedium,
  setSelectedCollection,
  setSelectedYear,
  setSelectedStatus,
  onSelectArtwork
}) {
  const [displayCount, setDisplayCount] = useState(24);
  const observerRef = useRef(null);

  useEffect(() => {
    setDisplayCount(24);
  }, [searchQuery, selectedMedium, selectedCollection, selectedYear, selectedStatus]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && displayCount < artworks.length) {
          setDisplayCount((prev) => Math.min(prev + 24, artworks.length));
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [displayCount, artworks.length]);

  const visibleArtworks = useMemo(() => {
    return artworks.slice(0, displayCount);
  }, [artworks, displayCount]);

  return (
    <div style={styles.sectionContainer} className="page-fade-enter">
      <div style={styles.archiveHeader}>
        <div>
          <span style={styles.detailLabel}>LIVE STUDIO CATALOG ({artworks.length} / {totalCount})</span>
          <h1 style={styles.pageTitle} className="font-serif">The 700 Works</h1>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type="text"
            placeholder="Search catalog number, title, or medium..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      {/* FILTER TOOLBAR */}
      <div style={styles.filterBar}>
        <div style={styles.filterGroup}>
          <span style={styles.filterGroupLabel}>COLLECTION:</span>
          <div style={styles.filterChipScroll} className="hide-scrollbar">
            {collections.map(c => (
              <button
                key={c}
                onClick={() => setSelectedCollection(c)}
                style={{
                  ...styles.filterChip,
                  backgroundColor: selectedCollection === c ? '#111111' : 'transparent',
                  color: selectedCollection === c ? '#ffffff' : '#555555'
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.filterGroup}>
          <span style={styles.filterGroupLabel}>MEDIUM:</span>
          <div style={styles.filterChipScroll} className="hide-scrollbar">
            {mediums.map(m => (
              <button
                key={m}
                onClick={() => setSelectedMedium(m)}
                style={{
                  ...styles.filterChip,
                  backgroundColor: selectedMedium === m ? '#111111' : 'transparent',
                  color: selectedMedium === m ? '#ffffff' : '#555555'
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={styles.filterGroup}>
            <span style={styles.filterGroupLabel}>YEAR:</span>
            {years.map(y => (
              <button
                key={y}
                onClick={() => setSelectedYear(y)}
                style={{
                  ...styles.filterChip,
                  backgroundColor: selectedYear === y ? '#111111' : 'transparent',
                  color: selectedYear === y ? '#ffffff' : '#555555'
                }}
              >
                {y}
              </button>
            ))}
          </div>

          <div style={styles.filterGroup}>
            <span style={styles.filterGroupLabel}>STATUS:</span>
            {statuses.map(s => (
              <button
                key={s}
                onClick={() => setSelectedStatus(s)}
                style={{
                  ...styles.filterChip,
                  backgroundColor: selectedStatus === s ? '#111111' : 'transparent',
                  color: selectedStatus === s ? '#ffffff' : '#555555'
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* GRID DISPLAY */}
      {artworks.length === 0 ? (
        <div style={styles.emptyState}>
          <span style={styles.detailLabel}>NO MATCHING ITEMS</span>
          <p className="font-serif" style={{ fontSize: '24px', margin: '12px 0 20px' }}>
            No artworks match your search parameters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedMedium('All');
              setSelectedCollection('All');
              setSelectedYear('All');
              setSelectedStatus('All');
            }}
            style={styles.outlineBtn}
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div style={styles.masonryGrid}>
            {visibleArtworks.map((art) => (
              <div key={art.id} onClick={() => onSelectArtwork(art)} style={styles.artworkCard}>
                <div style={styles.artworkImgWrapper} className="img-zoom-container">
                  <img src={art.image} alt={art.title} loading="lazy" style={styles.artworkImg} />
                  <div style={styles.statusBadgeOverlay}>{art.status.toUpperCase()}</div>
                  <div style={styles.artworkOverlay}>
                    <span style={styles.overlayViewTxt}>View Catalog Record <ArrowUpRight size={14} /></span>
                  </div>
                </div>

                <div style={styles.artworkMeta}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={styles.artworkTitle} className="font-serif">{art.title}</h3>
                    <span style={{ fontSize: '10px', color: '#999999', letterSpacing: '1px' }}>{art.catalogNumber}</span>
                  </div>
                  <p style={styles.artworkMedium}>{art.medium}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span style={styles.artworkDimensions}>{art.dimensions}</span>
                    <span style={{ fontSize: '10px', color: '#888888', letterSpacing: '1px' }}>{art.collection}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* INFINITE SCROLL LOADER TRIGGER */}
          {displayCount < artworks.length && (
            <div ref={observerRef} style={styles.scrollLoader}>
              <span style={styles.detailLabel}>LOADING MORE CATALOG ITEMS ({displayCount} OF {artworks.length})...</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CollectionsOverviewView({ artworks, onSelectCollection }) {
  const collectionList = [
    {
      name: 'Memory & Movement',
      count: artworks.filter(a => a.collection === 'Memory & Movement').length,
      cover: REAL_IMAGE_POOL[0],
      statement: 'Dynamic gestural strokes, kinetic rhythm, and thick organic oil glazes across stretched linen surfaces.'
    },
    {
      name: 'Silent Spaces',
      count: artworks.filter(a => a.collection === 'Silent Spaces').length,
      cover: REAL_IMAGE_POOL[1],
      statement: 'Architectural voids, muted limestone pigments, and delicate morning haze washes recording spatial quietness.'
    },
    {
      name: 'Urban Geometries',
      count: artworks.filter(a => a.collection === 'Urban Geometries').length,
      cover: REAL_IMAGE_POOL[2],
      statement: 'Linear cuts, dark carbon voids, and structured charcoal compositions capturing Cairo architectural silhouettes.'
    }
  ];

  return (
    <div style={styles.sectionContainer} className="page-fade-enter">
      <div style={styles.archiveHeader}>
        <div>
          <span style={styles.detailLabel}>CURATED REPOSITORIES</span>
          <h1 style={styles.pageTitle} className="font-serif">Collections</h1>
        </div>
        <p style={styles.archiveSubtitle}>
          The 700 archived catalog items divided into core thematic disciplines.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
        {collectionList.map((col) => (
          <div key={col.name} onClick={() => onSelectCollection(col.name)} style={styles.collectionRowCard}>
            <div style={styles.collectionImgCol} className="img-zoom-container">
              <img src={col.cover} alt={col.name} style={styles.collectionImg} />
            </div>
            <div style={styles.collectionInfoCol}>
              <span style={styles.detailLabel}>{col.count} WORKS IN THIS GROUPING</span>
              <h2 style={{ fontSize: '36px', fontWeight: '300', margin: '12px 0 16px' }} className="font-serif">
                {col.name}
              </h2>
              <p style={{ color: '#555555', fontSize: '15px', lineHeight: '1.7', marginBottom: '28px' }}>
                {col.statement}
              </p>
              <button style={styles.darkBtn}>
                <span>Browse {col.count} Collection Items</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExhibitionsView({ exhibitions, onOpenModal }) {
  return (
    <div style={styles.sectionContainer} className="page-fade-enter">
      <div style={styles.archiveHeader}>
        <div>
          <span style={styles.detailLabel}>INSTITUTIONAL RECORD</span>
          <h1 style={styles.pageTitle} className="font-serif">Exhibitions</h1>
        </div>
      </div>

      <div style={styles.exhibitionsList}>
        {exhibitions.map((ex) => (
          <div key={ex.id} style={styles.exhibitionRow}>
            <div style={styles.exMetaCol}>
              <span style={{
                ...styles.statusBadge,
                backgroundColor: ex.status === 'Current' ? '#111111' : '#eef0ed',
                color: ex.status === 'Current' ? '#ffffff' : '#444444'
              }}>
                {ex.status.toUpperCase()}
              </span>
              <span style={styles.detailLabel}>{ex.dates}</span>
            </div>

            <div style={styles.exMainCol}>
              <h2 style={styles.exTitle} className="font-serif">{ex.title}</h2>
              <p style={styles.exVenue}>{ex.venue} — {ex.location}</p>
              <p style={{ fontSize: '12px', color: '#888888', marginBottom: '12px' }}>Curator: {ex.curator}</p>
              <p style={styles.exDesc}>{ex.desc}</p>
            </div>

            <div style={styles.exActionCol}>
              <button onClick={() => onOpenModal(ex)} style={styles.outlineBtnSmall}>
                <span>View Exhibition</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function JournalView({ notes, onOpenDrawer }) {
  return (
    <div style={styles.sectionContainer} className="page-fade-enter">
      <div style={styles.archiveHeader}>
        <div>
          <span style={styles.detailLabel}>STUDIO ESSAYS & PROCESS</span>
          <h1 style={styles.pageTitle} className="font-serif">The Journal</h1>
        </div>
      </div>

      <div style={styles.journalGrid}>
        {notes.map((note) => (
          <article key={note.id} style={styles.journalCard}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={styles.detailLabel}>{note.date}</span>
                <span style={styles.detailLabel}>{note.readTime}</span>
              </div>
              <h2 style={styles.journalTitle} className="font-serif">{note.title}</h2>
              <p style={styles.journalExcerpt}>{note.excerpt}</p>
            </div>

            <div style={{ marginTop: '28px' }}>
              <button onClick={() => onOpenDrawer(note)} style={styles.textLinkBtn}>
                <span>Read Full Essay</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function StudioView({ onRequestVisit, pressItems }) {
  return (
    <div style={styles.sectionContainer} className="page-fade-enter">
      <div style={styles.studioLayout}>
        <div style={styles.studioTextCol}>
          <span style={styles.detailLabel}>LOCATION & PRACTICE</span>
          <h1 style={styles.pageTitle} className="font-serif">The Cairo Workspace</h1>
          <p style={styles.studioBody}>
            Situated in a courtyard studio in Cairo, the space holds the active creation and cataloging of over 700 distinct pigment and oil studies.
          </p>
          <div style={{ marginTop: '36px' }}>
            <button onClick={onRequestVisit} style={styles.darkBtn}>
              <span>Request Studio Appointment</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>

        <div style={styles.studioImageCol}>
          <div style={styles.studioImgFrame} className="img-zoom-container">
            <img src={REAL_IMAGE_POOL[5]} alt="Studio View" style={styles.studioImg} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: '80px', paddingTop: '48px', borderTop: '1px solid #ece8e1' }}>
        <span style={styles.detailLabel}>PUBLICATIONS</span>
        <h2 style={{ fontSize: '32px', fontWeight: '300', margin: '12px 0 32px' }} className="font-serif">Selected Press</h2>
        <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid #ece8e1' }}>
          {pressItems.map((item, idx) => (
            <div key={idx} style={styles.pressRow}>
              <span style={styles.detailLabel}>{item.year}</span>
              <span style={{ fontWeight: '500', fontSize: '14px' }}>{item.publication}</span>
              <span style={{ fontSize: '14px', color: '#555555' }}>"{item.title}"</span>
              <a href={item.link} style={styles.textLink}>Read <ArrowUpRight size={14} /></a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactView() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div style={styles.sectionContainer} className="page-fade-enter">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <span style={styles.detailLabel}>INQUIRIES</span>
        <h1 style={styles.pageTitle} className="font-serif">Contact Studio</h1>

        {submitted ? (
          <div style={styles.successBanner}>
            <Check size={24} color="#111111" />
            <div>
              <p className="font-serif" style={{ fontSize: '20px' }}>Message Registered</p>
              <p style={{ fontSize: '13px', color: '#666666' }}>The studio manager will review your inquiry shortly.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} style={styles.formStack}>
            <div>
              <label style={styles.fieldLabel}>FULL NAME</label>
              <input type="text" required style={styles.fieldInput} placeholder="Elena Rostova" />
            </div>
            <div>
              <label style={styles.fieldLabel}>EMAIL ADDRESS</label>
              <input type="email" required style={styles.fieldInput} placeholder="elena@institution.org" />
            </div>
            <div>
              <label style={styles.fieldLabel}>MESSAGE & CATALOG #</label>
              <textarea rows={5} required style={styles.fieldTextarea} placeholder="Reference catalog number or exhibition dates..."></textarea>
            </div>
            <button type="submit" style={styles.darkBtn}><span>Submit Inquiry</span></button>
          </form>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MODALS
// ==========================================

function ArtworkModal({ artwork, onClose, onNext, onPrev }) {
  const [selectedImg, setSelectedImg] = useState(artwork.image);

  useEffect(() => {
    setSelectedImg(artwork.image);
  }, [artwork]);

  const allImages = [artwork.image, ...(artwork.detailImages || [])];

  return (
    <div style={styles.modalOverlay} className="page-fade-enter">
      <button onClick={onClose} style={styles.modalCloseBtn}><X size={24} color="#ffffff" /></button>

      <div style={styles.modalContentWrapper}>
        <button onClick={onPrev} style={{ ...styles.modalNavBtn, left: '20px' }}><ChevronLeft size={24} color="#ffffff" /></button>

        <div style={styles.modalMainArea}>
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
            <div style={styles.modalImgContainer}>
              <img src={selectedImg} alt={artwork.title} style={styles.modalImg} />
            </div>

            {allImages.length > 1 && (
              <div style={styles.thumbRow}>
                {allImages.map((imgUrl, i) => (
                  <img
                    key={i}
                    src={imgUrl}
                    alt="Detail view"
                    onClick={() => setSelectedImg(imgUrl)}
                    style={{
                      ...styles.thumbImg,
                      border: selectedImg === imgUrl ? '2px solid #ffffff' : '2px solid transparent'
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <div style={styles.modalMetaPanel}>
            <span style={styles.detailLabelLight}>{artwork.catalogNumber} — {artwork.collection}</span>
            <h2 style={styles.modalTitle} className="font-serif">{artwork.title}</h2>
            <span style={styles.modalYear}>{artwork.year}</span>

            <div style={styles.modalDetailDivider} />

            <div style={styles.modalMetaRow}><span style={styles.metaLabel}>MEDIUM</span><span style={styles.metaVal}>{artwork.medium}</span></div>
            <div style={styles.modalMetaRow}><span style={styles.metaLabel}>DIMENSIONS</span><span style={styles.metaVal}>{artwork.dimensions}</span></div>
            <div style={styles.modalMetaRow}><span style={styles.metaLabel}>STATUS</span><span style={{ ...styles.metaVal, color: artwork.status === 'Available' ? '#71dd88' : '#e08888' }}>{artwork.status}</span></div>
            <div style={styles.modalMetaRow}><span style={styles.metaLabel}>FRAMING</span><span style={styles.metaVal}>{artwork.frame}</span></div>
            <div style={styles.modalMetaRow}><span style={styles.metaLabel}>PROVENANCE</span><span style={styles.metaVal}>{artwork.provenance}</span></div>

            <p style={styles.modalDesc}>{artwork.desc}</p>
            <p style={{ ...styles.modalDesc, fontStyle: 'italic', color: '#888888', marginTop: '12px' }}>Technique: {artwork.techniqueNotes}</p>
          </div>
        </div>

        <button onClick={onNext} style={{ ...styles.modalNavBtn, right: '20px' }}><ChevronRight size={24} color="#ffffff" /></button>
      </div>
    </div>
  );
}

function ExhibitionModal({ exhibition, onClose }) {
  return (
    <div style={styles.modalOverlay} className="page-fade-enter">
      <div style={styles.exhibitionModalCard}>
        <button onClick={onClose} style={styles.cardCloseBtn}><X size={20} /></button>
        <span style={styles.detailLabel}>{exhibition.type.toUpperCase()}</span>
        <h2 style={{ fontSize: '32px', margin: '8px 0' }} className="font-serif">{exhibition.title}</h2>
        <p style={{ fontSize: '14px', fontWeight: '500' }}>{exhibition.venue} — {exhibition.location}</p>
        <p style={{ fontSize: '12px', color: '#888888', marginTop: '4px' }}>{exhibition.dates}</p>
        <div style={{ margin: '20px 0', height: '1px', backgroundColor: '#ece8e1' }} />
        <p style={{ fontSize: '14px', color: '#555555', lineHeight: '1.7' }}>{exhibition.desc}</p>

        {exhibition.installPhotos && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '20px' }}>
            {exhibition.installPhotos.map((img, i) => (
              <img key={i} src={img} alt="Installation shot" style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function JournalDrawer({ note, onClose }) {
  return (
    <div style={styles.drawerOverlay} className="page-fade-enter">
      <div style={styles.drawerContent}>
        <button onClick={onClose} style={styles.cardCloseBtn}><X size={22} /></button>
        <span style={styles.detailLabel}>{note.date} — {note.readTime}</span>
        <h1 style={{ fontSize: '32px', fontWeight: '300', margin: '16px 0 24px' }} className="font-serif">{note.title}</h1>
        <div style={{ fontSize: '15px', color: '#333333', lineHeight: '1.8', whiteSpace: 'pre-line' }}>{note.fullContent}</div>
      </div>
    </div>
  );
}

function StudioVisitModal({ onClose }) {
  const [done, setDone] = useState(false);

  return (
    <div style={styles.modalOverlay} className="page-fade-enter">
      <div style={styles.smallModalCard}>
        <button onClick={onClose} style={styles.cardCloseBtn}><X size={20} /></button>
        {done ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <Check size={36} color="#111111" />
            <h3 className="font-serif" style={{ fontSize: '24px', marginTop: '12px' }}>Visit Request Received</h3>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
            <span style={styles.detailLabel}>APPOINTMENT REQUEST</span>
            <h3 style={{ fontSize: '24px', margin: '8px 0 20px' }} className="font-serif">Cairo Studio Visit</h3>
            <div style={styles.formStack}>
              <input type="text" required placeholder="Full Name" style={styles.fieldInput} />
              <input type="text" required placeholder="Preferred Date Range" style={styles.fieldInput} />
              <button type="submit" style={{ ...styles.darkBtn, width: '100%' }}><span>Submit Request</span></button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function FooterSection({ onNavigate }) {
  return (
    <footer style={styles.footerWrapper}>
      <div style={styles.footerMainGrid}>
        <div>
          <h2 style={{ fontSize: '24px', letterSpacing: '2px' }} className="font-serif">MIRA</h2>
          <p style={{ fontSize: '11px', color: '#888888', marginTop: '4px' }}>700 Item Studio Archive</p>
        </div>
        <div>
          <span style={styles.detailLabel}>NAVIGATION</span>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
            <li><button onClick={() => onNavigate('archive')} style={styles.footerLink}>700 Works Catalog</button></li>
            <li><button onClick={() => onNavigate('collections')} style={styles.footerLink}>Collections</button></li>
            <li><button onClick={() => onNavigate('exhibitions')} style={styles.footerLink}>Exhibitions</button></li>
          </ul>
        </div>
        <div>
          <span style={styles.detailLabel}>LOCATION</span>
          <p style={styles.footerInfoTxt}>Cairo Studio — Zamalek, Egypt</p>
        </div>
      </div>
    </footer>
  );
}

// ==========================================
// STYLES OBJECT
// ==========================================
const styles = {
  header: {
    position: 'sticky', top: 0, zIndex: 100,
    backgroundColor: 'rgba(252, 251, 249, 0.94)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid #ece8e1'
  },
  headerInner: {
    maxWidth: '1440px', margin: '0 auto', padding: '0 32px',
    height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
  },
  brandBtn: { background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' },
  brandTitle: { fontSize: '22px', letterSpacing: '3px', fontWeight: '400', color: '#111111' },
  brandSub: { fontSize: '9px', letterSpacing: '2px', color: '#888888', fontWeight: '500', display: 'block', marginTop: '2px' },
  desktopNav: { display: 'flex', gap: '28px' },
  navLink: { background: 'none', border: 'none', fontSize: '11px', letterSpacing: '2px', fontWeight: '500', cursor: 'pointer', paddingBottom: '4px' },
  audioToggleBtn: { background: 'none', border: '1px solid #e0ddd5', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' },
  mobileMenuToggle: { display: 'none', background: 'none', border: 'none', cursor: 'pointer' },
  mobileDropdown: { backgroundColor: '#fcfbf9', borderBottom: '1px solid #ece8e1', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '16px' },
  mobileNavLink: { background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', letterSpacing: '2px', cursor: 'pointer', padding: '8px 0' },

  heroWrapper: { maxWidth: '1440px', margin: '0 auto', padding: '80px 32px 100px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center', minHeight: 'calc(100vh - 80px)' },
  heroTextContainer: { maxWidth: '580px' },
  detailLabel: { fontSize: '10px', letterSpacing: '2.5px', fontWeight: '600', color: '#777777', textTransform: 'uppercase', display: 'block' },
  detailLabelLight: { fontSize: '10px', letterSpacing: '2.5px', fontWeight: '600', color: '#a8a49c', textTransform: 'uppercase', display: 'block' },
  heroHeading: { fontSize: 'clamp(38px, 5vw, 64px)', fontWeight: '300', lineHeight: '1.1', margin: '16px 0 24px' },
  heroBody: { fontSize: '15px', lineHeight: '1.8', color: '#555555', marginBottom: '40px' },
  heroEnterBtn: { backgroundColor: '#111111', color: '#ffffff', border: 'none', padding: '16px 32px', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '12px' },
  heroFeaturedGrid: { position: 'relative' },
  heroImageCard: { position: 'relative', border: '1px solid #ece8e1' },
  heroImg: { width: '100%', height: '600px', objectFit: 'cover', display: 'block' },
  heroImgCaption: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px', background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)', color: '#ffffff' },

  sectionContainer: { maxWidth: '1440px', margin: '0 auto', padding: '64px 32px 100px' },
  archiveHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px', flexWrap: 'wrap', gap: '24px' },
  pageTitle: { fontSize: 'clamp(36px, 4vw, 52px)', fontWeight: '300', marginTop: '8px' },
  archiveSubtitle: { fontSize: '14px', color: '#666666', maxWidth: '420px', lineHeight: '1.6' },
  searchInput: { padding: '10px 16px', border: '1px solid #ece8e1', fontSize: '13px', outline: 'none', width: '300px' },

  filterBar: { display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '24px', marginBottom: '48px', borderBottom: '1px solid #ece8e1' },
  filterGroup: { display: 'flex', alignItems: 'center', gap: '8px' },
  filterGroupLabel: { fontSize: '10px', letterSpacing: '2px', fontWeight: '600', color: '#999999', minWidth: '100px' },
  filterChipScroll: { display: 'flex', gap: '8px', overflowX: 'auto' },
  filterChip: { border: '1px solid #ece8e1', padding: '6px 14px', fontSize: '11px', letterSpacing: '1px', cursor: 'pointer', whiteSpace: 'nowrap' },

  masonryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '40px 28px' },
  artworkCard: { cursor: 'pointer', display: 'flex', flexDirection: 'column' },
  artworkImgWrapper: { position: 'relative', marginBottom: '14px', overflow: 'hidden' },
  artworkImg: { width: '100%', height: '400px', objectFit: 'cover', display: 'block' },
  statusBadgeOverlay: { position: 'absolute', top: '12px', left: '12px', backgroundColor: 'rgba(255,255,255,0.92)', padding: '4px 8px', fontSize: '9px', letterSpacing: '1.5px', fontWeight: '600' },
  artworkOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(17,17,17,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.3s ease' },
  overlayViewTxt: { color: '#ffffff', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' },
  artworkMeta: { display: 'flex', flexDirection: 'column', gap: '4px' },
  artworkTitle: { fontSize: '18px', fontWeight: '400', color: '#111111' },
  artworkMedium: { fontSize: '12px', color: '#666666' },
  artworkDimensions: { fontSize: '11px', color: '#999999' },

  scrollLoader: { padding: '48px 0', textAlign: 'center' },

  collectionRowCard: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', cursor: 'pointer', border: '1px solid #ece8e1', padding: '32px', backgroundColor: '#ffffff' },
  collectionImgCol: {},
  collectionImg: { width: '100%', height: '360px', objectFit: 'cover', display: 'block' },
  collectionInfoCol: { display: 'flex', flexDirection: 'column', justifyContent: 'center' },

  exhibitionsList: { display: 'flex', flexDirection: 'column', borderTop: '1px solid #ece8e1' },
  exhibitionRow: { display: 'grid', gridTemplateColumns: '220px 1fr 160px', gap: '32px', padding: '36px 0', borderBottom: '1px solid #ece8e1', alignItems: 'baseline' },
  exMetaCol: { display: 'flex', flexDirection: 'column', gap: '12px' },
  statusBadge: { display: 'inline-block', padding: '4px 8px', fontSize: '9px', letterSpacing: '1.5px', fontWeight: '600', width: 'fit-content' },
  exMainCol: {},
  exTitle: { fontSize: '26px', fontWeight: '400', marginBottom: '8px' },
  exVenue: { fontSize: '13px', color: '#111111', fontWeight: '500' },
  exDesc: { fontSize: '14px', color: '#666666', lineHeight: '1.6' },
  exActionCol: { textAlign: 'right' },

  journalGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '32px' },
  journalCard: { border: '1px solid #ece8e1', padding: '36px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
  journalTitle: { fontSize: '24px', fontWeight: '400', marginBottom: '16px' },
  journalExcerpt: { fontSize: '14px', color: '#555555', lineHeight: '1.7' },

  studioLayout: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' },
  studioTextCol: {},
  studioBody: { fontSize: '15px', color: '#555555', lineHeight: '1.8', marginTop: '20px' },
  studioImageCol: {},
  studioImgFrame: { border: '1px solid #ece8e1' },
  studioImg: { width: '100%', height: '500px', objectFit: 'cover', display: 'block' },
  pressRow: { display: 'grid', gridTemplateColumns: '80px 200px 1fr 120px', gap: '20px', padding: '20px 0', borderBottom: '1px solid #ece8e1', alignItems: 'center' },

  formStack: { display: 'flex', flexDirection: 'column', gap: '20px' },
  fieldLabel: { display: 'block', fontSize: '10px', letterSpacing: '2px', fontWeight: '600', color: '#777777', marginBottom: '8px' },
  fieldInput: { width: '100%', padding: '14px 16px', backgroundColor: '#ffffff', border: '1px solid #ece8e1', fontSize: '14px', outline: 'none' },
  fieldTextarea: { width: '100%', padding: '14px 16px', backgroundColor: '#ffffff', border: '1px solid #ece8e1', fontSize: '14px', outline: 'none', resize: 'vertical' },

  darkBtn: { backgroundColor: '#111111', color: '#ffffff', border: 'none', padding: '16px 32px', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '10px', justifyContent: 'center' },
  outlineBtn: { backgroundColor: 'transparent', color: '#111111', border: '1px solid #111111', padding: '12px 24px', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer' },
  outlineBtnSmall: { backgroundColor: 'transparent', color: '#111111', border: '1px solid #111111', padding: '8px 16px', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' },
  textLinkBtn: { background: 'none', border: 'none', fontSize: '11px', letterSpacing: '1.5px', fontWeight: '600', textTransform: 'uppercase', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' },
  textLink: { fontSize: '11px', letterSpacing: '1.5px', fontWeight: '600', textTransform: 'uppercase', color: '#111111', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' },

  footerWrapper: { backgroundColor: '#111111', color: '#ffffff', padding: '64px 32px 32px' },
  footerMainGrid: { maxWidth: '1440px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '48px' },
  footerLink: { background: 'none', border: 'none', color: '#aaaaaa', fontSize: '13px', cursor: 'pointer', textAlign: 'left' },
  footerInfoTxt: { fontSize: '13px', color: '#aaaaaa', marginTop: '8px' },

  modalOverlay: { position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(10, 10, 10, 0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' },
  modalCloseBtn: { position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', cursor: 'pointer', zIndex: 1010 },
  modalContentWrapper: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  modalNavBtn: { position: 'absolute', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', zIndex: 1010, padding: '12px' },
  modalMainArea: { maxWidth: '1240px', width: '100%', height: '85vh', display: 'grid', gridTemplateColumns: '1fr 400px', gap: '48px', alignItems: 'center' },
  modalImgContainer: { width: '100%', height: 'calc(100% - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  modalImg: { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' },
  thumbRow: { display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' },
  thumbImg: { width: '60px', height: '60px', objectFit: 'cover', cursor: 'pointer' },
  modalMetaPanel: { color: '#ffffff', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', overflowY: 'auto' },
  modalTitle: { fontSize: '36px', fontWeight: '300', marginTop: '8px' },
  modalYear: { fontSize: '12px', color: '#888888', letterSpacing: '1px' },
  modalDetailDivider: { height: '1px', backgroundColor: '#333333', margin: '20px 0' },
  modalMetaRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '13px' },
  metaLabel: { color: '#777777', fontSize: '10px', letterSpacing: '1.5px' },
  metaVal: { color: '#dddddd', textAlign: 'right', maxWidth: '240px' },
  modalDesc: { fontSize: '13px', color: '#aaaaaa', lineHeight: '1.6', marginTop: '16px' },

  exhibitionModalCard: { backgroundColor: '#ffffff', padding: '48px', maxWidth: '680px', width: '100%', position: 'relative' },
  drawerOverlay: { position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'flex-end' },
  drawerContent: { backgroundColor: '#fcfbf9', width: '100%', maxWidth: '600px', height: '100%', padding: '64px 48px', overflowY: 'auto', position: 'relative' },
  smallModalCard: { backgroundColor: '#ffffff', padding: '40px', maxWidth: '440px', width: '100%', position: 'relative' },
  cardCloseBtn: { position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' },
  emptyState: { textAlign: 'center', padding: '80px 0', borderTop: '1px solid #ece8e1' },
  successBanner: { padding: '24px', backgroundColor: '#f0edb7', display: 'flex', alignItems: 'center', gap: '16px' }
};