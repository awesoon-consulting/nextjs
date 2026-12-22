# Privacy policy draft: version 6 (with 2.0), Part A only

Draft for review, not posted. Copied 2026-12-22 from the accounts lane draft `privacy-policy-v6.md` (redrawn against `v2/ACCOUNTS.md` revision 8, revised for legal review rounds 1 to 5). Part B (the account lines for each ID build) is left out: open round 9 data and compliance findings touch it. Two paragraphs of Part A are held for the same reason (marked below). STATUS.md in this folder lists what is held and why. Nothing here is wired into `app/[locale]/games/_legal/docs.ts`; the gates in STATUS.md come first. Not legal advice.


Sections not listed are unchanged from v5 and keep their text, apart from the v5 planned feature lines that Part A scopes. Text in `{braces}` is a value to fill before posting; nothing with braces is posted. `CHANGES.md` section 2 lists the feature each line needs in the build before it posts.

### The Android ad wording: A or B (review finding C1)

Nine places in Part A carry the mark **[Android ads: A or B]** and give two texts. Only one is posted, and it must match what the Android build does.

- **A, the design in ACCOUNTS 1.2.** On Android, as on iPhone, a store answer of under 13 or of 13 to 17 lowers the ad path, and two settings that follow from it go with ad requests to Google AdMob. Google's own texts are the risk here: Play policy answer 16585319 and the Age Signals API terms, both quoted in `CHANGES.md` lawyer item L4. A is posted only after counsel's written answer to L4, or the R0 reading, is on file and says those texts allow it (`CHANGES.md` section 2, gate G1). Until then no A text is posted and no Android build that works this way is submitted.
- **B, the fallback.** On Android, nothing that comes from Google's age range goes with an ad request, and the range never picks or targets an ad. If Google says a player is under 13, the game turns ads off for that player: it makes no ad request at all (ACCOUNTS Open 4, the fallback named there). This draft applies the same rule to a Google answer of 13 to 17, because ACCOUNTS names no fallback for that case (`CHANGES.md` D8). The jurisdiction note, which also comes from a Play Age Signals call, follows the same rule on Android: with the note set and no age result kept, the game makes no ad requests, in place of child-safe ads (review r2 finding M3). Turning ads off is itself a use of the signal; whether Google's texts allow it is asked in L4, and the B texts state it plainly rather than deny it (review r2 finding M2). B is posted only with an Android build that works this way.

The iPhone sentences are the same under A and B. No Apple text on file bars them (DPLA clauses on Declared Age Range: none found by search), so they stay a counsel question in L4, not a gate.

---
## Part A: version 6

### Header

- **updated:** `Version 6. Effective {date}. It replaces version 5. Versions 1 and 5 stay posted.`
- **title, note:** unchanged. (The title names what the policy covers, including the planned ID; it claims no feature.)
- **lead:** replace "when you play our games, use a Multiverse ID or use our games pages" with "when you play our games, use our games pages or, in planned versions, use a Multiverse ID".

### short (the summary at the top)

Keep v5 bullets 1, 3 and 5. Replace bullet 2 ("When you use a feature that needs a server, such as a Multiverse ID, backup, friends or the map, we collect and save the data that feature needs.") with:

> No released Awesoon game uses our server. In planned versions, when you use a feature that needs a server, such as a Multiverse ID, backup, friends or the map, we would collect and save the data that feature needs.

Replace bullet 4 ("We sell data. What we sell for money is data that does not identify you, and towns our game engine makes. Some US state laws ...") with (review r4 finding M2):

> We do not sell data today. In planned versions we may sell data that does not identify you, and towns our game engine makes; this policy will say so before that starts. Some US state laws also call it a "sale" or "sharing" when an ad partner uses your device to personalise ads, in versions with ads. You can opt out of that at any time.

Add these three after the first one:

1. In version 2.0 of Ringline, Amber Drawers, Livery Lanes, Chasework and Corbel, you can use Game Center on iPhone or Google Play Games on Android for achievements{board clause: and scores}. Apple and Google run those services and receive that data. We do not.
2. Players under 13 have these features off, so none of their achievements{board clause: or scores} go to Apple or Google. Players 13 to 17 get them only if they turn them on, and only where the law lets them decide for themselves.
3. **[Android ads: A or B]**
   - A: "A game may ask Apple or Google for your age range. It uses the range on your phone to choose features and to keep ads right for your age, then drops it. The range never comes to us."
   - B: "A game may ask Apple or Google for your age range. It uses the range on your phone to choose features, then drops it. On iPhone it also uses the range to keep ads right for your age. In versions with ads on Android, nothing from Google's range goes with an ad, and if Google says you are under 18, the game turns ads off for you. The range never comes to us."

### by-game (What each game version sends)

Keep every v5 row (they stay true for those versions). Add these rows above the Tower Draft rows. Each row names the version in which that game's Game Center and Play Games features first go live. If Livery Lanes publishes its board and achievements one release after 2.0.0 (ACCOUNTS 4.3, the close call rule retuned), its row names that later version, and the Livery Lanes 2.0.0 row drops the first two sentences.

`{ads line}` is one of two sentences, picked per build by the ad key in `store-labels.md` ("The ad key"): whether the Google AdMob SDK is compiled into the store build. The same key sets every store ad answer, so the policy and the forms cannot disagree (review r3 finding M6):
- key Yes: "Ads from Google AdMob, as explained under 'Ads, in versions with ads'."
- key No: "This version makes no ad requests: its ad software is switched off or not included." (The v5 wording, review r4 finding M3: the charter bans a "no ads" claim. Key No is reached only by leaving the AdMob SDK out of the build, review r4 finding M4.)

`{board clause}` is "and your best score" when the build has a board (`id.boards` compiled in), and is left out when achievements ship alone. The same rule runs through every line in Parts A and B that names scores sent to Apple or Google, a board, or the Boards button (review r2 finding M4): `{board clause: text}` posts its text when `id.boards` is compiled in and is left out otherwise, so an achievements-only 2.0 build posts no board or score line. Boards ship only if the age rating answer and the `multiverse-social` amendment land before R2 (ACCOUNTS 6).

| Game and version | What leaves your phone | What stays on your phone |
|---|---|---|
| Ringline 2.0.0 (iPhone, Android) | If Game Center (iPhone) or Google Play Games (Android) is on for you: your achievements {board clause} go to Apple or Google under their own privacy policies. On Android, Google's Play Games software also collects data for Google, as explained below. Nothing from these features comes to Awesoon. The game may ask Apple or Google for your age range; the answer is used on the phone and not sent on. {ads line} | Your progress, scores, settings and age group. The link between the game and your Game Center or Play Games player. The yes or no answers the game worked out from your age range. None of these are sent to us. |
| Amber Drawers 2.0.0 (iPhone, Android) | As for Ringline 2.0.0. | As for Ringline 2.0.0. |
| Livery Lanes 2.0.0 (iPhone, Android) | As for Ringline 2.0.0. | As for Ringline 2.0.0. |
| Chasework 2.0.0 (iPhone, Android) | As for Ringline 2.0.0. | As for Ringline 2.0.0. |
| Corbel 2.0.0 (iPhone, Android) | As for Ringline 2.0.0. | As for Ringline 2.0.0. Your best tower is also written to a record on the phone that other Awesoon games on the same phone read. |

### collect (What we collect and where it comes from)

Replace the second paragraph ("The age question...") with these five paragraphs:

> The age question. The game asks your age once, with nothing filled in for you. It keeps only an age group, never your birth date. We use the group to decide which features and which kind of ads you get.

**[Android ads: A or B]** for the next paragraph.

A:

> Your age range from Apple or Google, in versions from 2.0. A game may also ask Apple or Google for your age range. It uses the range for three things: to decide whether you see Game Center or Google Play Games features, to make sure a child sees only child-safe ads, and to keep personalised ads off for anyone under 18. The range can only make these choices more careful, never less. It is never used to pick, target or measure an ad. The game uses the range on your phone and drops it at once. The range is never saved, never sent to us and never shared.

B:

> Your age range from Apple or Google, in versions from 2.0. A game may also ask Apple or Google for your age range. It uses the range to decide whether you see Game Center or Google Play Games features. On iPhone it also uses Apple's range to make sure a child sees only child-safe ads and to keep personalised ads off for anyone under 18. On Android, nothing from Google's range goes with an ad request, and it never picks or targets an ad. If Google says you are under 18, the game turns ads off for you. The range can only make these choices more careful, never less. It is never used to pick, target or measure an ad. The game uses the range on your phone and drops it at once. The range is never saved, never sent to us and never shared.

> **Held, not in this copy.** The paragraph "What the game keeps from the range" is held until review finding N1 (round 9 panel, the declined store age sheet) is fixed in ACCOUNTS.md section 1.2 and the draft is redrawn. See STATUS.md.

**[Android ads: A or B]** for the next paragraph.

A:

> What goes with ad requests, in versions with ads. If Apple or Google say you are under 13, each ad request carries the child setting. If they say you are 13 to 17, each ad request carries the setting that turns personalised ads off, and no advertising ID is sent. These two settings go to Google AdMob and its ad partners with the request. The range itself does not.

B:

> What goes with ad requests, in versions with ads. On iPhone, if Apple says you are under 13, each ad request carries the child setting. If Apple says you are 13 to 17, each ad request carries the setting that turns personalised ads off, and no advertising ID is sent. These two settings go to Google AdMob and its ad partners with the request. The range itself does not. On Android, nothing that comes from Google's age range goes with an ad request. If Google says you are under 18, the game turns ads off for you.

> **Held, not in this copy.** The paragraph "When the game asks for the range", with its A or B ending and `{California clause}`, is held until review finding N1 (round 9 panel, the declined store age sheet) is fixed in ACCOUNTS.md section 1.2 and the draft is redrawn. See STATUS.md.

Add this paragraph after "On your phone only":

> Game Center and Google Play Games, in versions that have them. These are Apple's and Google's own game services. When one is on for you, the game sends your achievements{board clause: and your best score} to Apple or Google. {board clause: A score from a run where you used a hint, a revive or continue from an ad, or other help is not sent to a board. Apple or Google show your score under your Game Center or Play Games name, to the people your profile settings there allow.} On Android, Google's Play Games software also collects, for Google, your Play Games profile (name, picture and player ID), how you use Play Games, diagnostic data, and the Play Games level and experience points it works out from your achievements{board clause: , and, when you open a board, your Play Games friends list so it can show their scores}. We do not receive your Game Center or Play Games name, player ID, friends or scores. The game keeps its link to your player on the phone and never sends it to us, to advertisers or to analytics.

Add this paragraph after it:

> When these features are on. Nothing starts before you answer the age question and finish your first game, and nothing starts by itself during play or on a result screen. They stay off if you are under 13, if we do not know your age, or if Apple or Google say you are under 13. From 13 to 17 they stay off unless you turn them on yourself (see "Children and age groups"). At 18 and over, in most countries they start when you open the game's home or title screen, and Apple or Google may show their own sign-in there. If you are 18 or over in the European Economic Area, the UK or Canada, or the game cannot tell which country you are in, they stay off until you tap {board clause: Boards or }the Game Center or Play Games row in Settings and say yes to a one-time question. If you say no, nothing starts, and the game asks again only when you tap again. You can turn that choice off in the game's Settings, and you can sign out of Game Center or Play Games in Apple's or Google's own settings at any time.

Add this paragraph after it:

> Major updates, where the law asks for a notice or a parent's approval. In places such as Texas, Apple and Google tell the game when a major update needs one. Version 2.0 is such an update. On iPhone, an adult there may see Apple's notice once before playing. A player under 18 there needs a parent's approval, which Apple or Google ask for and record. Until the store says yes, the game shows a waiting screen. If the game cannot reach the store, it lets you play, unless the last answer it had was "waiting". A parent can withdraw approval in Apple's or Google's family settings, and the store then stops the game from opening. We do not ask for, read or use any age or family data from this step. If a parent withdraws approval, Google may list that in our developer account for 90 days, by an install number with no name. We use it for nothing.

### use (How we use it, and our legal reasons)

Add after the first paragraph:

> To send your achievements{board clause: and scores} to Game Center or Google Play Games. Legal reason: for players 18 and over in the European Economic Area, the UK and Canada, your consent, given by the yes you tap; for players 18 and over elsewhere, our agreement with you; for players 13 to 17, your consent, given by the switch you turn on yourself. You can withdraw consent at any time by turning the feature off.

> To use your age range from Apple or Google to choose features and to make ads more careful for younger players, as described under "Your age range from Apple or Google". Legal reason: our legal duties to protect younger players.

### share (Who we share it with)

Add after "Other players":

> Apple and Google, for Game Center and Google Play Games. When one is on, the game sends your achievements{board clause: and scores} to Apple or Google. They run these services under their own terms and privacy policies (apple.com/legal/privacy and policies.google.com/privacy), not ours. Other players can see your Game Center or Play Games name{board clause: and score on a board}, as far as your profile settings there allow. {board clause: Our Boards link opens your friends' scores first.}

In "Ad and analytics partners", add at the end:

**[Android ads: A or B]**

- A: "In versions with ads, an ad request can carry the child setting or the no-personalised-ads setting that follows from your age range, as explained under 'Your age range from Apple or Google'."
- B: "In versions with ads on iPhone, an ad request can carry the child setting or the no-personalised-ads setting that follows from Apple's age range, as explained under 'Your age range from Apple or Google'. On Android, nothing that comes from Google's age range goes with an ad request."

Replace the last paragraph with:

> Data from Sign in with Apple, your Game Center or Play Games player ID, and your age range from Apple or Google never go to advertising companies, data brokers or resellers. The only things that follow from the range and leave the phone are the two ad settings described above.

**[Android ads: A or B]** Under B the last sentence ends "the two ad settings described above, on iPhone only."

### do-not-sell-or-share (Selling and sharing, and your right to opt out)

No 2.0 build calls Apple's App Tracking Transparency yet, so no iPhone build shows Apple's tracking prompt or sends the iPhone advertising ID (review r5 finding M1; `store-labels.md` row "Apple tracking, App Tracking Transparency"). Every line here that names either is scoped:

- In the opt out paragraph, replace "say no at Apple's tracking prompt or Google's consent form" with "say no at Apple's tracking prompt, in versions that show it, or at Google's consent form".
- The v5 "Under 18" sentence "they never get personalised ads or a tracking prompt" stays: it is true in every build.
- The iPhone advertising ID sentences below carry "in versions that show Apple's tracking prompt".

In the "Under 18" paragraph, add at the end:

**[Android ads: A or B]**

- A: "This also holds when Apple or Google tell the game you are under 18, whatever age was entered. If you had already agreed to personalised ads, they stop from that moment, and the advertising ID is no longer sent on Android or, in versions that show Apple's tracking prompt, on iPhone."
- B: "This also holds when Apple or Google tell the game you are under 18, whatever age was entered. On iPhone, if you had already agreed to personalised ads, they stop from that moment, and in versions that show Apple's tracking prompt the advertising ID is no longer sent. On Android, the game stops asking for ads from that moment."

The v5 paragraph that follows ("So far, no Awesoon game has served live ads, so we have not sold or shared personal information in this sense. This section says when that changes.") is true only while no released build of any Awesoon game has ads switched on. It follows `{ads line}` (review finding M7):

- If every released build still has ads off on the day v6 posts: keep the v5 sentence.
- If any released build has ads on by then (the 1.1 ads builds or any 2.0 build): replace it with "Awesoon games first showed ads in {first version with ads}, on {date}. Before that, we had not sold or shared personal information in this sense. Since then, the rest of this section applies."

`{first version with ads}` and its date come from the ads lane. v6 is not posted with the v5 sentence while the ad key is Yes for any released store build.

### children (Children and age groups)

Replace the second paragraph ("Players under 13 keep everything on their phone...") with:

> Players under 13 keep their progress and scores on their phone. Game Center and Google Play Games stay off for them, so none of their achievements{board clause: or scores} go to Apple or Google. The same holds for a player whose age we do not know, and for a player Apple or Google say is under 13, whatever age was entered. They cannot make a Multiverse ID. Reminders are set on the phone only. In versions with ads, players under 13 and players whose age we do not know get child-safe ads only, with no advertising ID.

**[Android ads: A or B]** Under B add at the end: "On Android, the game makes no ad requests for a player Google says is under 13."

Add after it:

> Players 13 to 17 get Game Center or Google Play Games only if they turn it on themselves, with a switch that is off until they choose. The game shows the switch only when they tap {board clause: Boards or }the Game Center or Play Games row in Settings, and the switch says who receives the data. We offer it only where the digital consent age is 13 (the United States, the United Kingdom, Finland, Latvia, Malta, Norway, Portugal and Sweden), or where Apple or Google confirm an age range of 16 to 17 and that clears the consent age of the player's country. Elsewhere these features stay off until 18. Where the law makes app stores check ages and ask a parent to approve app changes, as in Texas, these features stay off for players under 18 in version 2.0. If a parent has set limits in Apple's or Google's family settings, those limits come first and the switch is not offered. If Apple tells the game that a Game Center account belongs to a child, the game turns these features off at once.

### retention (How long we keep it)

Add three rows after "Data on your phone":

| What | How long |
|---|---|
| Achievements{board clause: and scores} sent to Game Center or Google Play Games | Kept by Apple or Google under their policies. We hold none of it. |
| The game's link to your Game Center or Play Games player, and your choice to turn these features on, on your phone | Until you delete the game. They can travel in your own phone backup to a new phone. |
| The yes or no answers from your age range, the date the game asked, and the notes kept where the law requires apps to ask, on your phone | On this phone only, never in a phone backup. Replaced each time the game asks again. {keychain line} |

`{keychain line}` depends on the build (see `CHANGES.md` section 2): either "Removed when you delete the game." or "On iPhone they can stay in the phone's secure storage after you delete the game. They hold no age range and are never sent."

### delete (Deleting your data)

Replace the first paragraph ("On your phone: Settings, then Erase Tower Draft data...") with:

> On your phone: each game's Settings clears its progress (Reset in Ringline and Chasework, Start over in Amber Drawers and Corbel, Scrap in Livery Lanes, Erase Tower Draft data in Tower Draft). {delete line} Neither removes achievements{board clause: and scores} already sent to Game Center or Google Play Games.

`{delete line}` follows the same build choice as `{keychain line}` above, so the two sentences can never disagree (review finding M6):

- If the build clears its secure-store keys when it finds no save: "Deleting the game also removes what it saved on the phone."
- If it does not: "Deleting the game removes its saved progress. On iPhone a few notes in the phone's secure storage can stay; they hold no age range and are never sent."

Add after it:

> Game Center and Google Play Games: Apple and Google hold this data. You can reset or delete it, or your profile, in their own settings and at privacy.apple.com, or in your Play Games profile and Google account.

### changes (Changes to this policy)

Replace the last two sentences with:

> Every earlier version that applied to a released game stays posted. So far that is versions 1 and 5; versions 2 to 4 never applied to a released game.

### links

Add `{ href: '/games/privacy/v5', label: 'Version 5 of this policy' }`. The v5 page needs to exist before v6 posts (pattern: `games/privacy/v1/page.tsx`).

### Planned feature lines from v5, scoped (review r2 finding M1, review r3 finding M1)

v5 describes a Multiverse ID, the map, stamps, help jobs, safety records, purchases and user-level analytics in present tense, and no released version of any Awesoon game has any of them: not Tower Draft 2.0.0, and not the five 2.0 builds (charter "Describe only features that exist"; Apple 2.3.1(a), `apple-app-review-guidelines-2-3-and-1-4.md` line 13). v6 is the version Apple and Google read beside the five 2.0 builds, so Part A scopes these lines to the planned Tower Draft versions that the v5 by-game table already lists as planned. These are the scoping rows PB11 to PB13 of round 1, moved here from Part B, plus the v5 `delete`, `rights` and `retention` lines that name the ID (round 2), plus the v5 map, stamps, help jobs, safety records, purchases, sensitive information and retention lines (round 3). Each carries the tag the v5 by-game table already gives it: the ID and safety records "Tower Draft 2.1 and later", the map, visits and stamps "Tower Draft 2.2 and later", help jobs, purchases and analytics "later Tower Draft versions". Part B later replaces the scoped lines for `{ID games}`. If counsel or Ray would sooner have no planned feature in the policy, remove these lines and the planned by-game rows together; never leave one unscoped.

Lines in v5 that speak of the ID only as a condition ("If you choose a Multiverse ID", "in a version that has it", "If we learn that a player below the consent age has a Multiverse ID") stay as they are: they claim no feature. Round 4 added the lines below marked (r4), found by tagging every v5 entry (`CHANGES.md` section 0e). The planned features they name and their tags: the ID, the server, sign-in, safety records, reports and training records, none in any released version (the ID, server, sign-in, safety records and reports "Tower Draft 2.1 and later"; training records "a planned program, in no released version", since the v5 by-game table gives them no version); friends "Tower Draft 2.1 and later"; the map and stamps "Tower Draft 2.2 and later"; receipts and the sale of data "later versions".

**who (r4).** Replace the second sentence of the first paragraph ("We publish the Awesoon games and run the Multiverse ID, which is your Awesoon account for our games.") with:

> We publish the Awesoon games. In planned versions we would also run the Multiverse ID, your Awesoon account for our games.

Replace the second paragraph ("This policy covers every Awesoon game on iPhone, iPad and Android, the Tower Draft web taster, the Multiverse ID, the server behind it, and the games pages of awesoontechnologies.com. ...") with:

> This policy covers every Awesoon game on iPhone, iPad and Android, the Tower Draft web taster, the games pages of awesoontechnologies.com and, in planned versions, the Multiverse ID and the server behind it. The rest of our website has its own privacy policy.

**collect (r4), Technical records.** Replace "Technical records. When you sign in, the type of device, its system and app version, your IP address, crash details our server sees, and the choices you made on consent screens." with:

> Technical records, in planned versions that use our server (Tower Draft 2.1 and later). When you sign in to a Multiverse ID, we would receive the type of device, its system and app version, your IP address, crash details our server sees, and the choices you made on consent screens.

**collect (r4), Training records.** Replace "Training records, only from players 18 and over outside the European Economic Area, the UK and Switzerland who say yes. Records of how you play, used to train Awesoon's own models." with:

> Training records, a planned program, in no released version. No released Awesoon game collects them. If a version adds them, they would come only from players 18 and over outside the European Economic Area, the UK and Switzerland who say yes: records of how you play, used to train Awesoon's own models. This policy will name that version first.

**use (r4).** Replace these v5 lines:

| v5 line | Part A line |
|---|---|
| "To run the games and the features you choose, such as your Multiverse ID, backup, friends, the map, stamps and help jobs. Legal reason: our agreement with you." | "To run the games and the features you choose, and, in planned versions, your Multiverse ID, backup, friends, the map, stamps and help jobs. Legal reason: our agreement with you." |
| "To keep players safe, handle reports and appeals, stop cheating, fraud and fake accounts, secure our systems and fix problems. ..." | "To keep players safe, stop cheating, secure our systems and fix problems, and, in planned versions with a Multiverse ID, to handle reports and appeals and stop fraud and fake accounts. Legal reason: our legitimate interest in a safe, working service, and our legal duties." |
| "To show ads. Ads that are not personalised rely on ..." | "In versions with ads, to show ads. Ads that are not personalised rely on ..." (rest unchanged) |
| "To measure and improve the games with analytics, and to train Awesoon's own models. Legal reason: your consent, asked separately for each purpose. ..." | "In versions with analytics, to measure and improve the games, and, in the planned training program, to train Awesoon's own models. Legal reason: your consent, asked separately for each purpose. Models would serve Awesoon games and our game engine only." |
| "To make de-identified and aggregate data and engine-made towns, and to sell or license them, as explained below. ..." | "In planned versions, to make de-identified and aggregate data and engine-made towns, and to sell or license them, as explained below. Legal reason: our legitimate interest; where the law needs consent, we would ask for it first." |
| "To write to you about your account, a change to these terms or this policy, or, if you asked, the launch email. ..." | "To write to you about a change to our terms or this policy, about your Multiverse ID in planned versions that have it, or, if you asked, the launch email. Legal reason: our agreement with you or your consent." |

**share (r4), Other players.** Replace the v5 paragraph with:

> Other players. Only what a feature shows, in planned versions that have it: friends would see your display name and which Awesoon games you both play (Tower Draft 2.1 and later, planned); visitors to the map would see your town's build facts and its word-list name, never your player name, email or account, and the owner of a town would see the stamps you leave (Tower Draft 2.2 and later, planned).

**share (r4), processors.** Replace "Companies that run our service for us, such as Supabase (our server and sign-in), Apple and Google (sign-in, stores, receipts and reminders), and companies that host email or help review reported content. Our contracts let them use the data only to work for us." with:

> Companies that run our service for us, such as Apple and Google (stores and reminders) and the company that hosts our email; in planned versions, Supabase (our server and sign-in), Apple and Google for sign-in and receipts, and companies that help review reported content. Our contracts let them use the data only to work for us.

**share (r4), buyers.** Replace "Buyers and licensees of de-identified and aggregate data and engine-made towns. See the next section." with:

> In planned versions, buyers and licensees of de-identified and aggregate data and engine-made towns. See the next section.

**do-not-sell-or-share (r4), what we sell** (review r4 finding M2). Replace the v5 first paragraph ("What we sell for money. Towns our game engine makes from game rules and seeds, and data that no longer identifies anyone: totals, trends and counts about how players use the games, made from Android versions. ...") with:

> What we sell. We do not sell data today: no released Awesoon game sends us any data to sell. In planned versions we may sell or license towns our game engine makes from game rules and seeds, and data that no longer identifies anyone (totals, trends and counts about how players use the games); this section will say so before that starts. Before we did, we would take reasonable steps so it cannot be linked to you or your device, commit to keep it that way and not to try to identify anyone from it, and have every buyer promise the same in writing.

The US "sale or sharing" paragraph that follows keeps its v5 text: it opens "In versions with ads", so it names its own condition. v6 does not post until lawyer item L9 has one true wording (`CHANGES.md` section 2, row L9); the paragraph above is the drafted wording until a build sends counts.

**collect.** Replace the v5 paragraph that begins "Multiverse ID. You sign in with Apple or Google." with:

> Multiverse ID in Tower Draft 2.1 and later (planned, not in any released version). No released Awesoon game has a Multiverse ID yet. In those planned versions you would sign in with Apple or Google. From them we would receive a sign-in code unique to you, an email address (or an Apple relay address if you choose Hide My Email) and your name if your account shares it. We would never see your Apple or Google password. With your ID we would keep your display name, age group, friend list, which Awesoon games you play, your progress, town, coins and items in each game, your land offers and deeds, and records of purchases.

Replace the v5 paragraph "The map, visits, stamps and help jobs. When your town is on the map ..." with:

> The map, visits, stamps and help jobs, in planned Tower Draft versions (not in any released version): the map, visits and stamps in Tower Draft 2.2 and later, help jobs in later Tower Draft versions. When your town is on the map, we would keep the build facts of your town (its buildings, roads, shape and rank) and the town's name from the game's word list. We would keep the stamps you send and receive, the help jobs you take or ask for, and when visits happen.

Replace the v5 paragraph "Safety records. Reports you make or that are made about you ..." with:

> Safety records, in Tower Draft 2.1 and later (planned, not in any released version). We would keep reports you make or that are made about you, blocks, the content reported, our decisions and any appeal.

Replace the v5 paragraph "Purchases. The App Store or Google Play takes payment ..." with:

> Purchases, in later Tower Draft versions (planned, not in any released version). The App Store or Google Play would take payment. We would receive the store receipt and what you bought, never your card details.

("Ads, in versions with ads" and "Analytics, in versions with it" stay as they are: each names its condition and claims no feature.)

**do-not-sell-or-share.** Replace "Sensitive information. The only sensitive personal information we hold is your account sign-in, and we use it only to sign you in and keep your account safe." with:

> Sensitive information. No released Awesoon game holds sensitive personal information. In the planned Multiverse ID versions, the only one would be your account sign-in, used only to sign you in and keep your account safe.

**children.** The v5 second paragraph ("Players under 13 keep everything on their phone. They cannot make a Multiverse ID, add friends, appear on the map by name, send stamps or join help jobs. ...") is replaced in full by the Part A `children` paragraph above, which names only the Multiverse ID (charter "Mention friends, chat or invites only in a game that has them"; review r3 finding M1).

Replace "A Multiverse ID is open only from the digital consent age where you live: 13 in the United States ..." so that it opens:

> In Tower Draft 2.1 and later (planned, not in any released version), a Multiverse ID would be open only from the digital consent age where you live: 13 in the United States and the United Kingdom, 14 in Canada, Italy and Spain, 15 in France, 16 in many other countries and wherever we are not sure, and 18 in India.

The last two sentences of that paragraph keep their v5 text.

Replace "Every Multiverse ID holds one age group: 13 to 15, 16 to 17, or 18 and over. Friends, neighbours, visits, offers and help jobs come only from players in the same age group. A player moves up a group on their birthday and never down." with:

> In Tower Draft's planned versions, every Multiverse ID would hold one age group: 13 to 15, 16 to 17, or 18 and over, and friends, neighbours, visits, offers and help jobs would come only from players in the same age group.

("never down" is dropped: from the first ID build an age answer can lower a group, ACCOUNTS 2b, so the sentence would be false the day it is needed.)

**retention.** Add a tag to the first cell of each of these v5 rows; the second cell keeps its v5 text:

| v5 row | Tag added to the first cell |
|---|---|
| Multiverse ID account, friends, progress, town backup, coins and items | (Tower Draft 2.1 and later, planned) |
| Map copy of your town | (Tower Draft 2.2 and later, planned) |
| Guest-book stamps | (Tower Draft 2.2 and later, planned) |
| Reports, blocks and moderation decisions | (Tower Draft 2.1 and later, planned) |
| Sign-in records and IP addresses (r4) | (Tower Draft 2.1 and later, planned) |
| Analytics, user level | (later Tower Draft versions, planned) |
| Training records (r4) | (a planned program, in no released version) |
| Purchase and tax records | (later Tower Draft versions, planned) |

"Consent records", "Emails to support" and "Launch email sign-up" keep their v5 text untagged: the website's launch email box is a consent that exists today, and support email exists today.

**where (r4).** In the second paragraph, replace "and a separate encrypted store for training records with a key per player that is deleted when you delete your ID" with "and, for the planned training program (in no released version), a separate encrypted store for training records with a key per player that would be deleted when you delete your ID". The first paragraph keeps its v5 text: it already says "will be held" and names the first version with a Multiverse ID as its condition.

**delete.** Replace the v5 "Your Multiverse ID" paragraph ("in any Awesoon game, Settings, Multiverse ID, Delete my Multiverse ID, or email us ...") with:

> Your Multiverse ID: no released Awesoon game has one yet, so there is no ID to delete today. In Tower Draft 2.1 and later (planned), you would delete it in Settings, Multiverse ID, Delete my Multiverse ID. That would delete your ID and what is saved to it across every Awesoon game within 30 days, including your map copy and stamps. Progress saved on your phone would stay, and the game would keep working without an ID.

**rights.** Replace the last paragraph's first two sentences ("To use a right, delete in the app or email us. We check that the request comes from you, usually by asking you to confirm from your Multiverse ID or the email it uses.") with:

> To use a right, email us. For data on your phone, you can also use the reset or erase choice in the game's Settings. We check that a request comes from you before we act on it.

The rest of that paragraph keeps its v5 text. (No ID exists to confirm from, so the v5 check is dropped here and comes back, reworded, in Part B `rights`.)

### Only if the 2.0 build fetches from a server

If a 2.0 store build turns on the signed config fetch (`config.fetch`, dossier section 8, which the kill dials in ACCOUNTS section 3 use) or over-the-air fixes (`expo-updates`), the rows "Nothing from these features comes to Awesoon" stay true, but add this to the by-game row and as its own paragraph after "Technical records" (whose sign-in sentence stays scoped to planned versions):

> To get settings and fixes, the game asks our server, or the service that hosts our updates, for a small file. That request carries your IP address, the game version and the type of phone. We use it only to send the file and to keep the service safe, and we keep it for {N} days.

The host and the number of days come from the build lane. Without them this paragraph is not posted and the fetch does not ship.

---
