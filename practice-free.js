// Solutions everyone can read: questions 1 to 3. Each step: t title, b words, e lines of math [what, how, result].
export const solutions={
1:{s:[
{t:'Look at the wall',b:'The wall is the only thing holding the bar, so it pushes up with the full load and also twists back to stop the bar from rotating.',e:[['Force at the wall','equal to the load','500 N'],['Moment at the wall','500 N × 1.2 m','600 N·m']]},
{t:'Draw the shear force',b:'Nothing else touches the bar between the wall and the load. The shear force stays flat at 500 N the whole way.'},
{t:'Draw the bending moment',b:'The moment is the load times the distance to it. It is zero at the free end and grows in a straight line to 600 N·m at the wall. With the usual sign rule it is drawn negative, because the bar bends down.',e:[['At distance x from the wall','M = −500 (1.2 − x)','−600 N·m at x = 0']]},
{t:'Turn the moment into stress',b:'The highest stress is at the wall, on the top and bottom faces. The top is pulled and the bottom is squeezed. The middle of the bar has no bending stress at all.',e:[['Second moment of area','I = b h³ / 12 = 20 × 40³ / 12','106,667 mm⁴'],['Stress','σ = M c / I = 600,000 × 20 / 106,667','112.5 MPa']]}],
say:'“It fails at the wall, on the top face. The moment grows with distance from the load, so it peaks at the wall, and bending stress peaks at the outer surface.”',
next:'What if you turn the bar on its side? It is now 40 wide and 20 tall, so the stress doubles to 225 MPa and it bends four times as much.'},
2:{s:[
{t:'Find the two support forces',b:'Take moments about the left support so its force drops out.',e:[['Right support','900 × 0.5 / 2.0','225 N'],['Left support','900 − 225','675 N']]},
{t:'Draw the shear force',b:'Start at the left and go up by 675. At the load, drop by 900 to −225. At the right support, come back up to zero. If it does not end at zero, something is wrong.'},
{t:'Draw the bending moment',b:'The moment is the area under the shear diagram. It climbs in a straight line to the load, then comes back down to zero.',e:[['From the left','675 N × 0.5 m','337.5 N·m'],['Check from the right','225 N × 1.5 m','337.5 N·m']]},
{t:'Say where and why',b:'The peak is right under the load, where the shear force crosses zero. The nearer support carries more of the load.'}],
say:'“The left support takes 675 newtons and the right takes 225. The moment peaks under the load, at 337.5 newton meters, because that is where the shear crosses zero.”',
next:'Where would you put the load to make the moment as big as possible? In the middle. It becomes PL/4 = 450 N·m.'},
3:{s:[
{t:'Find the two support forces',b:'Replace the even load with one 8 kN force at its middle, 2.0 m from the left. Take moments about the left support.',e:[['Right support','8 × 2.0 / 3.0','5.33 kN'],['Left support','8 − 5.33','2.67 kN']]},
{t:'Draw the shear force',b:'It starts at +2.67 and slopes down by 2 kN for every meter. It crosses zero, keeps falling, jumps up by 5.33 at the right support, then slopes to zero at the free end.',e:[['Crosses zero at','2.67 / 2.0','1.33 m from the left']]},
{t:'Draw the bending moment',b:'The peak is where the shear is zero. Check the right support too, because the hanging end bends the beam the other way there.',e:[['At 1.33 m','2.67² / (2 × 2.0)','+1.78 kN·m'],['At the right support','−2.0 × 1.0² / 2','−1.00 kN·m']]},
{t:'Compare the two peaks',b:'1.78 is bigger than 1.00, so the beam is worst at 1.33 m from the left. Between the supports the bottom is pulled. Over the right support the top is pulled. That matters if the material is weaker in tension.'}],
say:'“I find the reactions, then look for zero shear. That is 1.33 meters from the left, with 1.78 kilonewton meters. I also check the support, where the overhang gives minus 1.”',
next:'How long would the hanging part have to be to make the two peaks equal? About 1.24 m, which is 0.414 of the span.'}};
