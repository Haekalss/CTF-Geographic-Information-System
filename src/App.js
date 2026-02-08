import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icon in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom icons
const flagIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const solvedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Particles Component
const Particles = () => (
  <div className="particles">
    {[...Array(12)].map((_, i) => (
      <div key={i} className="particle" style={{ left: `${(i + 1) * 8}%`, animationDelay: `${i * 0.8}s` }} />
    ))}
  </div>
);

// Animated Background Component
const AnimatedBackground = () => (
  <>
    <div className="animated-bg" />
    <div className="grid-overlay" />
    <div className="hexagon-bg" />
  </>
);

// CTF Challenges Data
const challenges = [
  {
    id: 1,
    title: "🏛️ Monumen Nasional",
    category: "Koordinat",
    points: 100,
    difficulty: "Easy",
    description: "Monumen Nasional (Monas) adalah ikon Jakarta. Temukan koordinat latitude Monas dan jadikan sebagai flag!",
    hint: "Koordinat dalam format desimal, 6 digit setelah koma. Format: CTF{latitude}",
    flag: "CTF{-6.175110}",
    location: [-6.175110, 106.827153],
    solved: false
  },
  {
    id: 2,
    title: "🌋 Gunung Tertinggi",
    category: "Elevasi",
    points: 150,
    difficulty: "Easy",
    description: "Gunung Semeru adalah gunung tertinggi di Pulau Jawa. Berapa ketinggiannya dalam meter?",
    hint: "Format: CTF{ketinggian_dalam_meter}",
    flag: "CTF{3676}",
    location: [-8.1077, 112.9224],
    solved: false
  },
  {
    id: 3,
    title: "🏝️ Pulau Misterius",
    category: "Geocoding",
    points: 200,
    difficulty: "Medium",
    description: "Sebuah pulau terletak di koordinat 8.3405° S, 115.0920° E. Apa nama pulau tersebut?",
    hint: "Format: CTF{nama_pulau} (huruf kecil semua)",
    flag: "CTF{bali}",
    location: [-8.3405, 115.0920],
    solved: false
  },
  {
    id: 4,
    title: "📏 Jarak Udara",
    category: "Kalkulasi",
    points: 250,
    difficulty: "Medium",
    description: "Hitung jarak udara (dalam km) dari Jakarta (-6.2088, 106.8456) ke Surabaya (-7.2575, 112.7521). Bulatkan ke satuan terdekat!",
    hint: "Gunakan rumus Haversine. Format: CTF{jarak_km}",
    flag: "CTF{661}",
    location: [-6.2088, 106.8456],
    targetLocation: [-7.2575, 112.7521],
    solved: false
  },
  {
    id: 5,
    title: "🧭 Bearing Navigator",
    category: "Navigasi",
    points: 300,
    difficulty: "Hard",
    description: "Dari titik 0°N, 0°E, jika kamu bergerak dengan bearing 45° sejauh 100km, koordinat longitude akhirmu adalah? (2 desimal)",
    hint: "Format: CTF{longitude} contoh: CTF{0.64}",
    flag: "CTF{0.64}",
    location: [0, 0],
    solved: false
  },
  {
    id: 6,
    title: "🗺️ Proyeksi Mercator",
    category: "Kartografi",
    points: 300,
    difficulty: "Hard",
    description: "Dalam proyeksi Mercator, kode EPSG yang digunakan untuk sistem koordinat WGS 84 adalah?",
    hint: "Format: CTF{kode_epsg}",
    flag: "CTF{4326}",
    location: [0, 0],
    solved: false
  },
  {
    id: 7,
    title: "🔍 Hidden Treasure",
    category: "Steganografi GIS",
    points: 350,
    difficulty: "Hard",
    description: "Koordinat tersembunyi dalam pesan: 'Suhu hari ini MINUS ENAM derajat, dengan kelembaban SERATUS ENAM persen'. Apa koordinatnya?",
    hint: "Format: CTF{lat,long} contoh: CTF{-6,106}",
    flag: "CTF{-6,106}",
    location: [-6, 106],
    solved: false
  },
  {
    id: 8,
    title: "🌍 Buffer Zone",
    category: "Analisis Spasial",
    points: 400,
    difficulty: "Expert",
    description: "Sebuah titik berada di (0, 0). Jika dibuat buffer 111.32 km, berapa derajat radius buffer tersebut?",
    hint: "1 derajat ≈ 111.32 km di ekuator. Format: CTF{derajat}",
    flag: "CTF{1}",
    location: [0, 0],
    solved: false
  },
  {
    id: 9,
    title: "🛰️ Zona UTM Indonesia",
    category: "Sistem Koordinat",
    points: 400,
    difficulty: "Expert",
    description: "Jakarta berada di zona UTM berapa?",
    hint: "Zona UTM dihitung dari 180°W. Format: CTF{nomor_zona}",
    flag: "CTF{48}",
    location: [-6.2088, 106.8456],
    solved: false
  },
  {
    id: 10,
    title: "🎯 Final Challenge",
    category: "Master GIS",
    points: 500,
    difficulty: "Expert",
    description: "Decode: BASE64(Q1RGe21hc3Rlcl9naXNfMjAyNH0=). Apa isi flagnya?",
    hint: "Gunakan decoder Base64",
    flag: "CTF{master_gis_2024}",
    location: [-2.5489, 118.0149],
    solved: false
  }
];

// Map Component to handle view changes
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

function App() {
  const [challengeList, setChallengeList] = useState(challenges);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [flagInput, setFlagInput] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [score, setScore] = useState(0);
  const [mapCenter, setMapCenter] = useState([-2.5489, 118.0149]);
  const [mapZoom, setMapZoom] = useState(5);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [filter, setFilter] = useState('all');
  const [showHint, setShowHint] = useState(false);

  // Calculate statistics
  const totalPoints = challengeList.reduce((acc, c) => acc + c.points, 0);
  const solvedCount = challengeList.filter(c => c.solved).length;
  const progress = (solvedCount / challengeList.length) * 100;

  // Filter challenges
  const filteredChallenges = challengeList.filter(c => {
    if (filter === 'all') return true;
    if (filter === 'solved') return c.solved;
    if (filter === 'unsolved') return !c.solved;
    return c.category === filter;
  });

  const categories = [...new Set(challengeList.map(c => c.category))];

  const handleSubmitFlag = () => {
    if (!selectedChallenge || !flagInput.trim()) {
      setMessage({ text: '⚠️ Masukkan flag terlebih dahulu!', type: 'warning' });
      return;
    }

    if (flagInput.trim() === selectedChallenge.flag) {
      setChallengeList(prev =>
        prev.map(c =>
          c.id === selectedChallenge.id ? { ...c, solved: true } : c
        )
      );
      setScore(prev => prev + selectedChallenge.points);
      setMessage({ text: `🎉 Benar! +${selectedChallenge.points} poin`, type: 'success' });
      setSelectedChallenge({ ...selectedChallenge, solved: true });
    } else {
      setMessage({ text: '❌ Flag salah! Coba lagi...', type: 'error' });
    }
    setFlagInput('');
    setShowHint(false);
  };

  const selectChallenge = (challenge) => {
    setSelectedChallenge(challenge);
    setMapCenter(challenge.location);
    setMapZoom(challenge.location[0] === 0 && challenge.location[1] === 0 ? 3 : 10);
    setMessage({ text: '', type: '' });
    setShowHint(false);
    setFlagInput('');
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Easy': return 'badge-easy';
      case 'Medium': return 'badge-medium';
      case 'Hard': return 'badge-hard';
      case 'Expert': return 'badge-expert';
      default: return 'bg-gray-500';
    }
  };

  // Start Screen
  if (!gameStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative">
        <AnimatedBackground />
        <Particles />
        
        <div className="glass-card rounded-3xl p-10 max-w-xl w-full border border-ctf-highlight/30 shadow-2xl relative z-10 scanline">
          {/* Logo Section */}
          <div className="text-center mb-10">
            <div className="inline-block mb-6">
              <div className="text-8xl float-animation">🌍</div>
            </div>
            <h1 className="logo-text text-5xl font-bold text-white mb-3 glow-text tracking-wider">
              CTF <span className="text-ctf-highlight">GIS</span>
            </h1>
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-ctf-highlight to-transparent"></div>
              <span className="text-gray-400 text-sm uppercase tracking-widest">Capture The Flag</span>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-ctf-highlight to-transparent"></div>
            </div>
            <p className="text-gray-500 text-lg">Sistem Informasi Geografis</p>
          </div>
          
          <div className="space-y-8">
            {/* Name Input */}
            <div className="relative">
              <label className="text-gray-300 block mb-3 text-sm uppercase tracking-wider font-semibold">
                <span className="text-ctf-highlight">▶</span> Nama Agent
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Masukkan codename kamu..."
                className="w-full px-5 py-4 terminal-input rounded-xl text-white text-lg placeholder-gray-600 font-medium"
              />
            </div>

            {/* Rules Card */}
            <div className="glass-card-dark rounded-2xl p-5 border-l-4 border-ctf-highlight">
              <h3 className="text-ctf-highlight font-bold mb-4 flex items-center gap-2 text-lg">
                <span className="text-2xl">📋</span> Misi Briefing
              </h3>
              <ul className="text-gray-400 space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-ctf-success mt-1">◆</span>
                  <span>Selesaikan tantangan GIS untuk mendapat poin</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-ctf-gold mt-1">◆</span>
                  <span>Format flag: <code className="text-ctf-highlight bg-black/30 px-2 py-0.5 rounded">CTF&#123;jawaban&#125;</code></span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-yellow-400 mt-1">◆</span>
                  <span>Gunakan hint jika kesulitan</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">◆</span>
                  <span>Eksplorasi peta untuk menemukan lokasi</span>
                </li>
              </ul>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="glass-card-dark rounded-xl p-4 text-center border border-ctf-highlight/20 hover:border-ctf-highlight/50 transition-all">
                <div className="stat-value text-3xl font-bold">{challengeList.length}</div>
                <div className="text-gray-500 text-sm uppercase tracking-wider mt-1">Misi</div>
              </div>
              <div className="glass-card-dark rounded-xl p-4 text-center border border-ctf-gold/20 hover:border-ctf-gold/50 transition-all">
                <div className="stat-value text-3xl font-bold">{totalPoints}</div>
                <div className="text-gray-500 text-sm uppercase tracking-wider mt-1">Total Poin</div>
              </div>
              <div className="glass-card-dark rounded-xl p-4 text-center border border-ctf-success/20 hover:border-ctf-success/50 transition-all">
                <div className="text-3xl font-bold text-ctf-success">{categories.length}</div>
                <div className="text-gray-500 text-sm uppercase tracking-wider mt-1">Kategori</div>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={() => playerName.trim() && setGameStarted(true)}
              disabled={!playerName.trim()}
              className={`w-full py-5 rounded-xl font-bold text-xl transition-all duration-300 ${
                playerName.trim()
                  ? 'cyber-btn text-white pulse-glow cursor-pointer'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                <span className="text-2xl">🚀</span>
                MULAI MISI
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBackground />
      
      {/* Header */}
      <header className="header-gradient backdrop-blur-xl px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🌍</span>
              <h1 className="logo-text text-2xl font-bold text-white tracking-wider">
                CTF <span className="text-ctf-highlight glow-text">GIS</span>
              </h1>
            </div>
            <div className="hidden md:flex items-center gap-2 glass-card-dark px-4 py-2 rounded-full">
              <span className="text-ctf-success text-lg">●</span>
              <span className="text-gray-300 font-medium">{playerName}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            {/* Score */}
            <div className="text-center glass-card-dark px-5 py-2 rounded-xl border border-ctf-gold/30">
              <div className="text-xs text-gray-500 uppercase tracking-wider">Score</div>
              <div className="stat-value text-2xl font-bold">{score}</div>
            </div>
            
            {/* Progress */}
            <div className="hidden md:block">
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-wider">Progress</div>
                  <div className="text-xl font-bold text-ctf-success">{solvedCount}<span className="text-gray-500">/{challengeList.length}</span></div>
                </div>
                <div className="w-32 progress-bar-container rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-ctf-highlight via-ctf-gold to-ctf-success h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row relative z-10">
        {/* Sidebar - Challenge List */}
        <aside className="w-full lg:w-[420px] glass-card-dark border-r border-ctf-highlight/10 overflow-y-auto">
          <div className="p-5">
            {/* Filter Header */}
            <div className="mb-5">
              <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span className="text-ctf-highlight">⚡</span> Daftar Misi
              </h2>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-3 glass-card-dark border border-ctf-accent/50 rounded-xl text-white focus:outline-none focus:border-ctf-highlight transition-all cursor-pointer"
              >
                <option value="all">📋 Semua Tantangan</option>
                <option value="solved">✅ Sudah Solved</option>
                <option value="unsolved">❌ Belum Solved</option>
                <optgroup label="Kategori">
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Challenge Cards */}
            <div className="space-y-3">
              {filteredChallenges.map(challenge => (
                <div
                  key={challenge.id}
                  onClick={() => selectChallenge(challenge)}
                  className={`challenge-card p-5 rounded-xl cursor-pointer border-2 glass-card ${
                    selectedChallenge?.id === challenge.id
                      ? 'selected border-ctf-highlight'
                      : challenge.solved
                      ? 'solved border-green-500/30'
                      : 'border-transparent hover:border-ctf-highlight/30'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className={`font-bold text-lg ${challenge.solved ? 'text-ctf-success glow-text-green' : 'text-white'}`}>
                      {challenge.solved && <span className="mr-1">✅</span>}
                      {challenge.title}
                    </h3>
                    <div className="flex items-center gap-1 bg-ctf-gold/20 px-3 py-1 rounded-lg">
                      <span className="text-ctf-gold font-bold">{challenge.points}</span>
                      <span className="text-ctf-gold/70 text-xs">PT</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold text-white ${getDifficultyColor(challenge.difficulty)}`}>
                      {challenge.difficulty}
                    </span>
                    <span className="category-tag">{challenge.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Area - Map & Challenge Details */}
        <main className="flex-1 flex flex-col">
          {/* Map */}
          <div className="h-72 lg:h-[400px] relative p-4">
            <div className="map-container h-full w-full">
              <MapContainer
                center={mapCenter}
                zoom={mapZoom}
                className="h-full w-full rounded-xl"
                style={{ background: '#0a0a1a' }}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                />
                <MapController center={mapCenter} zoom={mapZoom} />
                
                {/* Challenge Markers */}
                {challengeList.map(challenge => (
                  <Marker
                    key={challenge.id}
                    position={challenge.location}
                    icon={challenge.solved ? solvedIcon : flagIcon}
                    eventHandlers={{
                      click: () => selectChallenge(challenge)
                    }}
                  >
                    <Popup>
                      <div className="text-center p-1">
                        <strong className="text-lg">{challenge.title}</strong>
                        <p className="text-sm opacity-80">{challenge.points} poin</p>
                        {challenge.solved && <p className="text-green-400 font-bold mt-1">✅ Solved!</p>}
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {/* Distance line for challenge 4 */}
                {selectedChallenge?.id === 4 && (
                  <>
                    <Polyline
                      positions={[selectedChallenge.location, selectedChallenge.targetLocation]}
                      color="#e94560"
                      dashArray="10, 10"
                      weight={3}
                    />
                    <Marker position={selectedChallenge.targetLocation} icon={flagIcon}>
                      <Popup>📍 Surabaya</Popup>
                    </Marker>
                  </>
                )}

                {/* Buffer circle for challenge 8 */}
                {selectedChallenge?.id === 8 && (
                  <Circle
                    center={[0, 0]}
                    radius={111320}
                    pathOptions={{ color: '#e94560', fillColor: '#e94560', fillOpacity: 0.15, weight: 2 }}
                  />
                )}
              </MapContainer>
            </div>

            {/* Map Legend */}
            <div className="absolute bottom-8 left-8 glass-card rounded-xl p-4 z-[1000] border border-ctf-highlight/30">
              <div className="flex items-center gap-6 text-sm text-white">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-red-400 to-red-600 rounded-full shadow-lg shadow-red-500/50"></div>
                  <span>Unsolved</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-green-400 to-green-600 rounded-full shadow-lg shadow-green-500/50"></div>
                  <span>Solved</span>
                </div>
              </div>
            </div>

            {/* Coordinates Display */}
            {selectedChallenge && (
              <div className="absolute top-8 right-8 glass-card coord-display rounded-lg px-4 py-2 z-[1000]">
                <span className="text-ctf-highlight font-mono">
                  📍 {selectedChallenge.location[0].toFixed(4)}°, {selectedChallenge.location[1].toFixed(4)}°
                </span>
              </div>
            )}
          </div>

          {/* Challenge Details */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedChallenge ? (
              <div className="max-w-3xl mx-auto">
                <div className="glass-card rounded-2xl p-8 border border-ctf-accent/30 scanline">
                  {/* Challenge Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        {selectedChallenge.title}
                        {selectedChallenge.solved && <span className="text-ctf-success text-2xl">✅</span>}
                      </h2>
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 rounded-lg text-sm font-bold text-white ${getDifficultyColor(selectedChallenge.difficulty)}`}>
                          {selectedChallenge.difficulty}
                        </span>
                        <span className="category-tag text-sm">{selectedChallenge.category}</span>
                      </div>
                    </div>
                    <div className="text-right glass-card-dark rounded-xl px-6 py-3 border border-ctf-gold/30">
                      <div className="stat-value text-4xl font-bold">{selectedChallenge.points}</div>
                      <div className="text-gray-500 text-sm uppercase tracking-wider">poin</div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="glass-card-dark rounded-xl p-6 mb-6 border-l-4 border-ctf-highlight">
                    <h3 className="text-ctf-highlight font-bold mb-3 flex items-center gap-2">
                      <span>📝</span> Deskripsi Misi
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-lg">{selectedChallenge.description}</p>
                  </div>

                  {/* Hint Button & Display */}
                  {!selectedChallenge.solved && (
                    <div className="mb-6">
                      <button
                        onClick={() => setShowHint(!showHint)}
                        className="text-yellow-400 hover:text-yellow-300 font-semibold flex items-center gap-2 transition-all hover:translate-x-1"
                      >
                        <span className="text-xl">💡</span>
                        {showHint ? 'Sembunyikan Hint' : 'Tampilkan Hint'}
                        <span className="text-xs text-yellow-600">(Klik untuk toggle)</span>
                      </button>
                      {showHint && (
                        <div className="mt-3 glass-card-dark border border-yellow-500/30 rounded-xl p-5 border-l-4 border-l-yellow-500">
                          <p className="text-yellow-300">{selectedChallenge.hint}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Flag Input */}
                  {selectedChallenge.solved ? (
                    <div className="glass-card-dark border-2 border-ctf-success/50 rounded-xl p-6 text-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 via-green-500/10 to-green-500/5"></div>
                      <div className="relative z-10">
                        <div className="text-ctf-success text-3xl font-bold mb-2 glow-text-green">🎉 MISI SELESAI!</div>
                        <div className="text-gray-400">
                          Flag: <span className="text-ctf-success font-mono bg-black/30 px-3 py-1 rounded">{selectedChallenge.flag}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={flagInput}
                          onChange={(e) => setFlagInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSubmitFlag()}
                          placeholder="CTF{your_flag_here}"
                          className="flex-1 px-5 py-4 terminal-input rounded-xl text-white text-lg placeholder-gray-600"
                        />
                        <button
                          onClick={handleSubmitFlag}
                          className="cyber-btn px-8 py-4 text-white font-bold rounded-xl text-lg"
                        >
                          <span className="relative z-10">SUBMIT</span>
                        </button>
                      </div>

                      {/* Message */}
                      {message.text && (
                        <div className={`p-4 rounded-xl text-center font-bold text-lg ${
                          message.type === 'success' 
                            ? 'glass-card-dark border-2 border-ctf-success/50 text-ctf-success message-success'
                            : message.type === 'error'
                            ? 'glass-card-dark border-2 border-red-500/50 text-red-400 message-error'
                            : 'glass-card-dark border-2 border-yellow-500/50 text-yellow-400'
                        }`}>
                          {message.text}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* GIS Tools */}
                <div className="mt-6 glass-card rounded-xl p-6 border border-ctf-accent/20">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-lg">
                    <span className="text-2xl">🛠️</span> Tools & Resources
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <a
                      href="https://www.google.com/maps"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tool-card flex flex-col items-center gap-2 glass-card-dark p-4 rounded-xl text-gray-300"
                    >
                      <span className="text-3xl">🗺️</span>
                      <span className="text-sm font-medium">Google Maps</span>
                    </a>
                    <a
                      href="https://www.latlong.net/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tool-card flex flex-col items-center gap-2 glass-card-dark p-4 rounded-xl text-gray-300"
                    >
                      <span className="text-3xl">📍</span>
                      <span className="text-sm font-medium">Lat/Long Finder</span>
                    </a>
                    <a
                      href="https://www.gps-coordinates.net/distance"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tool-card flex flex-col items-center gap-2 glass-card-dark p-4 rounded-xl text-gray-300"
                    >
                      <span className="text-3xl">📏</span>
                      <span className="text-sm font-medium">Distance Calc</span>
                    </a>
                    <a
                      href="https://www.base64decode.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tool-card flex flex-col items-center gap-2 glass-card-dark p-4 rounded-xl text-gray-300"
                    >
                      <span className="text-3xl">🔓</span>
                      <span className="text-sm font-medium">Base64 Decoder</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center glass-card rounded-2xl p-12 max-w-md">
                  <div className="text-8xl mb-6 float-animation">🗺️</div>
                  <h2 className="text-3xl font-bold text-white mb-3">Pilih Misi</h2>
                  <p className="text-gray-400 text-lg">Klik tantangan di sidebar atau marker di peta untuk memulai misi GIS kamu!</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Victory Modal */}
      {solvedCount === challengeList.length && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-lg flex items-center justify-center z-50">
          <Particles />
          <div className="victory-modal glass-card rounded-3xl p-10 max-w-lg text-center border-2 border-ctf-gold relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-br from-ctf-gold/10 via-transparent to-ctf-gold/10 animate-pulse"></div>
            
            <div className="relative z-10">
              <div className="text-8xl mb-6 float-animation">🏆</div>
              <h2 className="logo-text text-4xl font-bold text-ctf-gold mb-4 glow-text-gold tracking-wider">VICTORY!</h2>
              <p className="text-white text-xl mb-2">Selamat, <span className="text-ctf-highlight font-bold">{playerName}</span>!</p>
              <p className="text-gray-400 mb-8">Kamu telah menyelesaikan semua misi CTF GIS</p>
              
              <div className="glass-card-dark rounded-2xl p-6 mb-8 border border-ctf-gold/30">
                <div className="text-sm text-gray-500 uppercase tracking-wider mb-2">Total Score</div>
                <div className="stat-value text-6xl font-bold">{score}</div>
                <div className="text-gray-500 mt-2">dari {totalPoints} poin</div>
              </div>
              
              <div className="flex items-center justify-center gap-2 text-ctf-gold">
                <span className="text-2xl">⭐</span>
                <span className="font-bold text-lg">Master GIS Achievement Unlocked!</span>
                <span className="text-2xl">⭐</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
