/**
 * Card Display Component
 */

class CardDisplay {
    /**
     * Create card element
     */
    static createCardElement(card, options = {}) {
        const cardEl = document.createElement('div');
        cardEl.className = 'game-card';
        cardEl.id = `card-${card.id}`;
        cardEl.draggable = options.draggable ?? false;
        
        if (card.type === CardType.CHARACTER) {
            cardEl.innerHTML = `
                <div class="card-image card-face" style="background-image: url('${card.image || ''}');">
                    <div class="card-image-top">
                        <div class="card-cost">${card.cost}</div>
                    </div>
                    <div class="card-image-bottom">
                        <div class="card-attack">${card.attack}</div>
                        <div class="card-hp">${card.currentHp || card.hp}</div>
                    </div>
                    ${!card.image ? `<div class="card-image-fallback">画像なし</div>` : ''}
                </div>
            `;
            
            if (card.isExhausted) {
                cardEl.classList.add('card-exhausted');
            }
            if (card.receivedDamage) {
                cardEl.classList.add('damage-flash');
                cardEl.addEventListener('animationend', () => {
                    cardEl.classList.remove('damage-flash');
                }, { once: true });
            }
        } else if (card.type === CardType.MAGIC) {
            cardEl.innerHTML = `
                <div class="card-cost">${card.cost}</div>
                <div class="card-name">${card.name}</div>
                <div class="card-image">
                    <span style="font-size:8px;">魔法カード</span>
                </div>
            `;
        }
        
        if (options.clickable) {
            cardEl.style.cursor = 'pointer';
        }
        
        return cardEl;
    }

    /**
     * Create card tooltip
     */
    static createCardTooltip(card) {
        const tooltip = document.createElement('div');
        tooltip.className = 'card-tooltip';
        
        let content = `
            <div class="tooltip-title">${card.name}</div>
            <div class="tooltip-content">
                <div class="tooltip-line"><span class="tooltip-label">Cost:</span> ${card.cost}</div>
        `;
        
        if (card.type === CardType.CHARACTER) {
            content += `
                <div class="tooltip-line"><span class="tooltip-label">Attack:</span> ${card.attack}</div>
                <div class="tooltip-line"><span class="tooltip-label">HP:</span> ${card.currentHp || card.hp}</div>
            `;
            
            if (card.ability && card.ability.trigger && card.ability.effect) {
                const trigger = CHARACTER_ABILITIES.triggers[card.ability.trigger];
                const effect = CHARACTER_ABILITIES.effects[card.ability.effect];
                
                if (trigger && effect) {
                    content += `
                        <div class="tooltip-line"><span class="tooltip-label">Ability:</span></div>
                        <div class="tooltip-line">${trigger.name}</div>
                        <div class="tooltip-line">${effect.name.replace('x', card.ability.x)}</div>
                    `;
                }
            }
        } else if (card.type === CardType.MAGIC) {
            if (card.abilities && card.abilities.length > 0) {
                content += `<div class="tooltip-line"><span class="tooltip-label">Effects:</span></div>`;
                card.abilities.forEach(ability => {
                    const scope = MAGIC_EFFECTS.scopes[ability.scope];
                    let effectData = MAGIC_EFFECTS.playerEffects[ability.effect] || MAGIC_EFFECTS.cardEffects[ability.effect];
                    
                    if (scope && effectData) {
                        content += `<div class="tooltip-line">${scope.name}: ${effectData.name.replace('x', ability.x)}</div>`;
                    }
                });
            }
        }
        
        content += '</div>';
        tooltip.innerHTML = content;
        
        return tooltip;
    }

    /**
     * Show card tooltip
     */
    static showCardTooltip(event, card) {
        // Remove existing tooltip
        const existing = document.querySelector('.card-tooltip.visible');
        if (existing) {
            existing.remove();
        }
        
        const tooltip = this.createCardTooltip(card);
        tooltip.classList.add('visible');
        
        document.body.appendChild(tooltip);
        
        // Position tooltip with viewport boundary checking
        const rect = event.currentTarget.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Calculate tooltip dimensions (approximate)
        const tooltipWidth = 320;
        const tooltipHeight = 300;
        
        // Try to position to the right of the card
        let left = rect.right + 10;
        let top = rect.top;
        
        // Check if tooltip goes off-screen to the right
        if (left + tooltipWidth > viewportWidth) {
            left = Math.max(10, rect.left - tooltipWidth - 10);
        }
        
        // Check if tooltip goes off-screen to the bottom
        if (top + tooltipHeight > viewportHeight) {
            top = Math.max(10, viewportHeight - tooltipHeight - 10);
        }
        
        // Clamp to screen boundaries
        left = Math.min(left, viewportWidth - tooltipWidth - 10);
        top = Math.max(10, top);
        
        tooltip.style.left = left + 'px';
        tooltip.style.top = top + 'px';
        tooltip.style.maxWidth = '320px';
    }

    /**
     * Hide card tooltip
     */
    static hideCardTooltip() {
        const tooltip = document.querySelector('.card-tooltip.visible');
        if (tooltip) {
            tooltip.remove();
        }
    }

    /**
     * Create hand card element (larger version for hand display)
     */
    static createHandCardElement(card) {
        const cardEl = document.createElement('div');
        cardEl.className = 'hand-card';
        cardEl.id = `hand-card-${card.id}`;
        cardEl.draggable = true;
        
        if (card.type === CardType.CHARACTER) {
            cardEl.innerHTML = `
                <div class="card-image card-face" style="background-image: url('${card.image || ''}');">
                    <div class="card-image-top">
                        <div class="card-cost">${card.cost}</div>
                    </div>
                    <div class="card-image-bottom">
                        <div class="card-attack">${card.attack}</div>
                        <div class="card-hp">${card.currentHp || card.hp}</div>
                    </div>
                    ${!card.image ? `<div class="card-image-fallback">画像なし</div>` : ''}
                </div>
            `;
        } else if (card.type === CardType.MAGIC) {
            cardEl.innerHTML = `
                <div style="font-size:12px;color:#a0d911;">✦</div>
                <div class="card-cost" style="width:28px;height:28px;font-size:14px;">${card.cost}</div>
                <div class="card-name">${card.name}</div>
                <div class="card-image" style="height:80px;">
                    <span style="font-size:10px;">魔法</span>
                </div>
            `;
        }
        
        return cardEl;
    }
}
