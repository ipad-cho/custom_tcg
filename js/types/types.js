/**
 * Type Definitions
 */

// Card Types
const CardType = {
    CHARACTER: 'CHARACTER',
    MAGIC: 'MAGIC'
};

// Game States
const GameState = {
    DECK_BUILDER: 'DECK_BUILDER',
    BATTLE: 'BATTLE',
    BATTLE_RESULT: 'BATTLE_RESULT'
};

// Phases
const GamePhase = {
    DRAW: 'DRAW',
    MANA_REFRESH: 'MANA_REFRESH',
    UNTAP: 'UNTAP',
    ACTION: 'ACTION',
    END_TURN: 'END_TURN'
};

// Card Conditions
const CardCondition = {
    EXHAUSTED: 'EXHAUSTED',
    TAPPED: 'TAPPED'
};
