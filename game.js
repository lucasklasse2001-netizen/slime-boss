// Game State
const gameState = {
    coins: 0,
    slimesKilled: 0,
    slimes: [],
    bossHP: 100,
    bossMaxHP: 100,
    difficulty: 0, // 0 = Easy, 1 = Medium, 2 = Hard
    difficultyNames: ['Easy', 'Medium', 'Hard'],
};

const difficultyMultipliers = [1, 1.5, 2];
const baseDamage = 20;
const baseCoins = 10;

// DOM Elements
const coinCount = document.getElementById('coinCount');
const slimeCount = document.getElementById('slimeCount');
const attackBtn = document.getElementById('attackBtn');
const eggBtn = document.getElementById('eggBtn');
const shopBtn = document.getElementById('shopBtn');
const boss = document.getElementById('boss');
const bossHP = document.getElementById('bossHP');
const bossHealth = document.getElementById('bossHealth');
const difficulty = document.getElementById('difficulty');
const coinsPerHit = document.getElementById('coinsPerHit');
const slimeList = document.getElementById('slimeList');
const shopModal = document.getElementById('shopModal');
const closeShop = document.getElementById('closeShop');

// Event Listeners
attackBtn.addEventListener('click', attackBoss);
eggBtn.addEventListener('click', openEgg);
shopBtn.addEventListener('click', () => shopModal.style.display = 'block');
closeShop.addEventListener('click', () => shopModal.style.display = 'none');
boss.addEventListener('click', attackBoss);

document.querySelectorAll('.btn-buy').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const cost = parseInt(e.target.dataset.cost);
        const type = e.target.dataset.type;
        buyEgg(cost, type);
    });
});

window.addEventListener('click', (e) => {
    if (e.target === shopModal) {
        shopModal.style.display = 'none';
    }
});

// Game Functions
function attackBoss() {
    const damage = baseDamage * difficultyMultipliers[gameState.difficulty];
    const coinsEarned = Math.floor(baseCoins * difficultyMultipliers[gameState.difficulty]);
    
    gameState.bossHP -= damage;
    gameState.coins += coinsEarned;
    
    // Damage animation
    animateAttack();
    
    if (gameState.bossHP <= 0) {
        defeatedBoss();
    }
    
    updateUI();
}

function defeatedBoss() {
    gameState.slimesKilled++;
    gameState.difficulty = Math.min(gameState.difficulty + 1, 2);
    gameState.bossHP = gameState.bossMaxHP;
    
    // Bonus coins for defeating boss
    gameState.coins += 50 * difficultyMultipliers[gameState.difficulty - 1];
    
    showNotification(`🎉 Boss defeated! Difficulty increased!`);
}

function animateAttack() {
    boss.style.animation = 'none';
    setTimeout(() => {
        boss.style.animation = '';
    }, 10);
    
    boss.style.transform = 'scale(0.9)';
    setTimeout(() => {
        boss.style.transform = 'scale(1)';
    }, 100);
}

function openEgg() {
    const cost = 100;
    
    if (gameState.coins < cost) {
        showNotification('❌ Not enough coins!');
        return;
    }
    
    gameState.coins -= cost;
    const newSlime = generateSlime('common');
    gameState.slimes.push(newSlime);
    
    showNotification(`🐣 You hatched a ${newSlime.rarity} Slime named ${newSlime.name}!`);
    updateUI();
}

function buyEgg(cost, type) {
    if (gameState.coins < cost) {
        showNotification('❌ Not enough coins!');
        return;
    }
    
    gameState.coins -= cost;
    const rarity = type === 'bronze' ? 'common' : type === 'silver' ? 'rare' : 'legendary';
    const newSlime = generateSlime(rarity);
    gameState.slimes.push(newSlime);
    
    showNotification(`🐣 You got a ${newSlime.rarity} Slime: ${newSlime.name}!`);
    shopModal.style.display = 'none';
    updateUI();
}

function generateSlime(rarity = 'common') {
    const slimeNames = ['Squiggles', 'Blob', 'Jelly', 'Wobble', 'Splat', 'Goop', 'Glop', 'Squishy', 'Jiggle', 'Slimey'];
    const randomName = slimeNames[Math.floor(Math.random() * slimeNames.length)] + ' ' + Math.floor(Math.random() * 1000);
    
    const slimeData = {
        name: randomName,
        rarity: rarity.charAt(0).toUpperCase() + rarity.slice(1),
        color: getRarityColor(rarity),
        power: getRarityPower(rarity),
    };
    
    return slimeData;
}

function getRarityColor(rarity) {
    const colors = {
        common: '#00AA00',
        rare: '#4169E1',
        legendary: '#FFD700',
    };
    return colors[rarity] || colors.common;
}

function getRarityPower(rarity) {
    const powers = {
        common: 10,
        rare: 25,
        legendary: 100,
    };
    return powers[rarity] || powers.common;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 2000;
        font-weight: bold;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

function updateUI() {
    coinCount.textContent = gameState.coins;
    slimeCount.textContent = gameState.slimesKilled;
    bossHP.textContent = Math.max(0, gameState.bossHP);
    bossHealth.style.width = Math.max(0, (gameState.bossHP / gameState.bossMaxHP)) * 100 + '%';
    difficulty.textContent = gameState.difficultyNames[gameState.difficulty];
    coinsPerHit.textContent = Math.floor(baseCoins * difficultyMultipliers[gameState.difficulty]);
    
    // Update egg button state
    eggBtn.disabled = gameState.coins < 100;
    
    // Update slime inventory
    updateSlimeInventory();
}

function updateSlimeInventory() {
    if (gameState.slimes.length === 0) {
        slimeList.innerHTML = '<p class="empty">No slimes yet. Open an egg to get your first slime!</p>';
        return;
    }
    
    slimeList.innerHTML = '';
    gameState.slimes.forEach((slime, index) => {
        const slimeItem = document.createElement('div');
        slimeItem.className = 'slime-item';
        slimeItem.innerHTML = `
            <div class="slime" style="--slime-color: ${slime.color}">
                <div class="slime-body" style="background: radial-gradient(circle at 30% 30%, ${slime.color}99, ${slime.color})"></div>
            </div>
            <div class="name">${slime.name}</div>
            <div class="rarity">${slime.rarity}</div>
        `;
        slimeList.appendChild(slimeItem);
    });
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize game
updateUI();