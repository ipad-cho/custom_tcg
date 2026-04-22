/**
 * Deck Class - Manages card collection and deck building
 */

class Deck {
    constructor() {
        this.cards = []; // All cards in deck (40)
        this.history = []; // For undo/redo
    }

    /**
     * Add card to deck
     */
    addCard(card) {
        if (this.cards.length < GAME_CONSTANTS.DECK_SIZE) {
            this.cards.push(card.clone());
            return true;
        }
        return false;
    }

    /**
     * Remove card from deck by ID
     */
    removeCard(cardId) {
        const index = this.cards.findIndex(c => c.id === cardId);
        if (index !== -1) {
            this.cards.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Get card by ID
     */
    getCard(cardId) {
        return this.cards.find(c => c.id === cardId);
    }

    /**
     * Get deck size
     */
    getSize() {
        return this.cards.length;
    }

    /**
     * Is valid (exactly 40 cards)
     */
    isValid() {
        return this.cards.length === GAME_CONSTANTS.DECK_SIZE;
    }

    /**
     * Get all cards
     */
    getAllCards() {
        return [...this.cards];
    }

    /**
     * Clone deck
     */
    clone() {
        const newDeck = new Deck();
        newDeck.cards = this.cards.map(card => card.clone());
        return newDeck;
    }

    /**
     * Shuffle deck
     */
    shuffle() {
        this.cards = Helper.shuffleArray(this.cards);
    }

    /**
     * Get deck info
     */
    getInfo() {
        const characterCards = this.cards.filter(c => c.type === CardType.CHARACTER);
        const magicCards = this.cards.filter(c => c.type === CardType.MAGIC);
        
        return {
            totalCards: this.cards.length,
            characterCount: characterCards.length,
            magicCount: magicCards.length,
            averageCost: this.cards.length > 0 
                ? (this.cards.reduce((sum, c) => sum + c.cost, 0) / this.cards.length).toFixed(2)
                : 0,
            isValid: this.isValid()
        };
    }

    /**
     * Clear deck
     */
    clear() {
        this.cards = [];
    }

    /**
     * Update card (by cloning and replacing)
     */
    updateCard(cardId, updatedCard) {
        const index = this.cards.findIndex(c => c.id === cardId);
        if (index !== -1) {
            this.cards[index] = updatedCard.clone();
            return true;
        }
        return false;
    }

    /**
     * Duplicate card in deck
     */
    duplicateCard(cardId) {
        const card = this.getCard(cardId);
        if (card && this.cards.length < GAME_CONSTANTS.DECK_SIZE) {
            this.cards.push(card.clone());
            return true;
        }
        return false;
    }

    /**
     * Export deck as JSON
     */
    toJSON() {
        return {
            cards: this.cards.map(card => ({
                ...card.getInfo()
            }))
        };
    }

    /**
     * Import deck from JSON
     */
    static fromJSON(data) {
        const deck = new Deck();
        if (data.cards && Array.isArray(data.cards)) {
            data.cards.forEach(cardData => {
                let card;
                if (cardData.type === CardType.CHARACTER) {
                    card = new CharacterCard(
                        cardData.id,
                        cardData.name,
                        cardData.cost,
                        cardData.attack,
                        cardData.hp,
                        cardData.ability,
                        cardData.image
                    );
                    card.currentHp = cardData.currentHp || cardData.hp;
                } else if (cardData.type === CardType.MAGIC) {
                    card = new MagicCard(
                        cardData.id,
                        cardData.name,
                        cardData.cost,
                        cardData.abilities
                    );
                }
                if (card) {
                    deck.cards.push(card);
                }
            });
        }
        return deck;
    }
}

/**
 * Game Deck Manager - Manages deck during gameplay
 */
class GameDeck {
    constructor(deck) {
        this.deck = deck.clone(); // All remaining cards
        this.hand = []; // Hand cards
        this.field = []; // Cards on field
        this.graveyard = []; // Discarded cards
    }

    /**
     * Draw card from deck
     */
    drawCard() {
        if (this.deck.cards.length > 0) {
            const card = this.deck.cards.shift();
            this.hand.push(card);
            return card;
        }
        return null;
    }

    /**
     * Get hand cards
     */
    getHand() {
        return [...this.hand];
    }

    /**
     * Remove card from hand
     */
    removeFromHand(cardId) {
        const index = this.hand.findIndex(c => c.id === cardId);
        if (index !== -1) {
            return this.hand.splice(index, 1)[0];
        }
        return null;
    }

    /**
     * Play card (move from hand to field)
     */
    playCard(cardId) {
        const card = this.removeFromHand(cardId);
        if (card) {
            if (card.type === CardType.CHARACTER) {
                card.exhaust(); // Summoning sickness
            }
            this.field.push(card);
            return card;
        }
        return null;
    }

    /**
     * Get field cards
     */
    getField() {
        return [...this.field];
    }

    /**
     * Remove card from field (to graveyard)
     */
    removeFromField(cardId) {
        const index = this.field.findIndex(c => c.id === cardId);
        if (index !== -1) {
            const card = this.field.splice(index, 1)[0];
            this.graveyard.push(card);
            return card;
        }
        return null;
    }

    /**
     * Get graveyard
     */
    getGraveyard() {
        return [...this.graveyard];
    }

    /**
     * Get deck remaining count
     */
    getDeckCount() {
        return this.deck.cards.length;
    }

    /**
     * Can draw more cards
     */
    hasCardsInDeck() {
        return this.deck.cards.length > 0;
    }
}
