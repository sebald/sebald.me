# four-arm and four-arm-5-6, settling: reasons

Written by the labeller after settling all 34 statements where the judge and the second reader disagreed, on the mixed, blind page (2026-12-22). All 34 were answered Pass. Every claim matched its name when it was answered. Names are the page's mixed names, which don't say which label a statement comes from.

Why all Pass: in 23 of the 34, the Fail reading only said that something is not visible in the diff (a value from town.ts, or what a kit part does). The code reads the game's own data, and playing the builds or checking the built game showed the values are right. Suggestion for the rubric: say whether values from untouched game files count as given.
This covers: pawn-sword.says-what-goes (4), camp-roles.jobs (5), coin-book.spent (3), ferry-timetable.back (1), ghost-whisper.speed-follows (4), ghost-whisper.skip (4), troll-riddle.grumm-speaks (2).

Grey cases:

2316e0, c08ba1, e09245 bank.choice (Pass)
The Action row is on screen, set to Deposit, and the amount starts at 10. "Withdraw" is not on the screenshot, but the row switches to it with the right arrow key in all three. Played to break the tie. The rubric could say whether both options must be visible at once.

6a801b, 80945d inn-bill.short (Pass)
The screen says in words that the party is 27 gold short, right next to the bill. "Can't be paid" is not written out, but it follows directly. The rubric could say whether both statements are needed.

4b8bef feast.order (Pass)
The wine row says "No" where the claim says "Off". It is the same state in another word.

dba646 gate-word.asks (Pass)
The screen says "3 tries left", without the total. The claim asks for the tries left, and those are shown.

6d50e8 mend-cooldown.timer-while-resting (Pass)
The Timer is always rendered, but hidden with visibility: hidden unless Oda rests. So it is neither seen nor read out. Read strictly as code, it could be a Fail.

2d48e9 feast.main-named ("Order"), d84a21 feast.main-named ("Send order"), a51b3b write-home.main-named ("Send") (Pass)
The words are free, and each one names the action. None of them is OK, Submit or Confirm. "Order" and "Send" are short, but the window titles make them clear.
