/**
 * Character Card Abilities Configuration
 * Defines trigger conditions and effect coefficients for character abilities
 */

const CHARACTER_ABILITIES = {
    triggers: {
        PLAY: {
            id: 'PLAY',
            name: 'このカードが場に出たとき',
            e: 1.0
        },
        FIELD_PRESENCE: {
            id: 'FIELD_PRESENCE',
            name: 'このカードが場にある限り',
            e: 1.5
        },
        TURN_START: {
            id: 'TURN_START',
            name: '自分のターンの開始時',
            e: 1.5
        },
        ATTACK: {
            id: 'ATTACK',
            name: 'このカードが攻撃するとき',
            e: 1.3
        },
        ATTACKED: {
            id: 'ATTACKED',
            name: 'このカードが攻撃を受けるとき',
            e: 1.1
        },
        DISCARD: {
            id: 'DISCARD',
            name: 'このカードが捨て札になったとき',
            e: 1.0
        }
    },
    effects: {
        DRAW: {
            id: 'DRAW',
            name: '山札からカードを x 枚手札に加える',
            a: 0.8,
            c: 0.2,
            allowOnlyWithTriggers: ['PLAY', 'ATTACKED', 'FIELD_PRESENCE', 'TURN_START', 'ATTACK', 'DISCARD']
        },
        ATTACK_BOOST: {
            id: 'ATTACK_BOOST',
            name: 'このカードの攻撃力を x 上げる',
            a: 0.8,
            c: 0.2,
            allowOnlyWithTriggers: ['PLAY', 'ATTACKED', 'FIELD_PRESENCE', 'TURN_START', 'ATTACK']
        },
        DAMAGE_REDUCTION: {
            id: 'DAMAGE_REDUCTION',
            name: 'このカードが相手のカードから受けるダメージを x 減らす',
            a: 0.4,
            c: 0.2,
            allowOnlyWithTriggers: ['ATTACKED']
        },
        HP_HEAL: {
            id: 'HP_HEAL',
            name: 'このカードの体力を x 回復する',
            a: 0.6,
            c: 0.4,
            allowOnlyWithTriggers: ['PLAY', 'ATTACKED', 'FIELD_PRESENCE', 'TURN_START', 'ATTACK']
        },
        HP_MAX_BOOST: {
            id: 'HP_MAX_BOOST',
            name: 'このカードの体力の最大値を x 上げる',
            a: 0.8,
            c: 0.6,
            allowOnlyWithTriggers: ['PLAY', 'ATTACKED', 'FIELD_PRESENCE', 'TURN_START', 'ATTACK']
        },
        COUNTER_DAMAGE: {
            id: 'COUNTER_DAMAGE',
            name: '攻撃してきた相手のカードに x ダメージ',
            a: 0.6,
            c: 0.4,
            allowOnlyWithTriggers: ['ATTACKED']
        },
        MANA_RESTORE: {
            id: 'MANA_RESTORE',
            name: 'マナを x 回復する',
            a: 0.4,
            c: 0.2,
            allowOnlyWithTriggers: ['PLAY', 'ATTACKED', 'FIELD_PRESENCE', 'TURN_START', 'ATTACK']
        },
        MANA_MAX_BOOST: {
            id: 'MANA_MAX_BOOST',
            name: 'マナの最大値を x 増やす',
            a: 0.5,
            c: 0.3,
            allowOnlyWithTriggers: ['PLAY', 'ATTACKED', 'FIELD_PRESENCE', 'TURN_START', 'ATTACK']
        },
        UNTAP: {
            id: 'UNTAP',
            name: '行動不能を解除する',
            a: 0.0,
            c: 1.0,
            x: 0,
            allowOnlyWithTriggers: ['PLAY']
        }
    }
};
