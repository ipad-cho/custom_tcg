/**
 * Magic Card Effects Configuration
 * Defines effect ranges and coefficients for magic card abilities
 */

const MAGIC_EFFECTS = {
    scopes: {
        SELF: {
            id: 'SELF',
            name: '自分',
            e: 1.0,
            target: 'player'
        },
        OPPONENT: {
            id: 'OPPONENT',
            name: '相手',
            e: -1.0,
            target: 'player'
        },
        OWN_CARD_SELECT: {
            id: 'OWN_CARD_SELECT',
            name: '自分の場の選んだカード1枚',
            e: 1.0,
            target: 'card'
        },
        OPPONENT_CARD_SELECT: {
            id: 'OPPONENT_CARD_SELECT',
            name: '相手の場の選んだカード1枚',
            e: -1.0,
            target: 'card'
        },
        OWN_ALL_CARDS: {
            id: 'OWN_ALL_CARDS',
            name: '自分の場のすべてのカード',
            e: 2.0,
            target: 'card'
        },
        OPPONENT_ALL_CARDS: {
            id: 'OPPONENT_ALL_CARDS',
            name: '相手の場のすべてのカード',
            e: -2.0,
            target: 'card'
        }
    },
    playerEffects: {
        DRAW: {
            id: 'DRAW',
            name: '山札から x 枚手札に加える',
            a: 0.8,
            c: 0.2,
            scope: 'player'
        },
        MILL_DECK: {
            id: 'MILL_DECK',
            name: '山札から x 枚捨てる',
            a: -1.0,
            c: -0.2,
            scope: 'player'
        },
        DISCARD_SELECT: {
            id: 'DISCARD_SELECT',
            name: '手札から x 枚を選んで捨てる',
            a: -0.8,
            c: -0.2,
            scope: 'player'
        },
        RETURN_TO_DECK_SELECT: {
            id: 'RETURN_TO_DECK_SELECT',
            name: '手札から x 枚を選んで山札に戻す',
            a: -0.3,
            c: -0.2,
            scope: 'player'
        },
        DISCARD_RANDOM: {
            id: 'DISCARD_RANDOM',
            name: '手札から x 枚をランダムで捨てる',
            a: -1.0,
            c: -0.2,
            scope: 'player'
        },
        RETURN_TO_DECK_RANDOM: {
            id: 'RETURN_TO_DECK_RANDOM',
            name: '手札から x 枚をランダムで山札に戻す',
            a: -0.3,
            c: -0.2,
            scope: 'player'
        },
        FIELD_TO_DISCARD_SELECT: {
            id: 'FIELD_TO_DISCARD_SELECT',
            name: '場から x 枚を選んで捨てる',
            a: -0.8,
            c: -0.2,
            scope: 'player'
        },
        FIELD_TO_HAND_SELECT: {
            id: 'FIELD_TO_HAND_SELECT',
            name: '場から x 枚を選んで手札に戻す',
            a: -0.3,
            c: -0.2,
            scope: 'player'
        },
        FIELD_TO_DECK_SELECT: {
            id: 'FIELD_TO_DECK_SELECT',
            name: '場から x 枚を選んで山札に戻す',
            a: -0.5,
            c: -0.2,
            scope: 'player'
        },
        FIELD_TO_DISCARD_RANDOM: {
            id: 'FIELD_TO_DISCARD_RANDOM',
            name: '場から x 枚をランダムで捨てる',
            a: -1.2,
            c: -0.2,
            scope: 'player'
        },
        FIELD_TO_HAND_RANDOM: {
            id: 'FIELD_TO_HAND_RANDOM',
            name: '場から x 枚をランダムで手札に戻す',
            a: -0.5,
            c: -0.2,
            scope: 'player'
        },
        FIELD_TO_DECK_RANDOM: {
            id: 'FIELD_TO_DECK_RANDOM',
            name: '場から x 枚をランダムで山札に戻す',
            a: -0.8,
            c: -0.2,
            scope: 'player'
        },
        GRAVEYARD_TO_HAND_SELECT: {
            id: 'GRAVEYARD_TO_HAND_SELECT',
            name: '捨て札から x 枚を選んで手札に戻す',
            a: 1.5,
            c: 0.2,
            scope: 'player'
        },
        GRAVEYARD_TO_DECK_SELECT: {
            id: 'GRAVEYARD_TO_DECK_SELECT',
            name: '捨て札から x 枚を選んで山札に戻す',
            a: 0.8,
            c: 0.2,
            scope: 'player'
        },
        GRAVEYARD_TO_HAND_RANDOM: {
            id: 'GRAVEYARD_TO_HAND_RANDOM',
            name: '捨て札から x 枚をランダムで手札に戻す',
            a: 1.0,
            c: 0.2,
            scope: 'player'
        },
        GRAVEYARD_TO_DECK_RANDOM: {
            id: 'GRAVEYARD_TO_DECK_RANDOM',
            name: '捨て札から x 枚をランダムで山札に戻す',
            a: 0.5,
            c: 0.2,
            scope: 'player'
        },
        HAND_TO_FIELD: {
            id: 'HAND_TO_FIELD',
            name: '手札から選んで x 枚のキャラクターを場に出す',
            a: 2.0,
            c: 1.0,
            scope: 'player'
        },
        DECK_TO_FIELD: {
            id: 'DECK_TO_FIELD',
            name: '山札からランダムで x 枚のキャラクターを場に出す',
            a: 1.5,
            c: 1.0,
            scope: 'player'
        },
        MANA_RESTORE: {
            id: 'MANA_RESTORE',
            name: 'マナを x 回復する',
            a: 0.4,
            c: 0.2,
            scope: 'player'
        },
        MANA_MAX_BOOST: {
            id: 'MANA_MAX_BOOST',
            name: 'マナの最大値を x 増やす',
            a: 0.5,
            c: 0.3,
            scope: 'player'
        },
        MANA_LOSE: {
            id: 'MANA_LOSE',
            name: 'マナを x 減らす',
            a: -0.4,
            c: 0.2,
            scope: 'player'
        }
    },
    cardEffects: {
        ATTACK_BOOST: {
            id: 'ATTACK_BOOST',
            name: '攻撃力を x 上げる',
            a: 0.8,
            c: 0.2,
            scope: 'card'
        },
        ATTACK_REDUCE: {
            id: 'ATTACK_REDUCE',
            name: '攻撃力を x 下げる',
            a: -0.8,
            c: -0.2,
            scope: 'card'
        },
        DAMAGE_SHIELD: {
            id: 'DAMAGE_SHIELD',
            name: '次の自分のターンまで、相手から受けるダメージを x 減らす',
            a: 0.4,
            c: 0.2,
            scope: 'card'
        },
        HP_HEAL: {
            id: 'HP_HEAL',
            name: '体力を x 回復する',
            a: 0.6,
            c: 0.4,
            scope: 'card'
        },
        HP_MAX_BOOST: {
            id: 'HP_MAX_BOOST',
            name: '体力の最大値を x 上げる',
            a: 0.8,
            c: 0.6,
            scope: 'card'
        },
        DAMAGE: {
            id: 'DAMAGE',
            name: 'ダメージを x 受ける',
            a: -0.6,
            c: -0.4,
            scope: 'card'
        },
        UNTAP: {
            id: 'UNTAP',
            name: '行動不能を解除する',
            a: 0.0,
            c: 2.0,
            x: 0,
            scope: 'card'
        }
    }
};
