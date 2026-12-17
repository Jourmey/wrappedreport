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
import * as fireflies from '../../vendor/pixelfx/src/fx/weather/fireflies.js';

window.PixelFX = {
  core: { createFrame, clearFrame, createFx, composite, backdrop, painterFor, hex, fit, mix, clamp, rand, WHITE },
  fx: {
    hitSpark, critHit, zapHit, cartoonPow, collectBurst, manaBurst, snowflakeBurst, healingBloom,
    lightningStrike, magicCircleCast, portal, frostNova, divineShield,
    bigExplosion, thunderclap, plasmaExplosion,
    eggHatch, confetti, fireworkBurst, fireworkRocket, levelUp, achievement,
    slime, wisp, butterfly, frog, jellyfish, fireflies,
  },
};
