/* pixelfx 浏览器打包入口（esbuild --bundle --format=iife → pixelfx.bundle.js）
   只引入年度养成计划用到的特效，避免整库打包。 */
import {
  createFrame, clearFrame, createFx, composite, backdrop, painterFor,
  hex, fit, mix, clamp, rand, WHITE,
} from '../../vendor/pixelfx/src/core/index.js';

import * as hitSpark from '../../vendor/pixelfx/src/fx/impacts/hit-spark.js';
import * as critHit from '../../vendor/pixelfx/src/fx/impacts/crit-hit.js';
import * as zapHit from '../../vendor/pixelfx/src/fx/lightning/zap-hit.js';
import * as cartoonPow from '../../vendor/pixelfx/src/fx/explosions/cartoon-pow.js';
import * as collectBurst from '../../vendor/pixelfx/src/fx/pickups/collect-burst.js';
import * as manaBurst from '../../vendor/pixelfx/src/fx/arcane/mana-burst.js';
import * as snowflakeBurst from '../../vendor/pixelfx/src/fx/ice/snowflake-burst.js';
import * as healingBloom from '../../vendor/pixelfx/src/fx/nature/healing-bloom.js';

import * as lightningStrike from '../../vendor/pixelfx/src/fx/lightning/lightning-strike.js';
import * as magicCircleCast from '../../vendor/pixelfx/src/fx/arcane/magic-circle-cast.js';
import * as portal from '../../vendor/pixelfx/src/fx/arcane/portal.js';
import * as frostNova from '../../vendor/pixelfx/src/fx/ice/frost-nova.js';
import * as divineShield from '../../vendor/pixelfx/src/fx/holy/divine-shield.js';
import * as bigExplosion from '../../vendor/pixelfx/src/fx/explosions/big-explosion.js';
import * as thunderclap from '../../vendor/pixelfx/src/fx/lightning/thunderclap.js';
import * as plasmaExplosion from '../../vendor/pixelfx/src/fx/explosions/plasma-explosion.js';

import * as eggHatch from '../../vendor/pixelfx/src/fx/spawn/egg-hatch.js';
import * as confetti from '../../vendor/pixelfx/src/fx/ui/confetti.js';
import * as fireworkBurst from '../../vendor/pixelfx/src/fx/explosions/firework-burst.js';
import * as fireworkRocket from '../../vendor/pixelfx/src/fx/explosions/firework-rocket.js';
import * as levelUp from '../../vendor/pixelfx/src/fx/ui/level-up.js';
import * as achievement from '../../vendor/pixelfx/src/fx/ui/achievement.js';

import * as slime from '../../vendor/pixelfx/src/fx/critters/slime.js';
import * as wisp from '../../vendor/pixelfx/src/fx/critters/wisp.js';
import * as butterfly from '../../vendor/pixelfx/src/fx/critters/butterfly.js';
import * as frog from '../../vendor/pixelfx/src/fx/critters/frog.js';
import * as jellyfish from '../../vendor/pixelfx/src/fx/critters/jellyfish.js';
import * as bat from '../../vendor/pixelfx/src/fx/critters/bat.js';
import * as bird from '../../vendor/pixelfx/src/fx/critters/bird.js';
import * as eyeball from '../../vendor/pixelfx/src/fx/critters/eyeball.js';
import * as fishSchool from '../../vendor/pixelfx/src/fx/critters/fish-school.js';
import * as flyingSkull from '../../vendor/pixelfx/src/fx/critters/flying-skull.js';
import * as ghost from '../../vendor/pixelfx/src/fx/critters/ghost.js';
import * as snake from '../../vendor/pixelfx/src/fx/critters/snake.js';
import * as mushroom from '../../vendor/pixelfx/src/fx/critters/mushroom.js';
import * as spider from '../../vendor/pixelfx/src/fx/critters/spider.js';
import * as crab from '../../vendor/pixelfx/src/fx/critters/crab.js';
import * as turtle from '../../vendor/pixelfx/src/fx/critters/turtle.js';
import * as penguin from '../../vendor/pixelfx/src/fx/critters/penguin.js';
import * as fox from '../../vendor/pixelfx/src/fx/critters/fox.js';
import * as octopus from '../../vendor/pixelfx/src/fx/critters/octopus.js';
import * as pufferfish from '../../vendor/pixelfx/src/fx/critters/pufferfish.js';
import * as anglerfish from '../../vendor/pixelfx/src/fx/critters/anglerfish.js';
import * as axolotl from '../../vendor/pixelfx/src/fx/critters/axolotl.js';
import * as manta from '../../vendor/pixelfx/src/fx/critters/manta.js';
import * as seal from '../../vendor/pixelfx/src/fx/critters/seal.js';
import * as whale from '../../vendor/pixelfx/src/fx/critters/whale.js';
import * as owl from '../../vendor/pixelfx/src/fx/critters/owl.js';
import * as chameleon from '../../vendor/pixelfx/src/fx/critters/chameleon.js';
import * as bee from '../../vendor/pixelfx/src/fx/critters/bee.js';
import * as rabbit from '../../vendor/pixelfx/src/fx/critters/rabbit.js';
import * as dragon from '../../vendor/pixelfx/src/fx/critters/dragon.js';
import * as panda from '../../vendor/pixelfx/src/fx/critters/panda.js';
import * as hedgehog from '../../vendor/pixelfx/src/fx/critters/hedgehog.js';
import * as snail from '../../vendor/pixelfx/src/fx/critters/snail.js';
import * as ladybug from '../../vendor/pixelfx/src/fx/critters/ladybug.js';
import * as cactus from '../../vendor/pixelfx/src/fx/critters/cactus.js';
import * as robot from '../../vendor/pixelfx/src/fx/critters/robot.js';
import * as ember from '../../vendor/pixelfx/src/fx/critters/ember.js';
import * as frost from '../../vendor/pixelfx/src/fx/critters/frost.js';
import * as star from '../../vendor/pixelfx/src/fx/critters/star.js';
import * as fireflies from '../../vendor/pixelfx/src/fx/weather/fireflies.js';

window.PixelFX = {
  core: { createFrame, clearFrame, createFx, composite, backdrop, painterFor, hex, fit, mix, clamp, rand, WHITE },
  fx: {
    hitSpark, critHit, zapHit, cartoonPow, collectBurst, manaBurst, snowflakeBurst, healingBloom,
    lightningStrike, magicCircleCast, portal, frostNova, divineShield,
    bigExplosion, thunderclap, plasmaExplosion,
    eggHatch, confetti, fireworkBurst, fireworkRocket, levelUp, achievement,
    slime, wisp, butterfly, frog, jellyfish,
    bat, bird, eyeball, fishSchool, flyingSkull, ghost, snake,
    mushroom, spider, crab, turtle, penguin, fox,
    octopus, pufferfish, anglerfish, axolotl, manta, seal, whale,
    owl, chameleon, bee, rabbit, dragon, panda, hedgehog, snail,
    ladybug, cactus, robot, ember, frost, star,
    fireflies,
  },
};
