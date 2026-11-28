// BUILD CRUISER — CUSTOM HUMAN CHARACTER V1
// Loads the local GLB character and preserves the five animation objects used by main.js.
// Required globals are supplied by core.js: T (THREE) and sc (scene).

'use strict';

const ch = new T.Group();
ch.name = 'player_character';
ch.position.set(0, 0, 2);
sc.add(ch);

const lL = new T.Group();
lL.name = 'left_leg_animation_pivot';
const lR = new T.Group();
lR.name = 'right_leg_animation_pivot';
const aL = new T.Group();
aL.name = 'left_arm_animation_pivot';
const aR = new T.Group();
aR.name = 'right_arm_animation_pivot';
ch.add(lL, lR, aL, aR);

const playerLoader = new T.GLTFLoader();
playerLoader.load(
  'assets/models/player/player.glb',
  gltf => {
    const modelRoot = gltf.scene;
    modelRoot.name = 'custom_human_model';
    ch.add(modelRoot);

    function connectAnimatedPart(sourceName, target) {
      const source = modelRoot.getObjectByName(sourceName);
      if (!source || !source.parent) {
        throw new Error('Trūksta veikėjo animacijos mazgo: ' + sourceName);
      }
      target.position.copy(source.position);
      target.quaternion.copy(source.quaternion);
      target.scale.copy(source.scale);
      while (source.children.length) target.add(source.children[0]);
      source.parent.remove(source);
    }

    try {
      connectAnimatedPart('left_leg_pivot', lL);
      connectAnimatedPart('right_leg_pivot', lR);
      connectAnimatedPart('left_arm_pivot', aL);
      connectAnimatedPart('right_arm_pivot', aR);
      ch.traverse(object => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
      console.info('Custom player GLB loaded');
    } catch (error) {
      console.error('Veikėjo modelio struktūros klaida:', error);
      const hint = document.getElementById('hint');
      if (hint) hint.textContent = 'Veikėjo modelio klaida. Patikrink assets/models/player/player.glb.';
    }
  },
  undefined,
  error => {
    console.error('Nepavyko įkelti veikėjo GLB:', error);
    const hint = document.getElementById('hint');
    if (hint) hint.textContent = 'Nepavyko įkelti veikėjo modelio. Patikrink assets/models/player/player.glb.';
  }
);
