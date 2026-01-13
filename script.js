// ===== Feed Database =====
const feedDatabase = {
    roughage: [
        { id: 'yonca', name: 'Yonca Kuru Otu', dm: 88, cp: 17, me: 2.1, type: 'roughage' },
        { id: 'misir_silaj', name: 'Mısır Silajı', dm: 33, cp: 8, me: 2.4, type: 'roughage' },
        { id: 'bugday_samani', name: 'Buğday Samanı', dm: 90, cp: 4, me: 1.5, type: 'roughage' },
        { id: 'arpa_samani', name: 'Arpa Samanı', dm: 88, cp: 4.5, me: 1.4, type: 'roughage' },
        { id: 'cim_otu', name: 'Çim Otu (Kuru)', dm: 85, cp: 12, me: 2.0, type: 'roughage' },
        { id: 'fiğ', name: 'Fiğ Kuru Otu', dm: 87, cp: 19, me: 2.0, type: 'roughage' },
        { id: 'korunga', name: 'Korunga Kuru Otu', dm: 86, cp: 15, me: 1.9, type: 'roughage' },
        { id: 'sorgum_silaj', name: 'Sorgum Silajı', dm: 28, cp: 7, me: 2.2, type: 'roughage' },
        { id: 'yulaf_otu', name: 'Yulaf Otu (Kuru)', dm: 88, cp: 9, me: 1.8, type: 'roughage' },
        { id: 'pancar_yaprak', name: 'Pancar Yaprağı', dm: 16, cp: 14, me: 2.3, type: 'roughage' }
    ],
    concentrate: [
        { id: 'arpa', name: 'Arpa', dm: 89, cp: 11.5, me: 3.1, type: 'concentrate' },
        { id: 'misir', name: 'Mısır (Tane)', dm: 88, cp: 9, me: 3.4, type: 'concentrate' },
        { id: 'bugday', name: 'Buğday', dm: 89, cp: 13, me: 3.2, type: 'concentrate' },
        { id: 'kepek', name: 'Buğday Kepeği', dm: 88, cp: 16, me: 2.5, type: 'concentrate' },
        { id: 'soya_kusp', name: 'Soya Küspesi', dm: 90, cp: 44, me: 3.2, type: 'concentrate' },
        { id: 'aycicek_kusp', name: 'Ayçiçeği Küspesi', dm: 91, cp: 32, me: 2.4, type: 'concentrate' },
        { id: 'pamuk_tohumu_kusp', name: 'Pamuk Tohumu Küspesi', dm: 91, cp: 38, me: 2.6, type: 'concentrate' },
        { id: 'misir_gluten', name: 'Mısır Glüteni', dm: 90, cp: 22, me: 3.0, type: 'concentrate' },
        { id: 'yulaf', name: 'Yulaf', dm: 89, cp: 12, me: 2.8, type: 'concentrate' },
        { id: 'melas', name: 'Melas', dm: 75, cp: 5, me: 2.8, type: 'concentrate' },
        { id: 'sut_yemi', name: 'Süt Yemi (Hazır)', dm: 88, cp: 18, me: 2.9, type: 'concentrate' }
    ]
};

// ===== State Management =====
let selectedFeeds = [];

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    renderFeedLists();
    setupEventListeners();
});

// ===== Render Feed Lists =====
function renderFeedLists() {
    const roughageList = document.getElementById('roughageList');
    const concentrateList = document.getElementById('concentrateList');
    
    roughageList.innerHTML = feedDatabase.roughage.map(feed => createFeedItem(feed)).join('');
    concentrateList.innerHTML = feedDatabase.concentrate.map(feed => createFeedItem(feed)).join('');
}

function createFeedItem(feed) {
    return `
        <div class="feed-item" data-feed-id="${feed.id}" onclick="toggleFeed('${feed.id}')">
            <input type="checkbox" id="check_${feed.id}" ${selectedFeeds.find(f => f.id === feed.id) ? 'checked' : ''}>
            <span class="feed-name">${feed.name}</span>
            <span class="feed-info">KM:${feed.dm}% HP:${feed.cp}%</span>
        </div>
    `;
}

// ===== Toggle Feed Selection =====
function toggleFeed(feedId) {
    const allFeeds = [...feedDatabase.roughage, ...feedDatabase.concentrate];
    const feed = allFeeds.find(f => f.id === feedId);
    
    if (!feed) return;
    
    const existingIndex = selectedFeeds.findIndex(f => f.id === feedId);
    
    if (existingIndex > -1) {
        // Remove
        selectedFeeds.splice(existingIndex, 1);
    } else {
        // Add with default amount
        selectedFeeds.push({ ...feed, amount: 1 });
    }
    
    updateUI();
}

// ===== Update UI =====
function updateUI() {
    renderFeedLists();
    renderSelectedFeedsTable();
}

function renderSelectedFeedsTable() {
    const tbody = document.getElementById('selectedFeedsBody');
    const tfoot = document.getElementById('feedsTotals');
    
    if (selectedFeeds.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="6">Henüz yem seçilmedi. Yukarıdan yem seçiniz...</td>
            </tr>
        `;
        tfoot.style.display = 'none';
        return;
    }
    
    tfoot.style.display = '';
    
    tbody.innerHTML = selectedFeeds.map((feed, index) => {
        const dmKg = (feed.amount * feed.dm / 100).toFixed(2);
        const cpG = (feed.amount * feed.dm / 100 * feed.cp * 10).toFixed(0);
        const meMcal = (feed.amount * feed.dm / 100 * feed.me).toFixed(2);
        
        return `
            <tr>
                <td>${feed.name}</td>
                <td>
                    <input type="number" 
                           value="${feed.amount}" 
                           min="0.1" 
                           max="50" 
                           step="0.5"
                           onchange="updateFeedAmount('${feed.id}', this.value)">
                </td>
                <td>${dmKg}</td>
                <td>${cpG}</td>
                <td>${meMcal}</td>
                <td>
                    <button class="btn-remove" onclick="removeFeed('${feed.id}')">×</button>
                </td>
            </tr>
        `;
    }).join('');
    
    updateTotals();
}

function updateFeedAmount(feedId, amount) {
    const feed = selectedFeeds.find(f => f.id === feedId);
    if (feed) {
        feed.amount = parseFloat(amount) || 0;
        renderSelectedFeedsTable();
    }
}

function removeFeed(feedId) {
    selectedFeeds = selectedFeeds.filter(f => f.id !== feedId);
    updateUI();
}

function updateTotals() {
    let totalAmount = 0, totalDM = 0, totalCP = 0, totalME = 0;
    
    selectedFeeds.forEach(feed => {
        const dm = feed.amount * feed.dm / 100;
        totalAmount += feed.amount;
        totalDM += dm;
        totalCP += dm * feed.cp * 10;
        totalME += dm * feed.me;
    });
    
    document.getElementById('totalAmount').textContent = totalAmount.toFixed(1);
    document.getElementById('totalDM').textContent = totalDM.toFixed(2);
    document.getElementById('totalCP').textContent = totalCP.toFixed(0);
    document.getElementById('totalME').textContent = totalME.toFixed(2);
}

// ===== Calculate Requirements =====
function calculateRequirements() {
    const animalType = document.getElementById('animalType').value;
    const weight = parseFloat(document.getElementById('weight').value) || 500;
    const milkYield = parseFloat(document.getElementById('milkYield').value) || 0;
    const fatPercent = parseFloat(document.getElementById('fatPercent').value) || 3.5;
    
    let requirements = {
        dm: 0,      // Kuru Madde (kg)
        cp: 0,      // Ham Protein (g)
        me: 0       // Metabolik Enerji (Mcal)
    };
    
    // Yaşama payı (bakım ihtiyacı)
    const maintenanceDM = weight * 0.02;  // Canlı ağırlığın %2'si
    const maintenanceCP = weight * 0.8;   // 0.8g/kg canlı ağırlık
    const maintenanceME = weight ** 0.75 * 0.08;  // Metabolik ağırlık × 0.08
    
    requirements.dm = maintenanceDM;
    requirements.cp = maintenanceCP;
    requirements.me = maintenanceME;
    
    // Hayvan türüne göre ek ihtiyaçlar
    switch (animalType) {
        case 'dairy':
            // Süt üretimi için ek ihtiyaç
            // 4% yağlı süt için düzeltme
            const fcm = milkYield * (0.4 + 0.15 * fatPercent);
            requirements.dm += milkYield * 0.35;  // Her lt süt için ~0.35 kg KM
            requirements.cp += fcm * 85;           // Her lt FCM için ~85g protein
            requirements.me += fcm * 0.75;         // Her lt FCM için ~0.75 Mcal
            break;
            
        case 'beef':
            // Besi için %10-15 ek ihtiyaç
            requirements.dm *= 1.15;
            requirements.cp *= 1.2;
            requirements.me *= 1.25;
            break;
            
        case 'calf':
            // Buzağı - büyüme için ekstra
            requirements.dm = weight * 0.025;
            requirements.cp *= 1.4;
            requirements.me *= 1.3;
            break;
            
        case 'heifer':
            // Düve - büyüme + gebelik
            requirements.dm = weight * 0.022;
            requirements.cp *= 1.15;
            requirements.me *= 1.15;
            break;
    }
    
    return requirements;
}

// ===== Calculate Ration =====
function calculateRation() {
    if (selectedFeeds.length === 0) {
        alert('Lütfen en az bir yem seçiniz!');
        return;
    }
    
    const requirements = calculateRequirements();
    
    // Sağlanan besin maddeleri
    let provided = { dm: 0, cp: 0, me: 0 };
    let roughageAmount = 0, concentrateAmount = 0;
    
    selectedFeeds.forEach(feed => {
        const dm = feed.amount * feed.dm / 100;
        provided.dm += dm;
        provided.cp += dm * feed.cp * 10;
        provided.me += dm * feed.me;
        
        if (feed.type === 'roughage') {
            roughageAmount += dm;
        } else {
            concentrateAmount += dm;
        }
    });
    
    // Sonuçları göster
    displayResults(requirements, provided, roughageAmount, concentrateAmount);
}

function displayResults(requirements, provided, roughageAmount, concentrateAmount) {
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.style.display = 'block';
    
    // Scroll to results
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    
    // KM
    updateMetric('dm', provided.dm, requirements.dm, 'kg');
    
    // HP
    updateMetric('cp', provided.cp, requirements.cp, 'g');
    
    // ME
    updateMetric('me', provided.me, requirements.me, 'Mcal');
    
    // Kaba/Kesif oranı
    updateRatio(roughageAmount, concentrateAmount);
    
    // Öneriler
    generateRecommendations(requirements, provided, roughageAmount, concentrateAmount);
}

function updateMetric(id, provided, required, unit) {
    const percentage = Math.min((provided / required) * 100, 150);
    const progressBar = document.getElementById(`${id}Progress`);
    const statusBadge = document.getElementById(`${id}Status`);
    
    document.getElementById(`${id}Provided`).textContent = provided.toFixed(1);
    document.getElementById(`${id}Required`).textContent = required.toFixed(1);
    
    progressBar.style.width = `${Math.min(percentage, 100)}%`;
    
    if (percentage >= 95 && percentage <= 110) {
        progressBar.style.background = 'linear-gradient(90deg, var(--success), #3dd9a3)';
        statusBadge.textContent = 'Uygun';
        statusBadge.className = 'status-badge success';
    } else if (percentage >= 80 && percentage <= 120) {
        progressBar.style.background = 'linear-gradient(90deg, var(--warning), #f9c784)';
        statusBadge.textContent = percentage < 95 ? 'Düşük' : 'Yüksek';
        statusBadge.className = 'status-badge warning';
    } else {
        progressBar.style.background = 'linear-gradient(90deg, var(--danger), #f4a694)';
        statusBadge.textContent = percentage < 80 ? 'Yetersiz' : 'Fazla';
        statusBadge.className = 'status-badge danger';
    }
}

function updateRatio(roughage, concentrate) {
    const total = roughage + concentrate;
    if (total === 0) return;
    
    const roughagePercent = Math.round((roughage / total) * 100);
    const concentratePercent = 100 - roughagePercent;
    
    document.getElementById('roughageRatio').textContent = roughagePercent;
    document.getElementById('concentrateRatio').textContent = concentratePercent;
    
    document.getElementById('roughageFill').style.width = `${roughagePercent}%`;
    document.getElementById('concentrateFill').style.width = `${concentratePercent}%`;
    
    const statusBadge = document.getElementById('ratioStatus');
    
    // İdeal oran: Süt ineği için 40:60 - 60:40
    if (roughagePercent >= 40 && roughagePercent <= 60) {
        statusBadge.textContent = 'İdeal Oran';
        statusBadge.className = 'status-badge success';
    } else if (roughagePercent >= 30 && roughagePercent <= 70) {
        statusBadge.textContent = roughagePercent < 40 ? 'Kaba Yem Az' : 'Kesif Yem Az';
        statusBadge.className = 'status-badge warning';
    } else {
        statusBadge.textContent = 'Dengesiz';
        statusBadge.className = 'status-badge danger';
    }
}

function generateRecommendations(req, prov, roughage, concentrate) {
    const list = document.getElementById('recommendationsList');
    const recommendations = [];
    
    const dmRatio = prov.dm / req.dm;
    const cpRatio = prov.cp / req.cp;
    const meRatio = prov.me / req.me;
    const total = roughage + concentrate;
    const roughagePercent = total > 0 ? (roughage / total) * 100 : 0;
    
    // Kuru Madde
    if (dmRatio < 0.95) {
        recommendations.push({ 
            type: 'warning', 
            text: `Kuru madde alımı yetersiz. Toplam yem miktarını ${((1-dmRatio) * 100).toFixed(0)}% artırınız.` 
        });
    } else if (dmRatio > 1.1) {
        recommendations.push({ 
            type: 'warning', 
            text: 'Kuru madde alımı fazla. Aşırı yem tüketimi sindirim sorunlarına yol açabilir.' 
        });
    } else {
        recommendations.push({ 
            type: 'good', 
            text: 'Kuru madde alımı uygun seviyede.' 
        });
    }
    
    // Protein
    if (cpRatio < 0.9) {
        recommendations.push({ 
            type: 'bad', 
            text: 'Protein yetersiz! Soya küspesi veya ayçiçeği küspesi ekleyiniz.' 
        });
    } else if (cpRatio > 1.15) {
        recommendations.push({ 
            type: 'warning', 
            text: 'Protein fazlası idrarla atılır ve maliyeti artırır. Protein kaynaklarını azaltınız.' 
        });
    } else {
        recommendations.push({ 
            type: 'good', 
            text: 'Protein seviyesi uygun.' 
        });
    }
    
    // Enerji
    if (meRatio < 0.9) {
        recommendations.push({ 
            type: 'bad', 
            text: 'Enerji yetersiz! Mısır veya arpa gibi enerji kaynakları ekleyiniz.' 
        });
    } else if (meRatio > 1.15) {
        recommendations.push({ 
            type: 'warning', 
            text: 'Enerji fazlası yağlanmaya neden olabilir.' 
        });
    } else {
        recommendations.push({ 
            type: 'good', 
            text: 'Enerji seviyesi uygun.' 
        });
    }
    
    // Kaba/Kesif Oranı
    if (roughagePercent < 40) {
        recommendations.push({ 
            type: 'bad', 
            text: 'Kaba yem oranı çok düşük! Asidoz riski var. Kaba yem artırınız.' 
        });
    } else if (roughagePercent > 70) {
        recommendations.push({ 
            type: 'warning', 
            text: 'Kaba yem oranı yüksek. Yüksek verimli hayvanlar için kesif yem artırılabilir.' 
        });
    } else {
        recommendations.push({ 
            type: 'good', 
            text: 'Kaba/Kesif yem oranı dengeli.' 
        });
    }
    
    // Genel tavsiyeler
    if (recommendations.filter(r => r.type === 'bad').length === 0) {
        recommendations.push({ 
            type: 'good', 
            text: 'Genel olarak rasyon dengeli görünüyor. Mineral ve vitamin takviyesi unutmayınız!' 
        });
    }
    
    list.innerHTML = recommendations.map(r => `<li class="${r.type}">${r.text}</li>`).join('');
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Hayvan bilgileri değiştiğinde
    ['animalType', 'weight', 'milkYield', 'fatPercent'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            if (selectedFeeds.length > 0) {
                calculateRation();
            }
        });
    });
    
    // Süt ineği dışında süt verimi gizle
    document.getElementById('animalType').addEventListener('change', function() {
        const milkFields = document.getElementById('milkYield').parentElement;
        const fatFields = document.getElementById('fatPercent').parentElement;
        
        if (this.value === 'dairy') {
            milkFields.style.display = 'flex';
            fatFields.style.display = 'flex';
        } else {
            milkFields.style.display = 'none';
            fatFields.style.display = 'none';
        }
    });
}
