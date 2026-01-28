// ============================================
// QR MENÜ SİSTEMİ - Backend Sunucusu
// ============================================

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware'ler
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.url}`);
    next();
});

// Veri dosyaları
const MENU_FILE = path.join(__dirname, 'menu.json');
const FEEDBACK_FILE = path.join(__dirname, 'feedbacks.json');

// Menü dosyası yoksa örnek menü oluştur
if (!fs.existsSync(MENU_FILE)) {
    const sampleMenu = [
        { id: 1, name: 'Türk Kahvesi', category: 'Sıcak İçecekler', price: 25, image: '☕' },
        { id: 2, name: 'Filtre Kahve', category: 'Sıcak İçecekler', price: 30, image: '☕' },
        { id: 3, name: 'Cappuccino', category: 'Sıcak İçecekler', price: 35, image: '☕' },
        { id: 4, name: 'Latte', category: 'Sıcak İçecekler', price: 35, image: '☕' },
        { id: 5, name: 'Çay', category: 'Sıcak İçecekler', price: 10, image: '🍵' },
        { id: 6, name: 'Limonata', category: 'Soğuk İçecekler', price: 25, image: '🍋' },
        { id: 7, name: 'Portakal Suyu', category: 'Soğuk İçecekler', price: 30, image: '🍊' },
        { id: 8, name: 'Milkshake', category: 'Soğuk İçecekler', price: 40, image: '🥤' },
        { id: 9, name: 'Tost', category: 'Yiyecekler', price: 35, image: '🥪' },
        { id: 10, name: 'Sandviç', category: 'Yiyecekler', price: 45, image: '🥪' },
        { id: 11, name: 'Waffle', category: 'Tatlılar', price: 50, image: '🧇' },
        { id: 12, name: 'Cheesecake', category: 'Tatlılar', price: 45, image: '🍰' },
        { id: 13, name: 'Brownie', category: 'Tatlılar', price: 40, image: '🍫' }
    ];
    fs.writeFileSync(MENU_FILE, JSON.stringify(sampleMenu, null, 2));
    console.log('📁 menu.json oluşturuldu');
}

// Geri bildirim dosyası yoksa oluştur
if (!fs.existsSync(FEEDBACK_FILE)) {
    fs.writeFileSync(FEEDBACK_FILE, '[]');
    console.log('📁 feedbacks.json oluşturuldu');
}

function readMenu() {
    const data = fs.readFileSync(MENU_FILE, 'utf8');
    return JSON.parse(data);
}

function readFeedbacks() {
    const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
    return JSON.parse(data);
}

function writeFeedbacks(feedbacks) {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedbacks, null, 2));
}

// ============================================
// API ENDPOINT'LERİ
// ============================================

// GET /api/menu - Menüyü getir
app.get('/api/menu', (req, res) => {
    const menu = readMenu();
    res.json(menu);
});

// GET /api/menu/category/:cat - Kategoriye göre filtrele
app.get('/api/menu/category/:cat', (req, res) => {
    const category = req.params.cat;
    const menu = readMenu();
    const filtered = menu.filter(item => item.category === category);
    res.json(filtered);
});

// POST /api/feedback - Geri bildirim ekle
app.post('/api/feedback', (req, res) => {
    const { name, rating, comment } = req.body;
    
    if (!name || !rating) {
        return res.status(400).json({ error: 'İsim ve puan gerekli!' });
    }
    
    const feedbacks = readFeedbacks();
    
    const newFeedback = {
        id: Date.now(),
        name: name,
        rating: parseInt(rating),
        comment: comment || '',
        createdAt: new Date().toLocaleString('tr-TR')
    };
    
    feedbacks.push(newFeedback);
    writeFeedbacks(feedbacks);
    
    console.log('💬 Geri bildirim eklendi:', name, '-', rating, '⭐');
    res.status(201).json(newFeedback);
});

// GET /api/feedbacks - Tüm geri bildirimleri getir (Admin için)
app.get('/api/feedbacks', (req, res) => {
    const feedbacks = readFeedbacks();
    res.json(feedbacks);
});

// GET /api/stats - İstatistikler (Admin için)
app.get('/api/stats', (req, res) => {
    const feedbacks = readFeedbacks();
    
    if (feedbacks.length === 0) {
        return res.json({
            totalFeedbacks: 0,
            averageRating: 0,
            ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        });
    }
    
    let totalRating = 0;
    let ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    feedbacks.forEach(f => {
        totalRating += f.rating;
        ratingDistribution[f.rating]++;
    });
    
    res.json({
        totalFeedbacks: feedbacks.length,
        averageRating: (totalRating / feedbacks.length).toFixed(1),
        ratingDistribution
    });
});

// Sunucuyu başlat
app.listen(PORT, () => {
    console.log('');
    console.log('☕ ================================');
    console.log(`☕ QR Menü Sistemi çalışıyor!`);
    console.log(`☕ Menü: http://localhost:${PORT}`);
    console.log(`☕ Admin: http://localhost:${PORT}/admin.html`);
    console.log('☕ ================================');
    console.log('');
});
