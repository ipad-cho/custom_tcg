/**
 * Player Class
 */

class Player {
    constructor(name, isAI = false) {
        this.name = name;
        this.isAI = isAI;
        this.hp = GAME_CONSTANTS.INITIAL_HP;
        this.mana = GAME_CONSTANTS.INITIAL_MANA;
        this.maxMana = GAME_CONSTANTS.INITIAL_MAX_MANA;
        this.gameDeck = null; // GameDeck instance
        this.manaCharge = []; // Cards used for mana charge
    }

    /**
     * Initialize game deck
     */
    initGameDeck(deck) {
        this.gameDeck = new GameDeck(deck);
        
        // Draw initial hand
        for (let i = 0; i < GAME_CONSTANTS.INITIAL_HAND_SIZE; i++) {
            this.gameDeck.drawCard();
        }
    }

    /**
     * Get hand
     */
    getHand() {
        return this.gameDeck.getHand();
    }

    /**
     * Get field
     */
    getField() {
        return this.gameDeck.getField();
    }

    /**
     * Get graveyard
     */
    getGraveyard() {
        return this.gameDeck.getGraveyard();
    }

    /**
     * Play card
     */
    playCard(cardId) {
        const card = this.gameDeck.removeFromHand(cardId);
        if (card) {
            // Pay mana cost
            if (this.mana >= card.cost) {
                this.mana -= card.cost;
                
                if (card.type === CardType.CHARACTER) {
                    card.exhaust(); // Summoning sickness
                }
                this.gameDeck.field.push(card);
                return true;
            }
        }
        return false;
    }

    /**
     * Add card to mana charge
     */
    addToManaCharge(cardId) {
        const card = this.gameDeck.removeFromHand(cardId);
        if (card) {
            this.manaCharge.push(card);
            this.maxMana += 1;
            this.mana += 1;
            return true;
        }
        return false;
    }

    /**
     * Draw card from deck
     */
    drawCard() {
        if (this.gameDeck.hasCardsInDeck()) {
            this.gameDeck.drawCard();
            return true;
        }
        return false;
    }

    /**
     * Refresh mana
     */
    refreshMana() {
        this.mana = this.maxMana;
    }

    /**
     * Restore mana (current mana)
     */
    restoreMana(amount) {
        this.mana = Math.min(this.mana + amount, this.maxMana);
    }

    /**
     * Boost max mana
     */
    boostMaxMana(amount) {
        this.maxMana += amount;
        this.mana = Math.min(this.mana, this.maxMana); // Cap current mana at new max
    }

    /**
     * Untap all cards
     */
    untapAll() {
        this.gameDeck.field.forEach(card => {
            if (card.type === CardType.CHARACTER) {
                card.untap();
            }
        });
    }

    /**
     * Take damage
     */
    takeDamage(amount) {
        this.hp -= amount;
    }

    /**
     * Heal
     */
    heal(amount) {
        this.hp += amount;
    }

    /**
     * Is alive
     */
    isAlive() {
        return this.hp > 0;
    }

    /**
     * Get field creatures
     */
    getFieldCreatures() {
        return this.gameDeck.field.filter(c => c.type === CardType.CHARACTER);
    }

    /**
     * Get deck remaining
     */
    getDeckRemaining() {
        return this.gameDeck.getDeckCount();
    }

    /**
     * Get player info
     */
    getInfo() {
        return {
            name: this.name,
            isAI: this.isAI,
            hp: this.hp,
            mana: this.mana,
            maxMana: this.maxMana,
            handSize: this.getHand().length,
            fieldSize: this.getField().length,
            graveyardSize: this.getGraveyard().length,
            deckRemaining: this.getDeckRemaining(),
            manaChargeCount: this.manaCharge.length
        };
    }

    /**
     * Remove card from field
     */
    removeFromField(cardId) {
        return this.gameDeck.removeFromField(cardId);
    }

    /**
     * Heal character card
     */
    healCharacter(cardId, amount) {
        const field = this.getField();
        const card = field.find(c => c.id === cardId && c.type === CardType.CHARACTER);
        if (card) {
            card.heal(amount);
            return true;
        }
        return false;
    }

    /**
     * Damage character card
     */
    damageCharacter(cardId, amount) {
        const field = this.getField();
        const card = field.find(c => c.id === cardId && c.type === CardType.CHARACTER);
        if (card) {
            card.takeDamage(amount);
            if (!card.isAlive()) {
                this.removeFromField(cardId);
            }
            return true;
        }
        return false;
    }

    /**
     * Can play card
     */
    canPlayCard(cardId) {
        const card = this.getHand().find(c => c.id === cardId);
        if (!card) return false;
        return this.mana >= card.cost;
    }

    /**
     * Can do mana charge
     */
    canDoManaCharge() {
        return this.getHand().length > 0; // One charge opportunity per turn is enforced by GameEngine
    }
}
