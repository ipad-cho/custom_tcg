/**
 * Game Constants
 */

const GAME_CONSTANTS = {
    // Deck
    DECK_SIZE: 40,
    INITIAL_HAND_SIZE: 5,
    
    // Player
    INITIAL_HP: 10,
    INITIAL_MANA: 0,
    INITIAL_MAX_MANA: 0,
    
    // Card Parameters
    MIN_COST: 0,
    MAX_COST: 10,
    MIN_ATTACK: 0,
    MAX_ATTACK: 10,
    MIN_HP: 1,
    MAX_HP: 10,
    
    // Ability Parameters
    MIN_X: 0,
    MAX_X: 20,
    
    // Character Abilities
    CHARACTER_ABILITY_COUNT: 1,
    
    // Magic Abilities
    MAGIC_ABILITY_COUNT: 2,
    
    // Action per turn
    MANA_CHARGE_PER_TURN: 1,
    
    // Cost Calculation
    CHARACTER_COST_FORMULA: {
        A_MULTIPLIER: 1.0,
        H_MULTIPLIER: 0.4
    }
};

// Dynamic base path for GitHub Pages support
// Detects if running on GitHub Pages subdirectory and adjusts paths accordingly
const BASE_PATH = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? '.' 
    : '/custom_tcg';

// Character images directory (for reference)
const CHARACTER_IMAGES_PATH = BASE_PATH + '/characters/';
