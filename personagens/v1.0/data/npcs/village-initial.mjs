import {DEFAULT_STATE} from '../../palette.mjs';

// Visual presets only. Game identity, schedules and relationships stay in their own data.
const appearance = options => Object.freeze({
 ...DEFAULT_STATE, race: 'human', body: 'female', scarf: false,
 beard: 'none', accessory: 'none', ...options,
});

export const villageNpcPresets = Object.freeze({
 'dona-cora': Object.freeze({
  name: 'Dona Cora',
  appearance: appearance({skin: 1, hair: 'braid', hairColor: 4, shirt: 3, pants: 1, outfit: 'apron'}),
 }),
 helena: Object.freeze({
  name: 'Helena',
  appearance: appearance({skin: 2, hair: 'swept', hairColor: 1, shirt: 0, pants: 0, outfit: 'shirt', scarf: true}),
 }),
});
