// ============================================
// CONFIG.JS - Configuration du jeu
// ============================================

const CONFIG = {
  // Taille initiale de la carte
  INITIAL_UNLOCKED_SIZE: 5,
  
  // Taille des cellules en pixels
  CELL_SIZE: 80,
  MIN_CELL_SIZE: 40,
  MAX_CELL_SIZE: 120,
  ZOOM_STEP: 10,
  
  // Argent initial
  INITIAL_MONEY: 100,
  
  // Nom de ville par défaut
  DEFAULT_CITY_NAME: "Ma Ville",
  
  // Intervalle de génération de revenus (en millisecondes)
  INCOME_INTERVAL: 1000, // 1 seconde
  
  // Coût et taille d'agrandissement
  EXPANSION_COST: 100,
  EXPANSION_SIZE: 3, // Ajoute 3 cases de chaque côté
  EXPANSION_COST_MULTIPLIER: 1.5,
  
  // Multiplicateur de coût d'amélioration
  UPGRADE_COST_MULTIPLIER: 1.5,
  
  // Routes initiales (centrales)
  ROADS: [
    { x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 },
    { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }
  ],
  
  // === RÉSIDENTIEL ===
  HOUSE_BASE_COST: 10,
  HOUSE_INCOME_PER_LEVEL: 1,
  HOUSE_POPULATION_PER_LEVEL: 3,
  HOUSE_POPULATION_REQUIRED: 0, // Pas de population requise
  
  APARTMENT_BASE_COST: 30,
  APARTMENT_INCOME_PER_LEVEL: 3,
  APARTMENT_POPULATION_PER_LEVEL: 15,
  APARTMENT_POPULATION_REQUIRED: 0, // Pas de population requise
  
  SKYSCRAPER_BASE_COST: 100,
  SKYSCRAPER_INCOME_PER_LEVEL: 8,
  SKYSCRAPER_POPULATION_PER_LEVEL: 50,
  SKYSCRAPER_POPULATION_REQUIRED: 0, // Pas de population requise
  
  // === SERVICES ===
  SCHOOL_BASE_COST: 50,
  SCHOOL_INCOME_PER_LEVEL: 0,
  SCHOOL_POPULATION_PER_LEVEL: 8,
  SCHOOL_POPULATION_REQUIRED: 30, // Nécessite 30 habitants
  
  HOSPITAL_BASE_COST: 75,
  HOSPITAL_INCOME_PER_LEVEL: 0,
  HOSPITAL_POPULATION_PER_LEVEL: 10,
  HOSPITAL_POPULATION_REQUIRED: 50, // Nécessite 50 habitants
  
  PARK_BASE_COST: 20,
  PARK_INCOME_PER_LEVEL: 0,
  PARK_POPULATION_PER_LEVEL: 2,
  PARK_POPULATION_REQUIRED: 10, // Nécessite 10 habitants
  
  // === COMMERCE ===
  SHOP_BASE_COST: 40,
  SHOP_INCOME_PER_LEVEL: 5,
  SHOP_POPULATION_PER_LEVEL: 0,
  SHOP_POPULATION_REQUIRED: 20, // Nécessite 20 habitants
  
  RESTAURANT_BASE_COST: 60,
  RESTAURANT_INCOME_PER_LEVEL: 7,
  RESTAURANT_POPULATION_PER_LEVEL: 0,
  RESTAURANT_POPULATION_REQUIRED: 40, // Nécessite 40 habitants
  
  MALL_BASE_COST: 150,
  MALL_INCOME_PER_LEVEL: 15,
  MALL_POPULATION_PER_LEVEL: 0,
  MALL_POPULATION_REQUIRED: 80, // Nécessite 80 habitants
  
  // === INDUSTRIE ===
  FACTORY_BASE_COST: 80,
  FACTORY_INCOME_PER_LEVEL: 10,
  FACTORY_POPULATION_PER_LEVEL: 0,
  FACTORY_POPULATION_REQUIRED: 50, // Nécessite 50 habitants
  
  OFFICE_BASE_COST: 120,
  OFFICE_INCOME_PER_LEVEL: 12,
  OFFICE_POPULATION_PER_LEVEL: 0,
  OFFICE_POPULATION_REQUIRED: 70, // Nécessite 70 habitants
  
  POWERPLANT_BASE_COST: 200,
  POWERPLANT_INCOME_PER_LEVEL: 20,
  POWERPLANT_POPULATION_PER_LEVEL: 0,
  POWERPLANT_POPULATION_REQUIRED: 100 // Nécessite 100 habitants
};