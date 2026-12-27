# Solva's best features

**Asked for "the best features"? Start here, before any other file.** These five, in this order. Everything else in the app comes beneath them.

The owner, 26 December 2026: "These are the golden standard. When I ask for show the best features, these are the best features right here ... these need to be animated and they need to have smooth transitions ... Everything else comes beneath these, because these are the eye catchers."

| | Feature | The one thing to show |
|---|---|---|
| 1 | **Training** | Logging a set |
| 2 | **Splits** | Describing your split, and Solva building it |
| 3 | **Cycle** | The coach adapts to your symptoms |
| 4 | **Progress** | Progressive overload |
| 5 | **Friends** | Seeing who is training now, and joining their workout |

**And always finish clean, into the icon.** That is not a feature and is never counted or shown as one. It is how everything ends, every time.

## How to use the list

- **All five, in this order**, unless the owner names fewer. Short of time, cut from the extras and never from these.
- **They get the most room.** Biggest, first, and each with a moment of its own. Medals, widgets, the Watch, themes, share photos, plans and the calendar are extras: after these, smaller, or left out.
- **In a video or on a website, every one of them moves.** A still picture of one of these is not finished. The movement is the feature being used, not decoration on top.
- **Every change from one to the next is smooth.** One thing turns into the next. No hard cut from frame to frame, and no screen fading over another: both were turned down.
- **Each has its own animation.** The same phone zooming in five times was turned down.
- **It is the real app**, filmed, never redrawn (`tools/ads/app.js` opens it over an invented record).

## The five

### 1. Training: logging a set
- **Show:** a finger ticks a set. The tick lights, the row settles, the rest timer starts, and a new best bursts.
- **It answers:** "What did I lift last time?" Last time's figures stand beside today's.
- **In the app:** the workout screen, `[aria-label="Log set 1"]`.
- The workout is called **Strength & Conditioning**, never Legs A, written whole.

### 2. Splits: describing it
- **Show:** the sentence being typed, then the week building itself, a day at a time.
- **The sentence is always:** push pull legs, 6 days a week, full growth.
- **In the app:** `aiPanel` (Describe your split) and `aiDays` (the days it draws). Already filmed by `tools/ads/describe.js`.

### 3. Cycle: the coach adapts, and symptoms
- **Show:** a symptom pressed, then what the coach changes because of it, the words and the weights. The change is the point: a symptom logged with nothing after it is half the feature.
- **The owner likes** the symptoms, with their icons, flying round the ring, and the one that is tapped coming to the front with its card.
- **In the app:** `lfCySay` (the advice), `lfCyWt` (the weights), `lfCyNext` (the next 7 days).
- Never a word about pads, tampons or seeing a doctor.

### 4. Progress: progressive overload
- **Show:** the weight going up from one session to the next, the coach saying what to try, and the line climbing.
- **In the app:** `lfAim` (what to lift next) and `lfTrendSheet` (Going up).
- Figures have to agree with each other: what the coach says to try is what gets lifted.

### 5. Friends: training now, and joining in
- **Show, in this order:**
  1. The Friends tab, with **Training now** beside a name.
  2. A tap on it, and their workout opens.
  3. **Train with Maya now** is pressed, and yours opens.
  4. A second phone joins, and you go set for set.
- **In the app:** `frLiveSheet`, `frJoin`, `lfTwChip`, `lfTwCall`.
- Each phone wears its owner's colour, the one they have on the ring. Days lit under a name match the ring's count.

![Training with a friend, and the phones becoming the icon](best-features-friends.webp)

How the owner wanted the two phones, after several tries:
- Side by side, never one in front of the other, leaning as opposites, like a mirror.
- A tap makes the phone swing back and settle, with its colour glowing behind it. Not a buzz.
- A ticked set shoots across as a ball of light, and the other phone wakes as it lands.
- One set each is enough.

## Always: a clean finish into the icon

Not a feature. A rule, with no exceptions: whatever was shown, and however many of the five, it finishes this way.

- What is on the screen **becomes** the icon while it shrinks inwards, in one move. Not a big icon that then shrinks, and not a cut to a logo.
- The mark is two leaning plates joined by a bar, so two phones leaning as opposites turn into the plates, the bar grows between them, and the orange tile comes in behind.
- About two seconds. Then Solva slides out from behind the icon with its soft glow, dead centre.
- `tools/ads/to-icon.py` is how it was done.
- "Download today" only if it is asked for.

## The look

Black with orange behind it, never a page filled with orange. The words are the website's: white, then the app's colour, short, at the top. Calm enough to read, about two seconds a line. No empty beat between one thing and the next.

Then read, for how it is made:
- `docs/WEBSITES-GOLD-STANDARD.md` for any website or video
- `docs/IPHONE-GOLD-STANDARD.md` for any phone in it

## Changing this list

Only the owner changes what is on it, or the order.
