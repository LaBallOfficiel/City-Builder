// ============================================
// MAIN.JS - Initialisation du jeu
// ============================================

let gameMap = null;
let totalMoney = CONFIG.INITIAL_MONEY;
let totalPopulation = 0;
let incomeTimer = null;
let populationTimer = null;
let selectedBuilding = House;
let currentCellSize = CONFIG.CELL_SIZE;
let cityName = CONFIG.DEFAULT_CITY_NAME;

document.addEventListener('DOMContentLoaded', function() {
  initGame();
});

function initGame() {
  gameMap = new GameMap(CONFIG.INITIAL_UNLOCKED_SIZE, CONFIG.INITIAL_UNLOCKED_SIZE);
  gameMap.initialize();
  
  const saveLoaded = loadGame();
  
  if (!saveLoaded) {
    const centerX = 2;
    const centerY = 2;
    gameMap.placeBuilding(centerX, centerY, TownHall);
    console.log('Mairie placée à la position (2,2)');
  }
  
  renderMap();
  setupHoverFeedback();
  setupClickHandler();
  startIncomeGeneration();
  startPopulationUpdate();
  updateMoneyDisplay();
  updatePopulationDisplay();
  setupBuildingSelection();
  setupExpansionButton();
  updateExpansionButton();
  updateBuildingButtons();
  setupResetButton();
  setupZoomControls();
  setupTownHallModal();
  startAutoSave();
  
  if (saveLoaded) {
    console.log('Partie précédente chargée avec succès !');
  }
}

function renderMap() {
  const container = document.getElementById('game-map');
  container.innerHTML = '';
  
  const gridSize = gameMap.unlockedSize;
  container.style.gridTemplateColumns = `repeat(${gridSize}, ${currentCellSize}px)`;
  container.style.gridTemplateRows = `repeat(${gridSize}, ${currentCellSize}px)`;
  
  const sortedGrid = [...gameMap.grid].sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });
  
  sortedGrid.forEach(cell => {
    const cellDiv = document.createElement('div');
    cellDiv.className = 'grid-cell';
    cellDiv.style.width = currentCellSize + 'px';
    cellDiv.style.height = currentCellSize + 'px';
    
    cellDiv.dataset.x = cell.x;
    cellDiv.dataset.y = cell.y;
    cellDiv.dataset.type = cell.type;
    
    if (cell.building && cell.building.level) {
      cellDiv.dataset.level = cell.building.level;
    }
    
    if (cell.building) {
      const buildingDiv = document.createElement('div');
      buildingDiv.className = 'building';
      
      const iconSpan = document.createElement('div');
      iconSpan.className = 'building-icon-large';
      iconSpan.textContent = cell.building.icon || '🏢';
      iconSpan.style.fontSize = Math.max(20, currentCellSize / 3) + 'px';
      
      const nameSpan = document.createElement('div');
      nameSpan.className = 'building-name';
      nameSpan.textContent = cell.building.name;
      nameSpan.style.fontSize = Math.max(8, currentCellSize / 8) + 'px';
      
      buildingDiv.appendChild(iconSpan);
      buildingDiv.appendChild(nameSpan);
      
      if (cell.building.type !== 'townhall') {
        const levelSpan = document.createElement('div');
        levelSpan.className = 'building-level';
        if (cell.building.level >= cell.building.maxLevel) {
          levelSpan.classList.add('max-level');
        }
        levelSpan.textContent = `Niv ${cell.building.level}`;
        levelSpan.style.fontSize = Math.max(7, currentCellSize / 9) + 'px';
        buildingDiv.appendChild(levelSpan);
      }
      
      cellDiv.appendChild(buildingDiv);
    }
    
    container.appendChild(cellDiv);
  });
}

function setupHoverFeedback() {
  const container = document.getElementById('game-map');
  
  const newContainer = container.cloneNode(false);
  while (container.firstChild) {
    newContainer.appendChild(container.firstChild);
  }
  container.parentNode.replaceChild(newContainer, container);
  
  const updatedContainer = document.getElementById('game-map');
  
  updatedContainer.addEventListener('mouseover', function(e) {
    const cellDiv = e.target.closest('.grid-cell');
    if (!cellDiv) return;
    
    const x = parseInt(cellDiv.dataset.x);
    const y = parseInt(cellDiv.dataset.y);
    const type = cellDiv.dataset.type;
    
    if (type === 'empty') {
      if (gameMap.isBuildable(x, y)) {
        cellDiv.classList.add('buildable');
        cellDiv.classList.remove('not-buildable');
      } else {
        cellDiv.classList.add('not-buildable');
        cellDiv.classList.remove('buildable');
      }
    }
  });
  
  updatedContainer.addEventListener('mouseout', function(e) {
    const cellDiv = e.target.closest('.grid-cell');
    if (!cellDiv) return;
    
    cellDiv.classList.remove('buildable');
    cellDiv.classList.remove('not-buildable');
  });
}

function setupClickHandler() {
  const container = document.getElementById('game-map');
  
  const newContainer = container.cloneNode(false);
  while (container.firstChild) {
    newContainer.appendChild(container.firstChild);
  }
  container.parentNode.replaceChild(newContainer, container);
  
  const updatedContainer = document.getElementById('game-map');
  
  updatedContainer.addEventListener('click', function(e) {
    const cellDiv = e.target.closest('.grid-cell');
    if (!cellDiv) return;
    
    const x = parseInt(cellDiv.dataset.x);
    const y = parseInt(cellDiv.dataset.y);
    const type = cellDiv.dataset.type;
    
    if (type === 'townhall') {
      openTownHallModal();
      return;
    }
    
    if (type !== 'empty' && type !== 'road') {
      return;
    }
    
    if (!gameMap.isBuildable(x, y)) {
      return;
    }
    
    const populationRequired = getTotalPopulationRequired(gameMap, selectedBuilding);
    if (totalPopulation < populationRequired) {
      showNotification(`Pas assez d'habitants ! Nécessite : ${populationRequired} habitants (actuellement : ${totalPopulation})`, 'error');
      return;
    }
    
    const cost = getBuildingCost(selectedBuilding);
    if (totalMoney < cost) {
      showNotification(`Pas assez d'argent ! Coût : ${cost} €`, 'error');
      return;
    }
    
    if (gameMap.tryBuildBuilding(x, y, selectedBuilding)) {
      totalMoney -= cost;
      
      renderMap();
      setupHoverFeedback();
      setupClickHandler();
      updatePopulation();
      updateMoneyDisplay();
      updateBuildingButtons();
      
      showNotification(`${selectedBuilding.name} construite (-${cost} €)`, 'success');
      
      saveGame();
    }
  });
  
  updatedContainer.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    
    const cellDiv = e.target.closest('.grid-cell');
    if (!cellDiv) return;
    
    const x = parseInt(cellDiv.dataset.x);
    const y = parseInt(cellDiv.dataset.y);
    
    const cell = gameMap.getCell(x, y);
    if (!cell || !cell.building) {
      return;
    }
    
    if (cell.building.level >= cell.building.maxLevel) {
      showNotification('Niveau maximum atteint !', 'error');
      return;
    }
    
    const upgradeCost = getUpgradeCost(cell.building);
    if (totalMoney < upgradeCost) {
      showNotification(`Pas assez d'argent ! Coût : ${upgradeCost} €`, 'error');
      return;
    }
    
    if (gameMap.upgradeBuilding(x, y)) {
      totalMoney -= upgradeCost;
      
      renderMap();
      setupHoverFeedback();
      setupClickHandler();
      updatePopulation();
      updateMoneyDisplay();
      
      showNotification(`${cell.building.name} améliorée au Niv ${cell.building.level} (-${upgradeCost} €)`, 'success');
      
      saveGame();
    }
  });
}

function generateIncome() {
  let totalIncome = 0;
  gameMap.grid.forEach(cell => {
    if (cell.building && cell.building.incomePerLevel > 0) {
      totalIncome += cell.building.incomePerLevel * cell.building.level;
    }
  });
  
  if (totalIncome > 0) {
    totalMoney += totalIncome;
    updateMoneyDisplay();
  }
}

function startIncomeGeneration() {
  if (incomeTimer) {
    clearInterval(incomeTimer);
  }
  
  incomeTimer = setInterval(() => {
    generateIncome();
    updateBuildingButtons();
  }, CONFIG.INCOME_INTERVAL);
}

function updateMoneyDisplay() {
  const moneyElement = document.getElementById('money-display');
  if (moneyElement) {
    const formattedMoney = formatNumber(totalMoney);
    moneyElement.textContent = `${formattedMoney} €`;
    moneyElement.classList.remove('updated');
    void moneyElement.offsetWidth;
    moneyElement.classList.add('updated');
  }
}

function calculatePopulation() {
  let totalPop = 0;
  
  gameMap.grid.forEach(cell => {
    if (cell.building && cell.building.populationPerLevel > 0) {
      totalPop += cell.building.populationPerLevel * cell.building.level;
    }
  });
  
  if (totalPop < 0) {
    totalPop = 0;
  }
  
  return totalPop;
}

function updatePopulation() {
  totalPopulation = calculatePopulation();
  updatePopulationDisplay();
}

function startPopulationUpdate() {
  if (populationTimer) {
    clearInterval(populationTimer);
  }
  
  populationTimer = setInterval(updatePopulation, CONFIG.INCOME_INTERVAL);
  
  updatePopulation();
}

function updatePopulationDisplay() {
  const populationElement = document.getElementById('population-display');
  if (populationElement) {
    const formattedPopulation = formatNumber(totalPopulation);
    populationElement.textContent = `${formattedPopulation}`;
    populationElement.classList.remove('updated');
    void populationElement.offsetWidth;
    populationElement.classList.add('updated');
  }
}

function formatNumber(num) {
  if (num < 1000) {
    return Math.floor(num).toString();
  } else if (num < 1000000) {
    return (num / 1000).toFixed(1) + 'K';
  } else if (num < 1000000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num < 1000000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  } else {
    return (num / 1000000000000).toFixed(1) + 'T';
  }
}

function setupBuildingSelection() {
  const buttons = document.querySelectorAll('.building-button');
  
  buttons.forEach(button => {
    button.addEventListener('click', function() {
      buttons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');
      
      const buildingType = this.dataset.building;
      switch(buildingType) {
        case 'house':
          selectedBuilding = House;
          break;
        case 'apartment':
          selectedBuilding = Apartment;
          break;
        case 'skyscraper':
          selectedBuilding = Skyscraper;
          break;
        case 'school':
          selectedBuilding = School;
          break;
        case 'hospital':
          selectedBuilding = Hospital;
          break;
        case 'park':
          selectedBuilding = Park;
          break;
        case 'shop':
          selectedBuilding = Shop;
          break;
        case 'restaurant':
          selectedBuilding = Restaurant;
          break;
        case 'mall':
          selectedBuilding = Mall;
          break;
        case 'factory':
          selectedBuilding = Factory;
          break;
        case 'office':
          selectedBuilding = Office;
          break;
        case 'powerplant':
          selectedBuilding = PowerPlant;
          break;
      }
      
      updateBuildingButtons();
    });
  });
  
  updateBuildingButtons();
}

function updateBuildingButtons() {
  const buttons = document.querySelectorAll('.building-button');
  
  buttons.forEach(button => {
    const buildingType = button.dataset.building;
    let building, icon, name;
    
    switch(buildingType) {
      case 'house':
        building = House;
        icon = '🏠';
        name = 'Maison';
        break;
      case 'apartment':
        building = Apartment;
        icon = '🏘️';
        name = 'Immeuble';
        break;
      case 'skyscraper':
        building = Skyscraper;
        icon = '🏙️';
        name = 'Gratte-ciel';
        break;
      case 'school':
        building = School;
        icon = '🏫';
        name = 'École';
        break;
      case 'hospital':
        building = Hospital;
        icon = '🏥';
        name = 'Hôpital';
        break;
      case 'park':
        building = Park;
        icon = '🌳';
        name = 'Parc';
        break;
      case 'shop':
        building = Shop;
        icon = '🛒';
        name = 'Magasin';
        break;
      case 'restaurant':
        building = Restaurant;
        icon = '🍴';
        name = 'Restaurant';
        break;
      case 'mall':
        building = Mall;
        icon = '🏬';
        name = 'Centre Commercial';
        break;
      case 'factory':
        building = Factory;
        icon = '🏭';
        name = 'Usine';
        break;
      case 'office':
        building = Office;
        icon = '🏢';
        name = 'Bureau';
        break;
      case 'powerplant':
        building = PowerPlant;
        icon = '⚡';
        name = 'Centrale Électrique';
        break;
    }
    
    const cost = getBuildingCost(building);
    const populationRequired = getTotalPopulationRequired(gameMap, building);
    const canAfford = totalMoney >= cost;
    const hasPopulation = totalPopulation >= populationRequired;
    
    let infoText = `(${cost} €`;
    if (populationRequired > 0) {
      infoText += ` - ${populationRequired} hab)`;
    } else {
      infoText += `)`;
    }
    
    button.innerHTML = `${icon} ${name}<br><span style="font-size: 11px;">${infoText}</span>`;
    
    if (!canAfford || !hasPopulation) {
      button.style.opacity = '0.5';
      if (!hasPopulation && populationRequired > 0) {
        button.style.borderColor = '#e94560';
      }
    } else {
      button.style.opacity = '1';
      button.style.borderColor = '';
    }
  });
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 30px;
    padding: 15px 25px;
    background: ${type === 'error' ? '#e94560' : '#4caf50'};
    color: white;
    border-radius: 8px;
    font-weight: bold;
    z-index: 1000;
    animation: slideIn 0.3s ease-out;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

function setupExpansionButton() {
  const expandButton = document.getElementById('expand-button');
  if (expandButton) {
    expandButton.addEventListener('click', function() {
      tryExpandCity();
    });
  }
}

function tryExpandCity() {
  const expansionCost = gameMap.getExpansionCost();

  if (totalMoney < expansionCost) {
    alert(`Pas assez d'argent ! Coût : ${formatNumber(expansionCost)} €`);
    return;
  }

  if (gameMap.expandCity(CONFIG.EXPANSION_SIZE)) {
    totalMoney -= expansionCost;
    updateMoneyDisplay();

    renderMap();
    setupHoverFeedback();
    setupClickHandler();
    setupTownHallModal();

    updateExpansionButton();

    saveGame();

    console.log(`Ville agrandie ! Nouvelle taille : ${gameMap.unlockedSize}x${gameMap.unlockedSize}`);
  }
}

function updateExpansionButton() {
  const expandButton = document.getElementById('expand-button');
  const expandInfo = document.getElementById('expand-info');
  
  if (expandButton && expandInfo) {
    const expansionCost = gameMap.getExpansionCost();
    expandButton.disabled = false;
    expandButton.textContent = `🗺️ Agrandir (${formatNumber(expansionCost)} €)`;
    expandInfo.textContent = `Taille actuelle : ${gameMap.unlockedSize}x${gameMap.unlockedSize}`;
    expandInfo.style.color = '#4caf50';
  }
}

function setupResetButton() {
  const resetButton = document.getElementById('reset-button');
  if (resetButton) {
    resetButton.addEventListener('click', function() {
      if (confirm('Êtes-vous sûr de vouloir recommencer à zéro ? Toute votre progression sera perdue.')) {
        resetGame();
      }
    });
  }
}

function resetGame() {
  deleteSave();
  
  totalMoney = CONFIG.INITIAL_MONEY;
  totalPopulation = 0;
  currentCellSize = CONFIG.CELL_SIZE;
  cityName = CONFIG.DEFAULT_CITY_NAME;
  
  gameMap = new GameMap(CONFIG.INITIAL_UNLOCKED_SIZE, CONFIG.INITIAL_UNLOCKED_SIZE);
  gameMap.initialize();
  
  gameMap.placeBuilding(2, 2, TownHall);
  
  renderMap();
  setupHoverFeedback();
  setupClickHandler();
  
  updateMoneyDisplay();
  updatePopulationDisplay();
  updateExpansionButton();
  updateBuildingButtons();
  updateZoomDisplay();
  
  console.log('Jeu réinitialisé !');
}

function setupZoomControls() {
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');
  const zoomResetBtn = document.getElementById('zoom-reset');
  
  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => zoomIn());
  }
  
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => zoomOut());
  }
  
  if (zoomResetBtn) {
    zoomResetBtn.addEventListener('click', () => zoomReset());
  }
  
  const container = document.querySelector('.map-container');
  if (container) {
    container.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) {
          zoomIn();
        } else {
          zoomOut();
        }
      }
    }, { passive: false });
  }
  
  updateZoomDisplay();
}

function zoomIn() {
  if (currentCellSize < CONFIG.MAX_CELL_SIZE) {
    currentCellSize = Math.min(currentCellSize + CONFIG.ZOOM_STEP, CONFIG.MAX_CELL_SIZE);
    renderMap();
    setupHoverFeedback();
    setupClickHandler();
    updateZoomDisplay();
    showNotification('Zoom +', 'info');
  }
}

function zoomOut() {
  if (currentCellSize > CONFIG.MIN_CELL_SIZE) {
    currentCellSize = Math.max(currentCellSize - CONFIG.ZOOM_STEP, CONFIG.MIN_CELL_SIZE);
    renderMap();
    setupHoverFeedback();
    setupClickHandler();
    updateZoomDisplay();
    showNotification('Zoom -', 'info');
  }
}

function zoomReset() {
  currentCellSize = CONFIG.CELL_SIZE;
  renderMap();
  setupHoverFeedback();
  setupClickHandler();
  updateZoomDisplay();
  showNotification('Zoom réinitialisé', 'info');
}

function updateZoomDisplay() {
  const zoomLevel = document.getElementById('zoom-level');
  if (zoomLevel) {
    const percentage = Math.round((currentCellSize / CONFIG.CELL_SIZE) * 100);
    zoomLevel.textContent = `${percentage}%`;
  }
}

function setupTownHallModal() {
  if (!document.getElementById('townhall-modal')) {
    const modalHTML = `
      <div id="townhall-modal" class="modal">
        <div class="modal-content">
          <span class="modal-close">&times;</span>
          <h2 class="modal-title">🏛️ Hôtel de Ville</h2>
          
          <div class="city-name-section">
            <label for="city-name-input">Nom de la ville :</label>
            <div class="city-name-input-container">
              <input type="text" id="city-name-input" maxlength="30" value="${cityName}">
              <button id="save-city-name" class="save-name-btn">💾 Sauvegarder</button>
            </div>
          </div>
          
          <div class="stats-section">
            <h3>📊 Statistiques de la ville</h3>
            
            <div class="stat-row">
              <span class="stat-icon">💰</span>
              <span class="stat-name">Argent total :</span>
              <span class="stat-number" id="modal-money">0 €</span>
            </div>
            
            <div class="stat-row">
              <span class="stat-icon">👥</span>
              <span class="stat-name">Population totale :</span>
              <span class="stat-number" id="modal-population">0</span>
            </div>
            
            <div class="stat-row">
              <span class="stat-icon">💵</span>
              <span class="stat-name">Revenus par seconde :</span>
              <span class="stat-number" id="modal-income">0 €/s</span>
            </div>
            
            <div class="stat-row">
              <span class="stat-icon">🏗️</span>
              <span class="stat-name">Bâtiments construits :</span>
              <span class="stat-number" id="modal-buildings">0</span>
            </div>
            
            <div class="stat-row">
              <span class="stat-icon">🗺️</span>
              <span class="stat-name">Taille de la ville :</span>
              <span class="stat-number" id="modal-size">5x5</span>
            </div>
            
            <div class="stat-row">
              <span class="stat-icon">📦</span>
              <span class="stat-name">Cases disponibles :</span>
              <span class="stat-number" id="modal-available">0</span>
            </div>
          </div>
          
          <div class="buildings-breakdown">
            <h3>🏘️ Répartition des bâtiments</h3>
            <div id="buildings-list"></div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const modal = document.getElementById('townhall-modal');
    const closeBtn = document.querySelector('.modal-close');
    const saveNameBtn = document.getElementById('save-city-name');
    
    closeBtn.onclick = () => closeTownHallModal();
    window.onclick = (e) => {
      if (e.target === modal) closeTownHallModal();
    };
    
    saveNameBtn.onclick = () => {
      const input = document.getElementById('city-name-input');
      cityName = input.value.trim() || "Ma Ville";
      showNotification(`Ville renommée : ${cityName}`, 'success');
      saveGame();
    };
  }
}

function openTownHallModal() {
  const modal = document.getElementById('townhall-modal');
  if (!modal) return;
  
  updateTownHallStats();
  
  modal.style.display = 'block';
  
  setTimeout(() => {
    modal.querySelector('.modal-content').style.transform = 'scale(1)';
    modal.querySelector('.modal-content').style.opacity = '1';
  }, 10);
}

function closeTownHallModal() {
  const modal = document.getElementById('townhall-modal');
  if (!modal) return;
  
  const content = modal.querySelector('.modal-content');
  content.style.transform = 'scale(0.7)';
  content.style.opacity = '0';
  
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

function updateTownHallStats() {
  document.getElementById('modal-money').textContent = formatNumber(totalMoney) + ' €';
  
  document.getElementById('modal-population').textContent = formatNumber(totalPopulation);
  
  let totalIncome = 0;
  gameMap.grid.forEach(cell => {
    if (cell.building && cell.building.incomePerLevel > 0) {
      totalIncome += cell.building.incomePerLevel * cell.building.level;
    }
  });
  document.getElementById('modal-income').textContent = formatNumber(totalIncome) + ' €/s';
  
  const buildingsCount = gameMap.grid.filter(cell => 
    cell.building && cell.type !== 'townhall'
  ).length;
  document.getElementById('modal-buildings').textContent = buildingsCount;
  
  document.getElementById('modal-size').textContent = `${gameMap.unlockedSize}x${gameMap.unlockedSize}`;
  
  const availableCells = gameMap.grid.filter(cell => 
    cell.type === 'empty' && gameMap.isBuildable(cell.x, cell.y)
  ).length;
  document.getElementById('modal-available').textContent = availableCells;
  
  const buildingTypes = {};
  gameMap.grid.forEach(cell => {
    if (cell.building && cell.type !== 'townhall') {
      if (!buildingTypes[cell.building.name]) {
        buildingTypes[cell.building.name] = {
          count: 0,
          icon: cell.building.icon || '🏢',
          totalLevel: 0
        };
      }
      buildingTypes[cell.building.name].count++;
      buildingTypes[cell.building.name].totalLevel += cell.building.level;
    }
  });
  
  const buildingsList = document.getElementById('buildings-list');
  buildingsList.innerHTML = '';
  
  if (Object.keys(buildingTypes).length === 0) {
    buildingsList.innerHTML = '<p class="no-buildings">Aucun bâtiment construit pour le moment.</p>';
  } else {
    Object.entries(buildingTypes).forEach(([name, data]) => {
      const avgLevel = (data.totalLevel / data.count).toFixed(1);
      buildingsList.innerHTML += `
        <div class="building-stat-row">
          <span class="building-icon">${data.icon}</span>
          <span class="building-stat-name">${name}</span>
          <span class="building-stat-count">${data.count} (Niv moyen: ${avgLevel})</span>
        </div>
      `;
    });
  }
}