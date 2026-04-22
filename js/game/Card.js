/**
 * Card Class - Base class for all cards
 */

class Card {
    constructor(id, type, name, cost) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.cost = cost;
        this.owner = null;
        this.image = null;
    }

    /**
     * Get card display info
     */
    getInfo() {
        return {
            id: this.id,
            type: this.type,
            name: this.name,
            cost: this.cost
        };
    }

    /**
     * Clone card
     */
    clone() {
        return Helper.deepClone(this);
    }
}

/**
 * Character Card Class
 */
class CharacterCard extends Card {
    constructor(id, name, cost, attack, hp, ability, image = null) {
        super(id, CardType.CHARACTER, name, cost);
        this.attack = attack;
        this.hp = hp;
        this.maxHp = hp;
        this.ability = ability; // { trigger, effect, x }
        this.image = image;
        this.isExhausted = false;
        this.currentHp = hp;
        this.receivedDamage = false;
        this.damageShield = 0; // Damage reduction until turn end
    }

    /**
     * Get character card info
     */
    getInfo() {
        return {
            ...super.getInfo(),
            attack: this.attack,
            hp: this.hp,
            maxHp: this.maxHp,
            currentHp: this.currentHp,
            ability: this.ability,
            image: this.image,
            isExhausted: this.isExhausted
        };
    }

    /**
     * Take damage
     */
    takeDamage(amount) {
        const reducedAmount = Math.max(0, amount - this.damageShield);
        this.currentHp -= reducedAmount;
        this.receivedDamage = true;
        setTimeout(() => {
            this.receivedDamage = false;
        }, 700);
    }

    /**
     * Heal
     */
    heal(amount) {
        this.currentHp = Math.min(this.currentHp + amount, this.maxHp);
    }

    /**
     * Boost max HP
     */
    boostMaxHp(amount) {
        this.maxHp += amount;
        this.currentHp = Math.min(this.currentHp, this.maxHp); // Cap current HP at new max
    }

    /**
     * Is alive
     */
    isAlive() {
        return this.currentHp > 0;
    }

    /**
     * Exhaust card (summoning sickness)
     */
    exhaust() {
        this.isExhausted = true;
    }

    /**
     * Untap card
     */
    untap() {
        this.isExhausted = false;
    }

    /**
     * Can attack
     */
    canAttack() {
        return !this.isExhausted && this.isAlive();
    }

    /**
     * Clone character card
     */
    clone() {
        const cloned = new CharacterCard(
            Helper.generateUniqueId(),
            this.name,
            this.cost,
            this.attack,
            this.hp,
            Helper.deepClone(this.ability),
            this.image
        );
        cloned.currentHp = this.currentHp;
        cloned.isExhausted = this.isExhausted;
        return cloned;
    }
}

/**
 * Magic Card Class
 */
class MagicCard extends Card {
    constructor(id, name, cost, abilities = []) {
        super(id, CardType.MAGIC, name, cost);
        this.abilities = abilities; // Array of { scope, effect, x }
    }

    /**
     * Get magic card info
     */
    getInfo() {
        return {
            ...super.getInfo(),
            abilities: this.abilities
        };
    }

    /**
     * Clone magic card
     */
    clone() {
        const cloned = new MagicCard(
            Helper.generateUniqueId(),
            this.name,
            this.cost,
            Helper.deepClone(this.abilities)
        );
        return cloned;
    }
}
