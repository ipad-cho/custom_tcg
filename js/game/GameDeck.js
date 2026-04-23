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
     * Remove from field (to graveyard)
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

    /**
     * Discard from hand to graveyard
     */
    discardFromHand(cardId) {
        const card = this.removeFromHand(cardId);
        if (card) {
            this.addToGraveyard(card);
            return card;
        }
        return null;
    }

    /**
     * Return card from hand to deck
     */
    returnToDeckFromHand(cardId) {
        const card = this.removeFromHand(cardId);
        if (card) {
            this.cards.push(card);
            return card;
        }
        return null;
    }

    /**
     * Return card from field to deck
     */
    returnToDeckFromField(cardId) {
        const index = this.field.findIndex(c => c.id === cardId);
        if (index !== -1) {
            const card = this.field.splice(index, 1)[0];
            this.cards.push(card);
            return card;
        }
        return null;
    }

    /**
     * Return card from graveyard to hand
     */
    returnToHandFromGraveyard(cardId) {
        const index = this.graveyard.findIndex(c => c.id === cardId);
        if (index !== -1) {
            const card = this.graveyard.splice(index, 1)[0];
            this.hand.push(card);
            return card;
        }
        return null;
    }

    /**
     * Return card from graveyard to deck
     */
    returnToDeckFromGraveyard(cardId) {
        const index = this.graveyard.findIndex(c => c.id === cardId);
        if (index !== -1) {
            const card = this.graveyard.splice(index, 1)[0];
            this.cards.push(card);
            return card;
        }
        return null;
    }

    /**
     * Discard random cards from hand
     */
    discardRandomFromHand(amount) {
        const count = Math.min(amount, this.hand.length);
        const discarded = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.hand.length);
            const card = this.hand.splice(index, 1)[0];
            this.addToGraveyard(card);
            discarded.push(card);
        }
        return discarded;
    }

    /**
     * Return random cards from hand to deck
     */
    returnRandomToDeckFromHand(amount) {
        const count = Math.min(amount, this.hand.length);
        const returned = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.hand.length);
            const card = this.hand.splice(index, 1)[0];
            this.cards.push(card);
            returned.push(card);
        }
        return returned;
    }

    /**
     * Discard random cards from field
     */
    discardRandomFromField(amount) {
        const count = Math.min(amount, this.field.length);
        const discarded = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.field.length);
            const card = this.field.splice(index, 1)[0];
            this.addToGraveyard(card);
            discarded.push(card);
        }
        return discarded;
    }

    /**
     * Return random cards from field to hand
     */
    returnRandomToHandFromField(amount) {
        const count = Math.min(amount, this.field.length);
        const returned = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.field.length);
            const card = this.field.splice(index, 1)[0];
            this.hand.push(card);
            returned.push(card);
        }
        return returned;
    }

    /**
     * Return random cards from field to deck
     */
    returnRandomToDeckFromField(amount) {
        const count = Math.min(amount, this.field.length);
        const returned = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.field.length);
            const card = this.field.splice(index, 1)[0];
            this.cards.push(card);
            returned.push(card);
        }
        return returned;
    }

    /**
     * Return random cards from graveyard to hand
     */
    returnRandomToHandFromGraveyard(amount) {
        const count = Math.min(amount, this.graveyard.length);
        const returned = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.graveyard.length);
            const card = this.graveyard.splice(index, 1)[0];
            this.hand.push(card);
            returned.push(card);
        }
        return returned;
    }

    /**
     * Return random cards from graveyard to deck
     */
    returnRandomToDeckFromGraveyard(amount) {
        const count = Math.min(amount, this.graveyard.length);
        const returned = [];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * this.graveyard.length);
            const card = this.graveyard.splice(index, 1)[0];
            this.cards.push(card);
            returned.push(card);
        }
        return returned;
    }

    /**
     * Mill deck (send cards from deck to graveyard)
     */
    millDeck(amount) {
        const count = Math.min(amount, this.cards.length);
        const milled = [];
        for (let i = 0; i < count; i++) {
            const card = this.cards.pop();
            this.addToGraveyard(card);
            milled.push(card);
        }
        return milled;
    }

    /**
     * Get deck count
     */
    getDeckCount() {
        return this.cards.length;
    }
}