// ============================================
// BUILDINGS.JS - Définition des bâtiments
// ============================================

const TownHall = {
  type: 'townhall',
  level: 1,
  maxLevel: 1,
  name: 'Mairie',
  icon: '🏛️',
  incomePerLevel: 0,
  populationPerLevel: 0,
  baseCost: 0,
  upgradeCost: 0,
  populationRequired: 0
};

// === RÉSIDENTIEL ===
const House = {
  type: 'house',
  level: 1,
  maxLevel: 3,
  name: 'Maison',
  icon: '🏠',
  incomePerLevel: CONFIG.HOUSE_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.HOUSE_POPULATION_PER_LEVEL,
  baseCost: CONFIG.HOUSE_BASE_COST,
  upgradeCost: CONFIG.HOUSE_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.HOUSE_POPULATION_REQUIRED
};

const Apartment = {
  type: 'apartment',
  level: 1,
  maxLevel: 3,
  name: 'Immeuble',
  icon: '🏘️',
  incomePerLevel: CONFIG.APARTMENT_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.APARTMENT_POPULATION_PER_LEVEL,
  baseCost: CONFIG.APARTMENT_BASE_COST,
  upgradeCost: CONFIG.APARTMENT_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.APARTMENT_POPULATION_REQUIRED
};

const Skyscraper = {
  type: 'skyscraper',
  level: 1,
  maxLevel: 3,
  name: 'Gratte-ciel',
  icon: '🏙️',
  incomePerLevel: CONFIG.SKYSCRAPER_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.SKYSCRAPER_POPULATION_PER_LEVEL,
  baseCost: CONFIG.SKYSCRAPER_BASE_COST,
  upgradeCost: CONFIG.SKYSCRAPER_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.SKYSCRAPER_POPULATION_REQUIRED
};

// === SERVICES ===
const School = {
  type: 'school',
  level: 1,
  maxLevel: 3,
  name: 'École',
  icon: '🏫',
  incomePerLevel: CONFIG.SCHOOL_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.SCHOOL_POPULATION_PER_LEVEL,
  baseCost: CONFIG.SCHOOL_BASE_COST,
  upgradeCost: CONFIG.SCHOOL_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.SCHOOL_POPULATION_REQUIRED
};

const Hospital = {
  type: 'hospital',
  level: 1,
  maxLevel: 3,
  name: 'Hôpital',
  icon: '🏥',
  incomePerLevel: CONFIG.HOSPITAL_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.HOSPITAL_POPULATION_PER_LEVEL,
  baseCost: CONFIG.HOSPITAL_BASE_COST,
  upgradeCost: CONFIG.HOSPITAL_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.HOSPITAL_POPULATION_REQUIRED
};

const Park = {
  type: 'park',
  level: 1,
  maxLevel: 3,
  name: 'Parc',
  icon: '🌳',
  incomePerLevel: CONFIG.PARK_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.PARK_POPULATION_PER_LEVEL,
  baseCost: CONFIG.PARK_BASE_COST,
  upgradeCost: CONFIG.PARK_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.PARK_POPULATION_REQUIRED
};

// === COMMERCE ===
const Shop = {
  type: 'shop',
  level: 1,
  maxLevel: 3,
  name: 'Magasin',
  icon: '🛒',
  incomePerLevel: CONFIG.SHOP_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.SHOP_POPULATION_PER_LEVEL,
  baseCost: CONFIG.SHOP_BASE_COST,
  upgradeCost: CONFIG.SHOP_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.SHOP_POPULATION_REQUIRED
};

const Restaurant = {
  type: 'restaurant',
  level: 1,
  maxLevel: 3,
  name: 'Restaurant',
  icon: '🍴',
  incomePerLevel: CONFIG.RESTAURANT_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.RESTAURANT_POPULATION_PER_LEVEL,
  baseCost: CONFIG.RESTAURANT_BASE_COST,
  upgradeCost: CONFIG.RESTAURANT_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.RESTAURANT_POPULATION_REQUIRED
};

const Mall = {
  type: 'mall',
  level: 1,
  maxLevel: 3,
  name: 'Centre Commercial',
  icon: '🏬',
  incomePerLevel: CONFIG.MALL_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.MALL_POPULATION_PER_LEVEL,
  baseCost: CONFIG.MALL_BASE_COST,
  upgradeCost: CONFIG.MALL_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.MALL_POPULATION_REQUIRED
};

// === INDUSTRIE ===
const Factory = {
  type: 'factory',
  level: 1,
  maxLevel: 3,
  name: 'Usine',
  icon: '🏭',
  incomePerLevel: CONFIG.FACTORY_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.FACTORY_POPULATION_PER_LEVEL,
  baseCost: CONFIG.FACTORY_BASE_COST,
  upgradeCost: CONFIG.FACTORY_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.FACTORY_POPULATION_REQUIRED
};

const Office = {
  type: 'office',
  level: 1,
  maxLevel: 3,
  name: 'Bureau',
  icon: '🏢',
  incomePerLevel: CONFIG.OFFICE_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.OFFICE_POPULATION_PER_LEVEL,
  baseCost: CONFIG.OFFICE_BASE_COST,
  upgradeCost: CONFIG.OFFICE_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.OFFICE_POPULATION_REQUIRED
};

const PowerPlant = {
  type: 'powerplant',
  level: 1,
  maxLevel: 3,
  name: 'Centrale Électrique',
  icon: '⚡',
  incomePerLevel: CONFIG.POWERPLANT_INCOME_PER_LEVEL,
  populationPerLevel: CONFIG.POWERPLANT_POPULATION_PER_LEVEL,
  baseCost: CONFIG.POWERPLANT_BASE_COST,
  upgradeCost: CONFIG.POWERPLANT_BASE_COST * CONFIG.UPGRADE_COST_MULTIPLIER,
  populationRequired: CONFIG.POWERPLANT_POPULATION_REQUIRED
};

// Fonction pour calculer le coût d'amélioration d'un bâtiment
function getUpgradeCost(building) {
  if (!building || building.level >= building.maxLevel) {
    return 0;
  }
  // Le coût augmente avec le niveau actuel
  return Math.floor(building.baseCost * Math.pow(CONFIG.UPGRADE_COST_MULTIPLIER, building.level));
}

// Fonction pour obtenir le coût de construction d'un bâtiment
function getBuildingCost(buildingTemplate) {
  return buildingTemplate.baseCost || 0;
}

// Fonction pour obtenir la population requise pour un bâtiment
function getPopulationRequired(buildingTemplate) {
  return buildingTemplate.populationRequired || 0;
}

// Fonction pour calculer le nombre de bâtiments d'un type déjà construits
function getBuildingCount(gameMap, buildingType) {
  if (!gameMap || !gameMap.grid) return 0;
  
  return gameMap.grid.filter(cell => 
    cell.building && cell.building.type === buildingType
  ).length;
}

// Fonction pour calculer la population totale requise pour construire un bâtiment
function getTotalPopulationRequired(gameMap, buildingTemplate) {
  const baseRequired = getPopulationRequired(buildingTemplate);
  const existingCount = getBuildingCount(gameMap, buildingTemplate.type);
  
  // Chaque nouveau bâtiment du même type nécessite sa population requise
  return baseRequired * (existingCount + 1);
}