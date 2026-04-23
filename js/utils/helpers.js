/**
 * Helper Functions
 */

class Helper {
    /**
     * Calculate character card cost
     * Formula: C = 1.0*A + 0.4*H + E (floor)
     */
    static calculateCharacterCost(attack, hp, effectValue) {
        const config = GAME_CONSTANTS.CHARACTER_COST_FORMULA;
        const cost = config.A_MULTIPLIER * attack + config.H_MULTIPLIER * hp + effectValue;
        return Math.floor(cost);
    }

    /**
     * Calculate magic card cost
     * Formula: C = e*(a*x + c) (floor, min 0)
     */
    static calculateMagicCost(e, a, x, c) {
        const cost = e * (a * x + c);
        return Math.max(0, Math.floor(cost));
    }

    /**
     * Calculate effect value
     * Formula: E = e*(a*x + c)
     */
    static calculateEffectValue(e, a, x, c) {
        return e * (a * x + c);
    }

    /**
     * Find a valid magic value that yields non-negative effect value
     */
    static findValidMagicValue(scope, effect) {
        if (effect.x !== undefined && effect.x !== null) {
            return effect.x;
        }

        for (let attempt = 0; attempt < 10; attempt++) {
            const x = Math.floor(Math.random() * 5); // 0-4
            const value = this.calculateEffectValue(scope.e, effect.a, x, effect.c);
            if (value >= 0) {
                return x;
            }
        }

        // If no non-negative value found, fall back to 0 or 1 depending on effect behavior
        const fallback = effect.a >= 0 ? 0 : 1;
        return fallback;
    }

    /**
     * Get random element from array
     */
    static getRandomElement(array) {
        if (array.length === 0) return null;
        return array[Math.floor(Math.random() * array.length)];
    }

    /**
     * Shuffle array (Fisher-Yates)
     */
    static shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    /**
     * Load all character images
     */
    static async loadCharacterImages() {
        try {
            // Use pre-generated image list for GitHub Pages compatibility
            if (typeof CHARACTER_IMAGE_FILES !== 'undefined' && CHARACTER_IMAGE_FILES.length > 0) {
                const images = CHARACTER_IMAGE_FILES.map(filename => CHARACTER_IMAGES_PATH + filename);
                return images;
            }
            
            // Fallback for development: try directory listing
            const response = await fetch(CHARACTER_IMAGES_PATH);
            const html = await response.text();
            
            // Parse HTML to extract all PNG files
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            
            const images = [];
            const links = doc.querySelectorAll('a');
            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.endsWith('.png') && !href.includes('/')) {
                    images.push(href);
                }
            });
            
            // Sort images for consistency
            images.sort();
            
            return images.length > 0 ? images : [];
        } catch (error) {
            console.error('Error loading character images:', error);
            return [];
        }
    }

    /**
     * Get random character image
     */
    static async getRandomCharacterImage() {
        // Use pre-generated image list for GitHub Pages compatibility
        try {
            let images = [];
            
            if (typeof CHARACTER_IMAGE_FILES !== 'undefined' && CHARACTER_IMAGE_FILES.length > 0) {
                images = CHARACTER_IMAGE_FILES;
            } else {
                // Fallback for development: try directory listing
                const response = await fetch(CHARACTER_IMAGES_PATH);
                const html = await response.text();
                const imageRegex = /ComfyUI_\d+_\.png/g;
                images = html.match(imageRegex) || [];
            }
            
            if (images.length === 0) {
                return null;
            }
            
            const randomImage = this.getRandomElement(images);
            return CHARACTER_IMAGES_PATH + randomImage;
        } catch (error) {
            console.error('Error fetching character images:', error);
            return null;
        }
    }

    /**
     * Generate random character card
     */
    static generateRandomCharacterCard() {
        const attack = Math.floor(Math.random() * 5) + 1; // 1-5
        const hp = Math.floor(Math.random() * 5) + 2; // 2-6
        
        // 50% の確率で能力を持つ
        let ability = null;
        if (Math.random() < 0.5) {
            const abilityTriggers = Object.keys(CHARACTER_ABILITIES.triggers);
            let triggerId = abilityTriggers[Math.floor(Math.random() * abilityTriggers.length)];
            let effectId = '';
            let validEffects = [];
            
            // Get effects that are valid for this trigger
            const effectKeys = Object.keys(CHARACTER_ABILITIES.effects);
            for (const key of effectKeys) {
                const effect = CHARACTER_ABILITIES.effects[key];
                if (effect.allowOnlyWithTriggers && effect.allowOnlyWithTriggers.includes(triggerId)) {
                    validEffects.push(key);
                }
            }
            
            // If valid effects exist, pick one; otherwise skip ability
            if (validEffects.length > 0) {
                effectId = validEffects[Math.floor(Math.random() * validEffects.length)];
                const x = Math.floor(Math.random() * 5); // 0-4
                ability = { trigger: triggerId, effect: effectId, x };
            }
        }
        
        let effectValue = 0;
        if (ability) {
            const trigger = CHARACTER_ABILITIES.triggers[ability.trigger];
            const effect = CHARACTER_ABILITIES.effects[ability.effect];
            effectValue = this.calculateEffectValue(trigger.e, effect.a, ability.x, effect.c);
        }
        const cost = this.calculateCharacterCost(attack, hp, effectValue);
        return new CharacterCard(
            this.generateUniqueId(),
            `キャラクター${Math.floor(Math.random() * 1000)}`,
            cost,
            attack,
            hp,
            ability,
            null
        );
    }

    /**
     * Generate random magic card
     */
    static generateRandomMagicCard() {
        const scopeIds = Object.keys(MAGIC_EFFECTS.scopes);
        const scope = MAGIC_EFFECTS.scopes[scopeIds[Math.floor(Math.random() * scopeIds.length)]];
        
        let effectId1;
        let effectId2 = null;
        let effect1;
        let effect2 = null;
        
        if (scope.target === 'player') {
            const playerEffectIds = Object.keys(MAGIC_EFFECTS.playerEffects);
            effectId1 = playerEffectIds[Math.floor(Math.random() * playerEffectIds.length)];
            effect1 = MAGIC_EFFECTS.playerEffects[effectId1];
            if (Math.random() < 0.5) {
                effectId2 = playerEffectIds[Math.floor(Math.random() * playerEffectIds.length)];
                effect2 = MAGIC_EFFECTS.playerEffects[effectId2];
            }
        } else {
            const cardEffectIds = Object.keys(MAGIC_EFFECTS.cardEffects);
            effectId1 = cardEffectIds[Math.floor(Math.random() * cardEffectIds.length)];
            effect1 = MAGIC_EFFECTS.cardEffects[effectId1];
            if (Math.random() < 0.5) {
                effectId2 = cardEffectIds[Math.floor(Math.random() * cardEffectIds.length)];
                effect2 = MAGIC_EFFECTS.cardEffects[effectId2];
            }
        }
        
        const x1 = this.findValidMagicValue(scope, effect1);
        const x2 = effect2 ? this.findValidMagicValue(scope, effect2) : 0;
        
        const abilities = [
            { scope: scope.id, effect: effectId1, x: x1 }
        ];
        let cost = this.calculateMagicCost(scope.e, effect1.a, x1, effect1.c);
        if (effect2) {
            abilities.push({ scope: scope.id, effect: effectId2, x: x2 });
            cost += this.calculateMagicCost(scope.e, effect2.a, x2, effect2.c);
        }
        
        return new MagicCard(
            this.generateUniqueId(),
            `魔法${Math.floor(Math.random() * 1000)}`,
            cost,
            abilities
        );
    }

    /**
     * Generate unique ID
     */
    static generateUniqueId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Deep clone object
     */
    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    /**
     * Format cost range for CPU deck
     */
    static async generateCPUDeck() {
        const deck = [];
        const costDistribution = {
            1: 8, 2: 8, 3: 10, 4: 8, 5: 6
        };
        
        // Load character images
        const characterImages = await this.loadCharacterImages();
        console.log('Loaded character images:', characterImages);
        
        for (let cost = 1; cost <= 5; cost++) {
            for (let i = 0; i < costDistribution[cost]; i++) {
                // Pick a random image for this card
                const randomImageName = this.getRandomElement(characterImages);
                const cardImage = randomImageName ? CHARACTER_IMAGES_PATH + randomImageName : null;
                console.log('CPU card image:', cardImage);
                
                // Generate card with appropriate cost
                let card = null;
                let attempts = 0;
                while (!card && attempts < 10) {
                    const attack = Math.floor(Math.random() * (cost * 2)) + 1;
                    const hp = Math.floor(Math.random() * (cost * 2)) + 1;
                    const calculatedCost = this.calculateCharacterCost(attack, hp, 0);
                    
                    if (calculatedCost >= cost - 1 && calculatedCost <= cost + 1) {
                        card = new CharacterCard(
                            this.generateUniqueId(),
                            `キャラクター${Math.floor(Math.random() * 1000)}`,
                            calculatedCost,
                            attack,
                            hp,
                            null,
                            cardImage
                        );
                    }
                    attempts++;
                }
                
                // Fallback if we couldn't generate within attempts
                if (!card) {
                    card = new CharacterCard(
                        this.generateUniqueId(),
                        `キャラクター${Math.floor(Math.random() * 1000)}`,
                        cost,
                        Math.max(1, cost),
                        Math.max(1, cost),
                        null,
                        cardImage
                    );
                }
                
                deck.push(card);
            }
        }
        
        const shuffled = this.shuffleArray(deck);
        return shuffled.slice(0, GAME_CONSTANTS.DECK_SIZE);
    }

    /**
     * Get trigger name
     */
    static getTriggerName(triggerId) {
        return CHARACTER_ABILITIES.triggers[triggerId]?.name || 'Unknown';
    }

    /**
     * Get effect name
     */
    static getEffectName(effectId, effectType = 'character') {
        if (effectType === 'character') {
            return CHARACTER_ABILITIES.effects[effectId]?.name || 'Unknown';
        } else if (effectType === 'magic-player') {
            return MAGIC_EFFECTS.playerEffects[effectId]?.name || 'Unknown';
        } else if (effectType === 'magic-card') {
            return MAGIC_EFFECTS.cardEffects[effectId]?.name || 'Unknown';
        }
        return 'Unknown';
    }

    /**
     * Get scope name
     */
    static getScopeName(scopeId) {
        return MAGIC_EFFECTS.scopes[scopeId]?.name || 'Unknown';
    }
}
