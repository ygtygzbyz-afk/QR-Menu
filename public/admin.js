// ============================================
// ADMIN PANEL - JavaScript
// ============================================

const feedbacksList = document.getElementById('feedbacksList');

// Geri bildirimleri getir
async function fetchFeedbacks() {
    feedbacksList.innerHTML = '<p class="loading">Yükleniyor...</p>';
    
    try {
        const response = await fetch('/api/feedbacks');
        const feedbacks = await response.json();
        renderFeedbacks(feedbacks);
        fetchStats();
    } catch (error) {
        console.error('❌ Hata:', error);
        feedbacksList.innerHTML = '<p class="loading">Geri bildirimler yüklenemedi!</p>';
    }
}

// Geri bildirimleri göster
function renderFeedbacks(feedbacks) {
    if (feedbacks.length === 0) {
        feedbacksList.innerHTML = '<div class="no-feedback">Henüz geri bildirim yok</div>';
        return;
    }
    
    feedbacksList.innerHTML = '';
    
    // Yeni geri bildirimler üstte
    [...feedbacks].reverse().forEach(fb => {
        const card = document.createElement('div');
        card.className = 'feedback-card';
        
        const stars = '⭐'.repeat(fb.rating);
        
        card.innerHTML = `
            <div class="feedback-header">
                <h4>${fb.name}</h4>
                <span class="rating">${stars}</span>
            </div>
            ${fb.comment ? `<p class="comment">${fb.comment}</p>` : '<p class="no-comment">Yorum yok</p>'}
            <small>${fb.createdAt}</small>
        `;
        feedbacksList.appendChild(card);
    });
}

// İstatistikleri getir
async function fetchStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        document.getElementById('totalFeedbacks').textContent = stats.totalFeedbacks;
        document.getElementById('averageRating').textContent = stats.averageRating + ' ⭐';
        
        // Puan dağılımını göster
        const maxCount = Math.max(...Object.values(stats.ratingDistribution));
        
        for (let i = 1; i <= 5; i++) {
            const count = stats.ratingDistribution[i];
            const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
            
            document.getElementById(`bar${i}`).style.width = percentage + '%';
            document.getElementById(`count${i}`).textContent = count;
        }
    } catch (error) {
        console.error('❌ İstatistikler alınamadı:', error);
    }
}

// Sayfa yüklendiğinde
fetchFeedbacks();
console.log('📊 Admin panel hazır!');
