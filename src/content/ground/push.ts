// Push (docs/plans/redesign/03-boughs/03-push.md).

import { type BoughData, build, passive, skill, small } from './tree.ts';

export const PUSH: BoughData = {
  id: 'push',
  name: 'Push',
  steps: [
    skill('shove', 'Shove', 'Push the enemy in front of you 3 tiles. Crashing into something or someone hurts both: 10.'),
    [small('further', 'Further', 'Shove pushes 1 more tile.'), small('harder', 'Harder', 'Crashes deal 4 more.')],
    skill('ram', 'Shoulder Ram', 'Push all three enemies in front of you 4 tiles.'),
    small('lowCentre', 'Low Centre', 'You are pushed 1 tile less.'),
    passive('bruise', 'Bruise', 'Whoever crashes is Vulnerable.'),
    [small('runUp', 'Run-up', 'After a walk in a straight line, Ram pushes 2 more.'), small('planted', 'Planted', 'After a turn without walking, crashes deal 6 more.')],
    small('followDust', 'Follow the Dust', 'After a Ram you may take one step for free.'),
    skill('breakShot', 'Break Shot', 'Push all three 7 tiles. They bounce off walls and rocks and roll on.'),
    small('ironShoulder', 'Iron Shoulder', 'Enemies you rammed this turn deal 4 less to you.'),
    small('edgeWork', 'Edge Work', 'Crashing into the edge of the board deals 5 more.'),
  ],
  halves: [
    {
      name: 'Chain',
      steps: [
        passive('knockOn', 'Knock-on', 'An enemy that is crashed into moves 1 tile the same way.'),
        small('clatter', 'Clatter', 'Each crash after the first in one action deals 3 more.'),
        small('loud', 'Loud', 'Enemies next to a crash are Weak for a turn.'),
      ],
      lines: [
        {
          id: 'billiards',
          name: 'Billiards',
          steps: [
            skill('followThrough', 'Follow Through', 'Rush to an enemy you pushed this turn or last that is 2 or more tiles away. Push it 2 and take its tile.'),
            build('billiards', 'Billiards', 'An enemy that is crashed into flies on 3 tiles.'),
            small('sidePocket', 'Side Pocket', 'Enemies killed by a crash give the next crash 5 more.'),
            skill('cueBall', 'Cue Ball', 'Follow Through pushes 4, in the direction you choose.'),
            [small('smoothCloth', 'Smooth Cloth', 'Bounces don’t cost distance.'), small('cushion', 'Cushion', 'Each bounce adds 4 to the next crash.')],
            build('billiards2', 'Billiards II', 'An enemy that is crashed into flies on with all the distance that was left.'),
            small('chalk', 'Chalk', 'A Break Shot that hits only one enemy is ready a turn sooner.'),
            skill('runTheTable', 'Run the Table', 'If the enemy you pushed dies, use it again at once.'),
            build('billiards3', 'Billiards III', 'Each crash in the chain deals 5 more than the one before.'),
          ],
        },
        {
          id: 'avalanche',
          name: 'Avalanche',
          steps: [
            skill('roll', 'Roll', 'Push one enemy 5 tiles. The first enemy it touches rolls along with it.'),
            build('avalanche', 'Avalanche', 'When the ball stops, everyone in it takes 5 for each enemy in it.'),
            small('gatheringSpeed', 'Gathering Speed', 'A ball of two or more goes 1 tile further for each one in it.'),
            skill('snowball', 'Snowball', 'Everyone it touches rolls along.'),
            [small('hardPacked', 'Hard Packed', 'The ball deals 4 more for each one in it when it stops.'), small('wetSnow', 'Wet Snow', 'Those in the ball are Chilled when it stops.')],
            build('avalanche2', 'Avalanche II', 'The ball doesn’t stop at a wall: it turns and comes back once.'),
            small('steamroll', 'Steamroll', 'Rolling over your knives, mines or fire sets them off on the whole ball.'),
            skill('landslide', 'Landslide', 'The ball stays together for a turn, and you may push it once more for free.'),
            build('avalanche3', 'Avalanche III', 'The ball turns at every wall for as long as it keeps picking someone up.'),
          ],
        },
      ],
    },
    {
      name: 'Charge',
      steps: [
        passive('weight', 'Weight', 'You can walk through enemies you could push; they are moved 1 aside.'),
        small('longLegs', 'Long Legs', 'Mobility +1 when you walk in a straight line.'),
        small('footing', 'Footing', 'Enemies you moved aside take 5.'),
      ],
      lines: [
        {
          id: 'siege',
          name: 'Siege Juggernaut',
          steps: [
            skill('trample', 'Trample', 'Enemies you walk through take 8 and are pushed 2 aside.'),
            build('siege', 'Siege Juggernaut', 'After a walk that hit three or more, gain 10 Block.'),
            small('neverLookBack', 'Never Look Back', 'Take 4 less damage on a turn you walked your full Mobility.'),
            skill('stampede', 'Stampede', 'Trample pushes 3, and the walk goes on 1 tile for each enemy you hit.'),
            [small('straightLine', 'Straight Line', 'Each enemy in a row deals 3 more than the last.'), small('wheel', 'Wheel', 'You may turn once without losing the bonus.')],
            build('siege2', 'Siege Juggernaut II', 'After a walk that hit three or more, you may attack too.'),
            small('bigBoots', 'Big Boots', 'Trample breaks rocks and walls.'),
            skill('rampage', 'Rampage', 'Trample also hits everyone next to your path.'),
            build('siege3', 'Siege Juggernaut III', 'If your walk killed someone, walk again.'),
          ],
        },
        {
          id: 'quake',
          name: 'Earthquake',
          steps: [
            skill('stomp', 'Stomp', 'Hit everyone next to you for 12. It passes on to anyone touching them, for 4 less each step.'),
            build('quake', 'Earthquake', 'An enemy touched by the shock from two sides takes half as much again.'),
            small('cracks', 'Cracks', 'Tiles where the shock ended slow enemies: Mobility 1 for a turn.'),
            skill('faultLine', 'Fault Line', 'The shock no longer weakens as it passes on.'),
            [small('aftershock', 'Aftershock', 'The first enemy hit is hit again at the end of the turn for 8.'), small('uplift', 'Uplift', 'Enemies hit are pushed 1 away from you.')],
            build('quake2', 'Earthquake II', 'From two sides it takes the shock twice, from three sides three times.'),
            small('pullTogether', 'Pull Together', 'After a Stomp, enemies hit move 1 tile toward each other.'),
            skill('epicentre', 'Epicentre', 'The shock may start from any tile within 3, not only from you.'),
            build('quake3', 'Earthquake III', 'An enemy that dies of the shock starts a new one where it fell.'),
          ],
        },
      ],
    },
  ],
};
