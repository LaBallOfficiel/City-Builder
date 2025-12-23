// ============================================
// SAVE.JS - Système de sauvegarde (localStorage)
// ============================================

const AUTOSAVE_INTERVAL = 5000; // Sauvegarde automatique toutes les 5 secondes
const SAVE_KEY = 'cityBuilderSave'; // Clé pour localStorage

// Fonction pour obtenir le template d'un bâtiment par son type
function getBuildingTemplateByType(type) {
  const templates = {
    'townhall': TownHall,
    'house': House,
    'apartment': Apartment,
    'skyscraper': Skyscraper,
    'school': School,
    'hospital': Hospital,
    'park': Park,
    'shop': Shop,
    'restaurant': Restaurant,
    'mall': Mall,
    'factory': Factory,
    'office': Office,
    'powerplant': PowerPlant
  };
  return templates[type] || null;
}

// Sauvegarder l'état du jeu
function saveGame() {
  if (!gameMap) return;
  
  // Collecter les données des bâtiments (incluant la mairie)
  const buildings = [];
  gameMap.grid.forEach(cell => {
    if (cell.building) {
      buildings.push({
        x: cell.x,
        y: cell.y,
        type: cell.building.type,
        level: cell.building.level
      });
    }
  });
  
  // Créer l'objet de sauvegarde avec données de progression infinie
  const saveData = {
    money: totalMoney,
    population: totalPopulation,
    buildings: buildings,
    unlockedSize: gameMap.unlockedSize,
    maxSize: gameMap.maxSize,
    currentExpansionCost: gameMap.currentExpansionCost,
    cityName: cityName,
    timestamp: Date.now()
  };
  
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    console.log('Jeu sauvegardé avec succès');
  } catch (error) {
    console.error('Erreur lors de la sauvegarde:', error);
  }
}

// Charger l'état du jeu
function loadGame() {
  try {
    const savedData = localStorage.getItem(SAVE_KEY);
    if (!savedData) {
      console.log('Aucune sauvegarde trouvée');
      return false;
    }
    
    const saveData = JSON.parse(savedData);
    
    // Restaurer l'argent et la population
    totalMoney = saveData.money || 0;
    totalPopulation = saveData.population || 0;
    
    // Restaurer le nom de la ville
    if (saveData.cityName) {
      cityName = saveData.cityName;
    }
    
    // Restaurer la taille maximale si elle existe
    if (saveData.maxSize) {
      gameMap.maxSize = saveData.maxSize;
      gameMap.width = saveData.maxSize;
      gameMap.height = saveData.maxSize;
      
      // Recréer la grille avec la bonne taille (uniquement les cellules nécessaires)
      gameMap.grid = [];
      for (let y = 0; y < saveData.unlockedSize; y++) {
        for (let x = 0; x < saveData.unlockedSize; x++) {
          gameMap.grid.push({
            x: x,
            y: y,
            type: 'empty',
            building: null
          });
        }
      }
    }
    
    // Restaurer la taille débloquée
    if (saveData.unlockedSize) {
      gameMap.unlockedSize = saveData.unlockedSize;
      
      // Réappliquer les routes
      gameMap.applyRoads();
    }
    
    // Restaurer le coût d'agrandissement actuel
    if (saveData.currentExpansionCost) {
      gameMap.currentExpansionCost = saveData.currentExpansionCost;
    }
    
    // Restaurer les bâtiments (incluant la mairie)
    if (saveData.buildings && Array.isArray(saveData.buildings)) {
      saveData.buildings.forEach(buildingData => {
        const cell = gameMap.getCell(buildingData.x, buildingData.y);
        if (cell) {
          // Récupérer le template du bâtiment pour avoir toutes ses propriétés
          const template = getBuildingTemplateByType(buildingData.type);
          if (template) {
            // Recréer l'objet bâtiment avec le bon template
            const building = {
              type: template.type,
              level: buildingData.level,
              maxLevel: template.maxLevel,
              name: template.name,
              icon: template.icon, // Important: utiliser l'icône du template
              incomePerLevel: template.incomePerLevel,
              populationPerLevel: template.populationPerLevel,
              baseCost: template.baseCost,
              upgradeCost: template.upgradeCost
            };
            
            // Placer le bâtiment
            cell.type = building.type;
            cell.building = building;
            console.log(`Bâtiment restauré: ${building.name} (${building.icon}) à (${buildingData.x}, ${buildingData.y})`);
          }
        }
      });
    }
    
    console.log('Jeu chargé avec succès');
    return true;
  } catch (error) {
    console.error('Erreur lors du chargement:', error);
    return false;
  }
}

// Supprimer la sauvegarde
function deleteSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    console.log('Sauvegarde supprimée');
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
  }
}

// Démarrer la sauvegarde automatique
function startAutoSave() {
  setInterval(() => {
    saveGame();
  }, AUTOSAVE_INTERVAL);
}   