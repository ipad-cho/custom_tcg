/**
 * GameDeck Class - Manages deck during gameplay
 * Extends Deck with gameplay-specific methods
 */

class GameDeck extends Deck {
    constructor(deck) {
        super();
        this.cards = [...deck.cards]; // Copy cards from deck
        this.hand = [];
        this.field = [];
        this.graveyard = [];
    }

    /**
     * Draw card from deck to hand
     */
    drawCard() {
        if (this.cards.length > 0) {
            const card = this.cards.pop();
            this.hand.push(card);
            return card;
        }
        return null;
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
     * Get hand
     */
    getHand() {
        return [...this.hand];
    }

    /**
     * Get field
     */
    getField() {
        return [...this.field];
    }

    /**
     * Get graveyard
     */
    getGraveyard() {
        return [...this.graveyard];
    }

    /**
     * Check if deck has cards
     */
    hasCardsInDeck() {
        return this.cards.length > 0;
    }

    /**
     * Add to graveyard
     */
    addToGraveyard(card) {
        this.graveyard.push(card);
    }

    /**
     * Remove from field
     */
    removeFromField(cardId) {
        const index = this.field.findIndex(c => c.id === cardId);
        if (index !== -1) {
            const card = this.field.splice(index, 1)[0];
            this.addToGraveyard(card);
            return card;
        }
        return null;
    }
}