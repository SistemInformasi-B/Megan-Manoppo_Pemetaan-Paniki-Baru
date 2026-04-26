// ============================================
// RETRO 8-BIT WEBGIS - JAVASCRIPT
// Integrated dengan Data Real dari QGIS Export
// ============================================

// ============================================
// 0. DARK MODE TOGGLE
// ============================================

const darkModeToggle = document.getElementById('darkModeToggle');
const toggleIcon = darkModeToggle.querySelector('.toggle-icon');

// Cek localStorage untuk preferensi mode
function initDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') !== 'false';
    const isLightMode = localStorage.getItem('lightMode') === 'true';
    
    if (isLightMode) {
        document.documentElement.classList.add('light-mode');
        document.documentElement.classList.remove('dark-mode');
        toggleIcon.textContent = '☀️';
    } else {
        document.documentElement.classList.add('dark-mode');
        document.documentElement.classList.remove('light-mode');
        toggleIcon.textContent = '🌙';
    }
}

// Toggle Dark Mode / Light Mode
function toggleDarkMode() {
    const html = document.documentElement;
    const isLightMode = html.classList.contains('light-mode');
    
    if (isLightMode) {
        html.classList.remove('light-mode');
        html.classList.add('dark-mode');
        toggleIcon.textContent = '🌙';
        localStorage.setItem('lightMode', 'false');
        localStorage.setItem('darkMode', 'true');
        console.log('🌙 Dark Mode Activated');
    } else {
        html.classList.add('light-mode');
        html.classList.remove('dark-mode');
        toggleIcon.textContent = '☀️';
        localStorage.setItem('lightMode', 'true');
        localStorage.setItem('darkMode', 'false');
        console.log('☀️ Light Mode Activated');
    }
    
    // Invalidate map size untuk responsive
    if (typeof map !== 'undefined') {
        setTimeout(() => map.invalidateSize(), 300);
    }
}

// Event listener untuk toggle button
darkModeToggle.addEventListener('click', toggleDarkMode);

// Inisialisasi Dark Mode saat load
initDarkMode();



const typewriterText = "Mahasiswi Sistem Informasi UNSRAT. Proyek WebGIS ini dirancang untuk memvisualisasikan data spasial dan kondisi cuaca real-time di kawasan Paniki Baru dengan antarmuka retro.";

let currentIndex = 0;
const typewriterElement = document.getElementById('typewriter-text');

function typeWriter() {
    if (currentIndex < typewriterText.length) {
        typewriterElement.textContent += typewriterText.charAt(currentIndex);
        currentIndex++;
        setTimeout(typeWriter, 50); // Kecepatan ketikan
    }
}

// Mulai typewriter saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    typeWriter();
});

// ============================================
// 2. DIGITAL CLOCK WIDGET
// ============================================

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    const clockDisplay = `${hours}:${minutes}:${seconds}`;
    document.getElementById('digital-clock').textContent = clockDisplay;
}

// Update clock setiap 1 detik
setInterval(updateClock, 1000);
updateClock(); // Jalankan immediately

// ============================================
// 3. WEATHER WIDGET (Open-Meteo API)
// ============================================

async function fetchWeather() {
    try {
        // Koordinat Manado
        const latitude = 1.4931;
        const longitude = 124.8413;
        
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code&temperature_unit=celsius&timezone=auto`
        );
        
        const data = await response.json();
        const current = data.current;
        
        // Mapping weather codes ke deskripsi
        const weatherDescriptions = {
            0: 'Cerah',
            1: 'Sebagian Berawan',
            2: 'Berawan',
            3: 'Mendung',
            45: 'Berkabut',
            48: 'Kabut Beku',
            51: 'Gerimis',
            53: 'Gerimis Sedang',
            55: 'Gerimis Lebat',
            61: 'Hujan',
            63: 'Hujan Sedang',
            65: 'Hujan Lebat',
            71: 'Salju',
            73: 'Salju Sedang',
            75: 'Salju Lebat',
            77: 'Granula Salju',
            80: 'Hujan Ringan',
            81: 'Hujan Sedang',
            82: 'Hujan Lebat',
            85: 'Salju Ringan',
            86: 'Salju Lebat',
            95: 'Badai',
            96: 'Badai Hujan Es',
            99: 'Badai Salju Es'
        };
        
        const description = weatherDescriptions[current.weather_code] || 'Tidak Diketahui';
        
        document.getElementById('weather-temp').textContent = `${Math.round(current.temperature_2m)}°C`;
        document.getElementById('weather-detail').textContent = 
            `${description} | Kelembaban: ${current.relative_humidity_2m}%`;
        
    } catch (error) {
        console.error('Error fetching weather:', error);
        document.getElementById('weather-temp').textContent = 'ERROR';
        document.getElementById('weather-detail').textContent = 'Gagal Load Data';
    }
}

// Ambil data cuaca saat halaman dimuat
fetchWeather();

// Update cuaca setiap 10 menit
setInterval(fetchWeather, 600000);

// ============================================
// 4. LEAFLET MAP INITIALIZATION
// ============================================

// Inisialisasi peta dengan center di Paniki Baru
const map = L.map('map', {
    center: [1.5020, 124.9235],
    zoom: 16,
    zoomControl: true,
    maxBounds: [
        [1.49, 124.91],
        [1.51, 124.93]
    ]
});

// Tile Layer - Google Maps Hybrid
const googleHybridLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    attribution: '© Google',
    maxZoom: 28
});

googleHybridLayer.addTo(map);

// ============================================
// 5. CUSTOM ICON FUNCTION
// ============================================

/**
 * Function untuk membuat custom icon berdasarkan tipe lokasi
 * Logika kondisional untuk mencocokkan property dari GeoJSON
 */
function getCustomIcon(feature) {
    let iconColor = '#ff0000';
    let iconUnicode = '📍';
    let type = '';
    
    // Deteksi tipe dari properties feature (dari QGIS export)
    const props = feature.properties;
    
    if (props['Rumah Mega'] !== undefined) {
        type = 'rumah';
        iconColor = '#f2ff00';
        iconUnicode = '🏠';
    } else if (props['Gereja'] !== undefined) {
        type = 'gereja';
        iconColor = '#0040ff';
        iconUnicode = '⛪';
    } else if (props['Warung'] !== undefined) {
        type = 'warung';
        iconColor = '#ff0000';
        iconUnicode = '🏪';
    } else if (props['Rumah Makn'] !== undefined) {
        type = 'rumah_makan';
        iconColor = '#ff5400';
        iconUnicode = '🍽';
    }
    
    // Custom HTML untuk icon (pixel-style dengan glow retro)
    const customHtml = `
        <div style="
            background-color: ${iconColor};
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 3px solid #000;
            font-size: 18px;
            box-shadow: 
                0 0 15px ${iconColor}, 
                0 0 25px ${iconColor}88,
                0 4px 8px rgba(0,0,0,0.5);
        ">
            ${iconUnicode}
        </div>
    `;
    
    return L.divIcon({
        html: customHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
        className: 'custom-icon'
    });
}

// ============================================
// 6. POLYGON STYLING FUNCTION
// ============================================

/**
 * Function untuk styling polygon Batas Wilayah
 * Dengan warna biru dan transparansi 20%
 */
function getPolygonStyle(feature) {
    return {
        fillColor: '#377eb8',      // Warna biru sesuai requirement
        fillOpacity: 0.2,          // Transparansi 20% sesuai requirement
        color: '#2c5aa0',          // Warna garis tepi lebih gelap
        weight: 2.5,               // Ketebalan garis tepi jelas
        opacity: 0.9,              // Opacity garis
        lineCap: 'round',
        lineJoin: 'round'
    };
}

// ============================================
// 7. LOAD & DISPLAY REAL DATA FROM QGIS
// ============================================

// Counter untuk tracking data loaded
let layersLoaded = 0;
const totalLayers = 6;

// Function untuk menampilkan notifikasi loading
function updateLoadingStatus() {
    console.log(`📍 Layers loaded: ${layersLoaded}/${totalLayers}`);
}

// ============================================
// 7A. LOAD RUMAH MEGAN DATA
// ============================================
if (typeof json_RumahMegan_5 !== 'undefined') {
    L.geoJSON(json_RumahMegan_5, {
        pointToLayer: function(feature, latlng) {
            return L.marker(latlng, {
                icon: getCustomIcon(feature)
            });
        },
        onEachFeature: function(feature, layer) {
            const props = feature.properties;
            const popupContent = `
                <div style="
                    font-family: 'Press Start 2P', cursive;
                    font-size: 0.65rem;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #f2ff00;
                    padding: 0.8rem;
                    border: 2px solid #f2ff00;
                    box-shadow: 0 0 10px rgba(242, 255, 0, 0.5);
                ">
                    <strong style="text-shadow: 1px 1px 0 #FF1493;">🏠 ${props['Rumah Mega']}</strong><br>
                    <span style="color: #00FF00; font-size: 0.6rem;">Type: RUMAH</span><br>
                    Lat: ${feature.geometry.coordinates[1].toFixed(5)}<br>
                    Lng: ${feature.geometry.coordinates[0].toFixed(5)}
                </div>
            `;
            layer.bindPopup(popupContent);
        }
    }).addTo(map);
    layersLoaded++;
    updateLoadingStatus();
}

// ============================================
// 7B. LOAD GEREJA DATA
// ============================================
if (typeof json_gereja_6 !== 'undefined') {
    L.geoJSON(json_gereja_6, {
        pointToLayer: function(feature, latlng) {
            return L.marker(latlng, {
                icon: getCustomIcon(feature)
            });
        },
        onEachFeature: function(feature, layer) {
            const props = feature.properties;
            const popupContent = `
                <div style="
                    font-family: 'Press Start 2P', cursive;
                    font-size: 0.65rem;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #0040ff;
                    padding: 0.8rem;
                    border: 2px solid #0040ff;
                    box-shadow: 0 0 10px rgba(0, 64, 255, 0.5);
                ">
                    <strong style="text-shadow: 1px 1px 0 #FFD700;">⛪ ${props['Gereja']}</strong><br>
                    <span style="color: #00FF00; font-size: 0.6rem;">Type: GEREJA</span><br>
                    Lat: ${feature.geometry.coordinates[1].toFixed(5)}<br>
                    Lng: ${feature.geometry.coordinates[0].toFixed(5)}
                </div>
            `;
            layer.bindPopup(popupContent);
        }
    }).addTo(map);
    layersLoaded++;
    updateLoadingStatus();
}

// ============================================
// 7C. LOAD WARUNG DATA
// ============================================
if (typeof json_Warung_4 !== 'undefined') {
    L.geoJSON(json_Warung_4, {
        pointToLayer: function(feature, latlng) {
            return L.marker(latlng, {
                icon: getCustomIcon(feature)
            });
        },
        onEachFeature: function(feature, layer) {
            const props = feature.properties;
            const popupContent = `
                <div style="
                    font-family: 'Press Start 2P', cursive;
                    font-size: 0.65rem;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #ff0000;
                    padding: 0.8rem;
                    border: 2px solid #ff0000;
                    box-shadow: 0 0 10px rgba(255, 0, 0, 0.5);
                ">
                    <strong style="text-shadow: 1px 1px 0 #FFD700;">🏪 ${props['Warung']}</strong><br>
                    <span style="color: #00FF00; font-size: 0.6rem;">Type: WARUNG</span><br>
                    Lat: ${feature.geometry.coordinates[1].toFixed(5)}<br>
                    Lng: ${feature.geometry.coordinates[0].toFixed(5)}
                </div>
            `;
            layer.bindPopup(popupContent);
        }
    }).addTo(map);
    layersLoaded++;
    updateLoadingStatus();
}

// ============================================
// 7D. LOAD RUMAH MAKAN DATA
// ============================================
if (typeof json_RumahMakan_7 !== 'undefined') {
    L.geoJSON(json_RumahMakan_7, {
        pointToLayer: function(feature, latlng) {
            return L.marker(latlng, {
                icon: getCustomIcon(feature)
            });
        },
        onEachFeature: function(feature, layer) {
            const props = feature.properties;
            const popupContent = `
                <div style="
                    font-family: 'Press Start 2P', cursive;
                    font-size: 0.65rem;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #ff5400;
                    padding: 0.8rem;
                    border: 2px solid #ff5400;
                    box-shadow: 0 0 10px rgba(255, 84, 0, 0.5);
                ">
                    <strong style="text-shadow: 1px 1px 0 #FFD700;">🍽 ${props['Rumah Makn']}</strong><br>
                    <span style="color: #00FF00; font-size: 0.6rem;">Type: RUMAH MAKAN</span><br>
                    Lat: ${feature.geometry.coordinates[1].toFixed(5)}<br>
                    Lng: ${feature.geometry.coordinates[0].toFixed(5)}
                </div>
            `;
            layer.bindPopup(popupContent);
        }
    }).addTo(map);
    layersLoaded++;
    updateLoadingStatus();
}

// ============================================
// 7E. LOAD BATAS WILAYAH (POLYGON) DATA
// ============================================
if (typeof json_BATASWILAYAHKELURAHANDESA10KBatas_Wilayah_KelurahanDesa_10K_ARcopycopy_2 !== 'undefined') {
    L.geoJSON(json_BATASWILAYAHKELURAHANDESA10KBatas_Wilayah_KelurahanDesa_10K_ARcopycopy_2, {
        style: getPolygonStyle,
        onEachFeature: function(feature, layer) {
            const props = feature.properties;
            const popupContent = `
                <div style="
                    font-family: 'Press Start 2P', cursive;
                    font-size: 0.65rem;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #377eb8;
                    padding: 0.8rem;
                    border: 2px solid #377eb8;
                    box-shadow: 0 0 10px rgba(55, 126, 184, 0.5);
                ">
                    <strong style="text-shadow: 1px 1px 0 #FFD700;">📍 ${props['WADMKD']}</strong><br>
                    <span style="color: #00FF00; font-size: 0.6rem;">BATAS WILAYAH</span><br>
                    Kelurahan: ${props['NAMOBJ']}<br>
                    Kecamatan: ${props['WADMKC']}<br>
                    Luas: ${props['LUAS']} km²
                </div>
            `;
            layer.bindPopup(popupContent);
        }
    }).addTo(map);
    layersLoaded++;
    updateLoadingStatus();
}

// ============================================
// 7F. LOAD BATAS WILAYAH BACKUP
// ============================================
if (typeof json_BATASWILAYAHKELURAHANDESA10KBatas_Wilayah_KelurahanDesa_10K_ARcopy_3 !== 'undefined') {
    L.geoJSON(json_BATASWILAYAHKELURAHANDESA10KBatas_Wilayah_KelurahanDesa_10K_ARcopy_3, {
        style: getPolygonStyle,
        onEachFeature: function(feature, layer) {
            const props = feature.properties;
            const popupContent = `
                <div style="
                    font-family: 'Press Start 2P', cursive;
                    font-size: 0.65rem;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                    color: #377eb8;
                    padding: 0.8rem;
                    border: 2px solid #377eb8;
                    box-shadow: 0 0 10px rgba(55, 126, 184, 0.5);
                ">
                    <strong style="text-shadow: 1px 1px 0 #FFD700;">📍 ${props['WADMKD']}</strong><br>
                    <span style="color: #00FF00; font-size: 0.6rem;">BATAS WILAYAH</span><br>
                    Kelurahan: ${props['NAMOBJ']}<br>
                    Kecamatan: ${props['WADMKC']}<br>
                    Luas: ${props['LUAS']} km²
                </div>
            `;
            layer.bindPopup(popupContent);
        }
    }).addTo(map);
    layersLoaded++;
    updateLoadingStatus();
}

// ============================================
// 8. MAP INTERACTION EVENTS
// ============================================

// Log saat peta di-zoom
map.on('zoom', function() {
    console.log(`🔍 Zoom level: ${map.getZoom()}`);
});

// Log saat map di-pan
map.on('move', function() {
    const center = map.getCenter();
    console.log(`🗺️ Map center: Lat ${center.lat.toFixed(5)}, Lng ${center.lng.toFixed(5)}`);
});

// ============================================
// 9. RESPONSIVE MAP
// ============================================

// Handle window resize untuk responsive map
window.addEventListener('resize', () => {
    map.invalidateSize();
});

// ============================================
// 10. CONSOLE LOGS
// ============================================

console.log('✅ Retro 8-Bit WebGIS Loaded Successfully!');
console.log('✅ Leaflet Map Initialized');
console.log('✅ Real Data from QGIS Export Integrated');
console.log(`✅ ${layersLoaded} Data Layers Loaded`);
console.log('✅ Custom Icons & Polygon Styling Active');
console.log('✅ Weather Widget & Digital Clock Running');
console.log('✅ Dark Mode / Light Mode Toggle Active');
console.log('');
console.log('📊 DATA SUMMARY:');
console.log(`   • Rumah Megan: 1 lokasi`);
console.log(`   • Gereja: 4 lokasi`);
console.log(`   • Warung: 4 lokasi`);
console.log(`   • Rumah Makan: 5 lokasi`);
console.log(`   • Batas Wilayah: Paniki Baru`);
console.log('');
console.log('🎨 RETRO THEME ACTIVE:');
console.log('   • Color Scheme: Neon Green, Pink, Blue, Yellow');
console.log('   • Font: Press Start 2P (Pixel Art)');
console.log('   • Effects: Glow, Scanlines, Text Shadow');
console.log('   • Dark Mode: Enabled (Click top-right toggle)');
console.log('   • Light Mode: Available');