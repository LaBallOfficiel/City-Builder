// ============================================
// MAP.JS - Génération de la carte
// ============================================

class GameMap {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.grid = [];
    this.unlockedSize = CONFIG.INITIAL_UNLOCKED_SIZE;
    this.maxSize = CONFIG.INITIAL_UNLOCKED_SIZE;
    this.currentExpansionCost = CONFIG.EXPANSION_COST;
  }

  // Initialiser la grille - SEULEMENT la zone débloquée initiale
  initialize() {
    this.grid = [];
    this.maxSize = this.unlockedSize;
    
    // Créer uniquement les cellules de la zone débloquée initiale
    for (let y = 0; y < this.unlockedSize; y++) {
      for (let x = 0; x < this.unlockedSize; x++) {
        this.grid.push({
          x: x,
          y: y,
          type: 'empty',
          building: null
        });
      }
    }
    
    // Appliquer les routes depuis la configuration
    this.applyRoads();
  }

  // Appliquer les routes définies dans CONFIG + routes infinies
  applyRoads() {
    // Appliquer les routes fixes de CONFIG
    CONFIG.ROADS.forEach(road => {
      const cell = this.getCell(road.x, road.y);
      if (cell && cell.type !== 'locked' && cell.type !== 'townhall') {
        cell.type = 'road';
      }
    });
    
    // Générer des routes infinies pour toute la grille au-delà de CONFIG.ROADS
    // Routes tous les 3 cases (pattern: 2, 5, 8, 11, 14, 17, 20, 23, 26...)
    for (let i = 0; i < this.unlockedSize; i++) {
      // Routes horizontales tous les 3 cases
      if (i % 3 === 2) {
        for (let x = 0; x < this.unlockedSize; x++) {
          const cell = this.getCell(x, i);
          if (cell && cell.type === 'empty') {
            cell.type = 'road';
          }
        }
      }
      
      // Routes verticales tous les 3 cases
      if (i % 3 === 2) {
        for (let y = 0; y < this.unlockedSize; y++) {
          const cell = this.getCell(i, y);
          if (cell && cell.type === 'empty') {
            cell.type = 'road';
          }
        }
      }
    }
  }

  // Obtenir une cellule spécifique
  getCell(x, y) {
    return this.grid.find(cell => cell.x === x && cell.y === y);
  }

  // Placer un bâtiment sur une cellule (utilisé pour la mairie notamment)
  placeBuilding(x, y, buildingTemplate) {
    const cell = this.getCell(x, y);
    if (cell) {
      // Créer une copie du bâtiment
      const newBuilding = {
        type: buildingTemplate.type,
        level: buildingTemplate.level,
        maxLevel: buildingTemplate.maxLevel,
        name: buildingTemplate.name,
        icon: buildingTemplate.icon,
        incomePerLevel: buildingTemplate.incomePerLevel,
        populationPerLevel: buildingTemplate.populationPerLevel,
        baseCost: buildingTemplate.baseCost,
        upgradeCost: buildingTemplate.upgradeCost
      };
      
      cell.type = newBuilding.type;
      cell.building = newBuilding;
      console.log(`Bâtiment ${newBuilding.name} placé à (${x}, ${y})`);
      return true;
    }
    console.error(`Impossible de placer le bâtiment à (${x}, ${y}) - cellule non trouvée`);
    return false;
  }

  // Tenter de construire un bâtiment sur une cellule
  tryBuildBuilding(x, y, buildingTemplate) {
    // Vérifier si la construction est possible
    if (!this.isBuildable(x, y)) {
      return false;
    }

    // Créer une copie du bâtiment pour éviter les références partagées
    const newBuilding = {
      type: buildingTemplate.type,
      level: buildingTemplate.level,
      maxLevel: buildingTemplate.maxLevel,
      name: buildingTemplate.name,
      icon: buildingTemplate.icon,
      incomePerLevel: buildingTemplate.incomePerLevel,
      populationPerLevel: buildingTemplate.populationPerLevel,
      baseCost: buildingTemplate.baseCost,
      upgradeCost: buildingTemplate.upgradeCost
    };

    // Placer le bâtiment
    const cell = this.getCell(x, y);
    if (cell) {
      cell.type = newBuilding.type;
      cell.building = newBuilding;
      return true;
    }

    return false;
  }

  // Améliorer un bâtiment
  upgradeBuilding(x, y) {
    const cell = this.getCell(x, y);
    
    // Vérifier que la cellule existe et contient un bâtiment
    if (!cell || !cell.building) {
      return false;
    }

    // Empêcher l'amélioration de la mairie et des routes
    if (cell.type === 'townhall' || cell.type === 'road') {
      return false;
    }

    // Vérifier que le bâtiment n'est pas au niveau max
    if (cell.building.level >= cell.building.maxLevel) {
      return false;
    }

    // Améliorer le bâtiment
    cell.building.level++;
    return true;
  }

  // Vérifier si une case est adjacente à une route
  isAdjacentToRoad(x, y) {
    const directions = [
      { dx: 0, dy: -1 },  // Haut
      { dx: 0, dy: 1 },   // Bas
      { dx: -1, dy: 0 },  // Gauche
      { dx: 1, dy: 0 }    // Droite
    ];
    
    for (let dir of directions) {
      const adjacentCell = this.getCell(x + dir.dx, y + dir.dy);
      if (adjacentCell && adjacentCell.type === 'road') {
        return true;
      }
    }
    
    return false;
  }

  // Vérifier si une case est constructible
  isBuildable(x, y) {
    const cell = this.getCell(x, y);
    
    // La case doit exister, être vide et adjacente à une route
    if (!cell || cell.type !== 'empty') {
      return false;
    }
    
    return this.isAdjacentToRoad(x, y);
  }

  // Agrandir la ville - GÉNÉRATION PROGRESSIVE
  expandCity(expansionSize) {
    const oldSize = this.unlockedSize;
    const newSize = this.unlockedSize + expansionSize;
    
    // Augmenter la taille maximale
    this.maxSize = newSize;
    this.width = newSize;
    this.height = newSize;
    
    // Créer TOUTES les cellules pour la nouvelle taille (pour assurer l'ordre)
    const newGrid = [];
    for (let y = 0; y < newSize; y++) {
      for (let x = 0; x < newSize; x++) {
        // Chercher si la cellule existe déjà
        const existingCell = this.grid.find(c => c.x === x && c.y === y);
        if (existingCell) {
          // Garder la cellule existante avec ses bâtiments
          newGrid.push(existingCell);
          if (existingCell.type === 'townhall') {
            console.log(`Mairie préservée à (${x}, ${y})`);
          }
        } else {
          // Créer une nouvelle cellule vide
          newGrid.push({
            x: x,
            y: y,
            type: 'empty',
            building: null
          });
        }
      }
    }
    
    // Remplacer l'ancienne grille par la nouvelle (triée)
    this.grid = newGrid;

    // Mettre à jour la taille débloquée
    this.unlockedSize = newSize;

    // Réappliquer les routes pour les nouvelles zones
    this.applyRoads();
    
    // Vérifier que la mairie est toujours là
    const townhall = this.grid.find(c => c.type === 'townhall');
    console.log('Mairie après expansion:', townhall);

    // Augmenter le coût pour le prochain agrandissement
    this.currentExpansionCost = Math.floor(this.currentExpansionCost * CONFIG.EXPANSION_COST_MULTIPLIER);

    return true;
  }

  // Vérifier s'il reste des zones à débloquer (toujours vrai pour progression infinie)
  canExpand() {
    return true; // Progression infinie
  }

  // Obtenir le coût d'agrandissement actuel
  getExpansionCost() {
    return this.currentExpansionCost;
  }

  // Obtenir le nombre de cases bloquées
  getLockedCellsCount() {
    return this.grid.filter(cell => cell.type === 'locked').length;
  }
}