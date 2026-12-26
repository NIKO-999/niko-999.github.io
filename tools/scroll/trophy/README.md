# The trophy room

An upright film for Reels and stories, in the race film's look: a black hall, the app's own 3D medals each under one light, and a doorway at the end that is exactly the phone.

1. `export.js` takes the medals out of the app whole. Not the koi (one person's, for good), not the owner's, and none of the Hidden ones: a film of those would give them away.
2. `room.py` is the hall and the walk down it (Blender).
3. `clip.js` films the app: `mine` presses Showcase to friends, `his` is a friend's phone where the medal turns up and the page is opened. A person shows three medals at most, so no line may say friends see every one.
4. `film.html` puts them together, and `PAGE=trophy D=<work folder> node ../race/film.js <out> 0 1` films it.

`screen.js`, `friend.js` and `still.js` make the still pictures.
