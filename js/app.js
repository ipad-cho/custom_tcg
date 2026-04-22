/**
 * Main Application
 */

class App {
    constructor() {
        this.appContainer = document.getElementById('app');
        this.currentScreen = null;
        this.deckBuilder = null;
        this.gameBoard = null;
        this.gameEngine = null;
        this.savedDeck = null;
    }

    /**
     * Initialize app
     */
    init() {
        this.showDeckBuilder();
    }

    /**
     * Show deck builder screen
     */
    showDeckBuilder() {
        this.currentScreen = 'deck-builder';
        this.appContainer.innerHTML = '';
        
        const container = document.createElement('div');
        this.appContainer.appendChild(container);
        
        const initialDeck = this.savedDeck ? this.savedDeck.clone() : null;
        this.deckBuilder = new DeckBuilder(container, initialDeck);
        
        // Set battle start callback
        this.deckBuilder.setBattleStartCallback((playerDeck) => {
            this.startBattle(playerDeck);
        });
    }

    /**
     * Start battle
     */
    async startBattle(playerDeck) {
        // Generate CPU deck (with images already set)
        const cpuDeck = new Deck();
        const cpuCards = await Helper.generateCPUDeck();
        cpuCards.forEach(card => {
            cpuDeck.cards.push(card);
        });
        
        // Save deck so it can be restored after victory
        this.savedDeck = playerDeck.clone();
        
        // Initialize game engine
        this.gameEngine = new GameEngine(playerDeck, cpuDeck);
        
        // Show game board
        this.currentScreen = 'game-board';
        this.appContainer.innerHTML = '';
        
        const container = document.createElement('div');
        this.appContainer.appendChild(container);
        
        this.gameBoard = new GameBoard(container, this.gameEngine);
        
        // Set game end callback
        this.gameBoard.setGameEndCallback(() => {
            this.showDeckBuilder();
        });
        
        // Start the game
        this.gameEngine.startTurn();
        this.gameBoard.render();
    }
}

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});
