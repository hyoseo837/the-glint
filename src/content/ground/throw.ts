// Throw (docs/plans/redesign/03-boughs/13-throw.md).

import { type BoughData, build, passive, skill, small } from './tree.ts';

export const THROW: BoughData = {
  id: 'throw',
  name: 'Throw',
  steps: [
    skill('knife', 'Throwing Knife', 'Throw a knife up to 5 tiles: 8. It stays there or in the enemy. You have two; walk over one to pick it up.'),
    [small('heavyKnife', 'Heavy Knife', '3 more damage.'), small('lightKnife', 'Light Knife', '2 tiles further.')],
    skill('twin', 'Twin Knives', 'Throw two a turn. You have three.'),
    small('whistle', 'Whistle', 'A knife next to you comes back to your hand.'),
    passive('inBack', 'In the Back', 'Knives and basic attacks from behind deal half as much again.'),
    [small('barbed', 'Barbed', 'Pulling a knife out of an enemy deals 5.'), small('balanced', 'Balanced', 'A knife that kills flies on to the next one within 3.')],
    small('longSleeves', 'Long Sleeves', 'One more knife.'),
    skill('fan', 'Knife Fan', 'Throw three at once, at up to three enemies. You have five.'),
    small('dodge', 'Dodge', 'Picking up a knife gives 3 Block.'),
    small('prepared', 'Prepared', 'Fights start with one knife stuck in the nearest enemy.'),
  ],
  halves: [
    {
      name: 'Points',
      steps: [
        passive('pinnedShadow', 'Pinned Shadow', 'An enemy with a knife in it has Mobility -1.'),
        small('deepCut', 'Deep Cut', 'Each knife in an enemy makes the next one deal 2 more.'),
        small('recall', 'Recall', 'End your turn without attacking: knives on the ground come back.'),
      ],
      lines: [
        {
          id: 'needle',
          name: 'Shadow Needle',
          steps: [
            skill('blink', 'Blink', 'Appear next to one of your knives and pick it up.'),
            build('needle', 'Shadow Needle', 'If you kill on the turn you blinked, Blink is ready a turn sooner.'),
            small('cutThread', 'Cut the Thread', 'Leaving a place next to an enemy cuts it for 5.'),
            skill('homecoming', 'Homecoming', 'When you arrive, all your other knives fly to you and cut whoever is on the way for 9.'),
            [small('behindYou', 'Behind You', 'Appear behind an enemy that has a knife in it.'), small('readyHand', 'Ready Hand', 'Blink is ready a turn sooner.')],
            build('needle2', 'Shadow Needle II', 'A knife that kills makes Blink ready again.'),
            small('sharpArrival', 'Sharp Arrival', 'Your first attack after a Blink deals 5 more.'),
            skill('thereAndBack', 'There and Back', 'After flying to you, the knives fly back to where they were and cut again.'),
            build('needle3', 'Shadow Needle III', 'Once a turn, when you would be hit, Blink away for free.'),
          ],
        },
        {
          id: 'stings',
          name: 'Thousand Stings',
          steps: [
            skill('pincushion', 'Pincushion', 'Knives in the same enemy no longer have a limit, and each makes it bleed for 1.'),
            build('stings', 'Thousand Stings', 'Each knife after the third in the same enemy goes in for double.'),
            small('morePins', 'More Pins', 'Two more knives.'),
            skill('rip', 'Rip', 'Pull every knife out at once: 7 each, and they come back to you.'),
            [small('twist', 'Twist', 'Your basic attack pushes every knife in deeper: 2 each.'), small('rust', 'Rust', 'Each knife in an enemy lowers the damage it deals by 1.')],
            build('stings2', 'Thousand Stings II', 'Rip also deals double for each knife after the third.'),
            small('cleanPull', 'Clean Pull', 'A Rip that kills makes the knives fly on to the nearest enemy.'),
            skill('redRain', 'Red Rain', 'On the way back, each knife cuts everyone it passes for 7.'),
            build('stings3', 'Thousand Stings III', 'Rip pulls the enemy along to you, and whoever is in the way gets half the knives.'),
          ],
        },
      ],
    },
    {
      name: 'Turns',
      steps: [
        passive('goodArm', 'Good Arm', 'What you throw can be caught: standing where it lands gives it back at once.'),
        small('curve', 'Curve', 'You may throw around one corner.'),
        small('showman', 'Showman', 'A throw that hits two enemies deals 3 more.'),
      ],
      lines: [
        {
          id: 'trickster',
          name: 'Gilded Trickster',
          steps: [
            skill('coin', 'Coin', 'Toss a coin to a tile within 4. Hit it with a throw or shot and the shot jumps to the nearest enemy for double.'),
            build('gilded', 'Gilded Trickster', 'Throw real gold if you like: each piece adds 1 damage, up to 10.'),
            small('spareChange', 'Spare Change', 'Two coins.'),
            skill('doubleOrNothing', 'Double or Nothing', 'A shot can go from coin to coin, doubling each time.'),
            [small('heads', 'Heads', 'A coin shot always counts as from behind.'), small('tails', 'Tails', 'A coin shot Dazes.')],
            build('gilded2', 'Gilded Trickster II', 'Up to 30, and you get it back if the shot kills.'),
            small('tip', 'Tip', 'Coins that weren’t hit come back.'),
            skill('allIn', 'All In', 'A shot that touched three coins or more hits everyone within 2 of its target.'),
            build('gilded3', 'Gilded Trickster III', 'A gold shot that kills flies on to the nearest enemy with the same gold.'),
          ],
        },
        {
          id: 'moon',
          name: 'Returning Moon',
          steps: [
            skill('moonBlade', 'Moon Blade', 'Throw a curved blade: it cuts whoever is on its way out for 10, and comes back next turn to where you threw it from.'),
            build('moon', 'Returning Moon', 'Every catch in a row makes it deal 3 more, until you miss.'),
            small('brightEdge', 'Bright Edge', 'It cuts on the way back too.'),
            skill('catch', 'Catch', 'Catch it on its way back and throw it again without ending your turn.'),
            [small('wideOrbit', 'Wide Orbit', 'It goes out 2 tiles further.'), small('lowOrbit', 'Low Orbit', 'It may circle around you instead.')],
            build('moon2', 'Returning Moon II', 'Every catch in a row also makes it 1 tile wider.'),
            small('moonlight', 'Moonlight', 'Its path is shown, and enemies on it are Weak.'),
            skill('juggler', 'Juggler', 'You may walk 2 tiles to catch it.'),
            build('moon3', 'Returning Moon III', 'After five catches in a row, it cuts everyone inside its circle, not only on its path.'),
          ],
        },
      ],
    },
  ],
};
