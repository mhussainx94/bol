# Testing Bol with people

User-centred design means watching real people use Bol, then changing it. Aim for **3 to 5 sessions** of about 20 minutes each.

## Who to test with

1. **Target users**, if the Disability & Accessibility Club, a special-education school or a rehabilitation centre can arrange it, with a caregiver or teacher present.
2. **Caregivers, teachers or nurses**: they know what users need to say.
3. **Classmates as stand-ins**: ask them to keep their hands still and not speak. Say clearly in the report that they are stand-ins, not target users.

## Before each session

- Explain Bol in one minute and say they can stop at any time.
- Ask before recording anything. Never record a participant's face without written permission. Bol itself does not record video.
- Write a code (P1, P2…) instead of names.
- Settings: Edge browser, Urdu voice, face control on, calibrated for this person.

## Tasks

| # | Task (read it aloud) | Success when |
|---|---|---|
| T1 | "Using touch, tell me you need water." | "I need water" is spoken |
| T2 | "Using only the Space key, ask for your mother." | "Call my mother" is spoken |
| T3 | "Now, with only your face, tell me you are in pain." | "I am in pain" is spoken |
| T4 | "I'll ask three questions. Answer with your face." Ask: "Are you comfortable?", "Do you want water?", "Is the light too bright?" | 3 answers match what they meant |
| T5 | "Call for help." | The alarm sounds |

For each task, record: **success** (yes / partly / no), **time** in seconds, **wrong choices**, and **false presses** (meter flashes the person did not intend).

## System Usability Scale (SUS)

After the tasks, ask the person to rate each statement from 1 (strongly disagree) to 5 (strongly agree). If needed, read the statements aloud and explain them in Urdu.

1. I think that I would like to use Bol frequently.
2. I found Bol unnecessarily complex.
3. I thought Bol was easy to use.
4. I think that I would need the support of a technical person to be able to use Bol.
5. I found the various functions in Bol were well integrated.
6. I thought there was too much inconsistency in Bol.
7. I would imagine that most people would learn to use Bol very quickly.
8. I found Bol very cumbersome to use.
9. I felt very confident using Bol.
10. I needed to learn a lot of things before I could get going with Bol.

**Score:** for odd items, take (answer − 1); for even items, take (5 − answer). Add them all and multiply by 2.5, which gives a score from 0 to 100. A score of 68 is commonly treated as average.

## Questions at the end

- What was hardest?
- What phrase was missing?
- Would you (or the person you care for) use this? Where?

## Results

| Participant | Type | T1 s | T2 s | T3 s | T4 correct | T5 | False presses/min | SUS | Best quote |
|---|---|---|---|---|---|---|---|---|---|
| P1 | | | | | /3 | | | | |
| P2 | | | | | /3 | | | | |
| P3 | | | | | /3 | | | | |

**Top 3 problems found** (fix these in [T04](../.ai/tasks/T04-usability-fixes.md)):

1.
2.
3.

## Technical checks for face control (step 5 of the plan)

At each condition, ask for 10 deliberate eyebrow raises and count how many register. Then sit still for 1 minute and count false presses.

| Condition | Face found? | Raises registered /10 | False presses in 1 min | Notes |
|---|---|---|---|---|
| Normal room light, 60 cm | | | | |
| Dim light | | | | |
| Window behind the person | | | | |
| Wearing glasses | | | | |
| 1 metre away | | | | |
| Head turned slightly | | | | |
| Phone camera instead of laptop | | | | |

## Automated tests

`npm test` runs 11 browser tests: page load, unique phrase ids, touch, Space-key scanning, Yes/No with two and one gestures, Most used, saved settings, the gesture detector logic, no sideways scrolling on a phone, and offline mode.
