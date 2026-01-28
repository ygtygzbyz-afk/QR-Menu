// ============================================
// QR MENÜ - Frontend JavaScript
// ============================================

const API_URL = '/api/menu';
const menuList = document.getElementById('menuList');
let allMenuItems = [];
let selectedRating = 0;

// ============================================
// MENÜ İŞLEMLERİ
// ============================================

// Menüyü getir
async function fetchMenu() {
    menuList.innerHTML = '<p class="loading">Menü yükleniyor...</p>';
    
    try {
        const response = await fetch(API_URL);
        allMenuItems = await response.json();
        renderMenu(allMenuItems);
    } catch (error) {
        console.error('❌ Hata:', error);
        menuList.innerHTML = '<p class="loading">Menü yüklenemedi!</p>';
    }
}

// Menüyü ekranda göster
function renderMenu(items) {
    if (items.length === 0) {
        menuList.innerHTML = '<p class="no-items">Ürün bulunamadı</p>';
        return;
    }
    
    // Kategoriye göre grupla
    const grouped = {};
    items.forEach(item => {
        if (!grouped[item.category]) {
            grouped[item.category] = [];
        }
        grouped[item.category].push(item);
    });
    
    menuList.innerHTML = '';
    
    // Her kategoriyi göster
    Object.keys(grouped).forEach(category => {
        const categorySection = document.createElement('div');
        categorySection.className = 'category-section';
        categorySection.innerHTML = `<h3 class="category-title">${category}</h3>`;
        
        const itemsGrid = document.createElement('div');
        itemsGrid.className = 'menu-grid';
        
        grouped[category].forEach(item => {
            const card = document.createElement('div');
            card.className = 'menu-item';
            card.innerHTML = `
                <div class="item-emoji">${item.image}</div>
                <h4>${item.name}</h4>
                <p class="price">${item.price} TL</p>
            `;
            itemsGrid.appendChild(card);
        });
        
        categorySection.appendChild(itemsGrid);
        menuList.appendChild(categorySection);
    });
}

// Kategoriye göre filtrele
function filterCategory(category) {
    // Aktif tab'ı güncelle
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    if (category === null) {
        renderMenu(allMenuItems);
    } else {
        const filtered = allMenuItems.filter(item => item.category === category);
        renderMenu(filtered);
    }
}

// ============================================
// GERİ BİLDİRİM MODAL
// ============================================

function openFeedbackModal() {
    document.getElementById('feedbackModal').style.display = 'block';
}

function closeFeedbackModal() {
    document.getElementById('feedbackModal').style.display = 'none';
    document.getElementById('feedbackForm').reset();
    selectedRating = 0;
    updateStars();
}

// Yıldız seçimi
document.querySelectorAll('.star').forEach(star => {
    star.addEventListener('click', function() {
        selectedRating = parseInt(this.dataset.rating);
        document.getElementById('ratingInput').value = selectedRating;
        updateStars();
    });
});

function updateStars() {
    document.querySelectorAll('.star').forEach(star => {
        const rating = parseInt(star.dataset.rating);
        if (rating <= selectedRating) {
            star.style.opacity = '1';
            star.style.transform = 'scale(1.2)';
        } else {
            star.style.opacity = '0.3';
            star.style.transform = 'scale(1)';
        }
    });
}

// Geri bildirim gönder
document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('nameInput').value.trim();
    const rating = document.getElementById('ratingInput').value;
    const comment = document.getElementById('commentInput').value.trim();
    
    if (!rating) {
        alert('Lütfen puan verin!');
        return;
    }
    
    try {
        const response = await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, rating, comment })
        });
        
        if (response.ok) {
            alert('Teşekkürler! Geri bildiriminiz alındı 🎉');
            closeFeedbackModal();
        }
    } catch (error) {
        console.error('❌ Hata:', error);
        alert('Geri bildirim gönderilemedi!');
    }
});

// Modal dışına tıklanınca kapat
window.onclick = function(event) {
    const modal = document.getElementById('feedbackModal');
    if (event.target === modal) {
        closeFeedbackModal();
    }
}

// Sayfa yüklendiğinde
fetchMenu();
updateStars();
console.log('☕ QR Menü hazır!');
