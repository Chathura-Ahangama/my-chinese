# Kāikǒu 开口

Open [the game on this computer](http://127.0.0.1:3211). This is a private study app for the five LingLing Mandarin vocabulary books in the sibling `resources` folder. The site runs on the laptop. Keep the books and the generated study data private.

## Getting around

Use the sidebar on desktop. On a smaller screen the bottom bar opens **Today**, **Words**, **Practice** and **Games**. **More** holds all activities and a link to **Settings**. The sliders at the top right open the same settings on any screen.

- **My learning** groups your progress, learning memory, calendar and spoken sentences. The flame and the daily checklist still open progress and calendar directly. Under **My progress → Upcoming reviews**, tap a day to preview words and patterns scheduled for review. Today includes overdue items. The daily round takes up to eight at a time.
- **Preferences** includes study aids, appearance and coaching. Preview a voice in **Study aids** and choose the default pinyin and translation support for Patterns and Practice. HSK 4 and 5 keep English hidden until revealed for a turn. Change automatic Gemini requests in **Coaching**. You can also adjust the voice in Listening or sentence feedback in Sentence garden.
- **My data** includes **Bookmarks** for setting your place in the current book, plus **Backup & sync** for JSON files and optional Neon sync.

- Open **Find anything** with the magnifying glass, **Ctrl K**, **⌘ K** or **/**. Search for a word across all five books by Chinese, pinyin or English, look up a pattern, open a settings page or jump into a game. Use the arrow keys and Enter to open a result. Previewing audio keeps your place. Opening a word moves the bookmark for that level.
- After studying a word, tap **Catch a word** on the river in **Today**. Recall the meaning, reveal it, hear the word and take it into **Sentence garden**.
- The flame opens **My progress**. A lesson, daily review or daily reading lights a lantern for the day. Your streak includes yesterday while you still have time to study today. Select **Words in bloom** to practice in Sentence garden once you have a studied word.
- **Settings → Appearance** and the moon and sun shortcuts on wider screens switch between **Moonlight** and **Paper**. The choice stays in this browser.

## Interface language

The active HSK level controls navigation and instructions. In HSK 1 and 2, open **Today → Mandarin for this app** under the exam. Listen to one instruction, then choose its meaning. A correct match introduces the next instruction. You can revisit earlier buttons any time. The first 12 cards are for HSK 1, followed by 20 more in HSK 2. The browser remembers both positions under `kaikou.instructions.v1`, separate from course progress and backups.

HSK 1 keeps English first. HSK 2 leads with Chinese in navigation and familiar actions. HSK 3 pairs Chinese and English. HSK 4 and 5 use simplified Chinese for the interface. English remains available for learning material such as translation questions, vocabulary definitions and meaning choices. Pinyin still supports pronunciation. Switching levels leaves the earlier instruction cards available when you return.

## Handwriting

Select **Handwriting** on a word card, in a lesson or review report, or in **Practice → All words**. Practice follows your search and level filters, with the same review order as the list. Use a finger, pen or mouse to trace the pale characters. **Write from memory** gives you fresh squares. **Compare** shows the book example and lets you overlay the guide on your handwriting. This is a visual self-check. It leaves course marks and review dates alone. Moving to another word or closing the desk clears the ink.

**Print / PDF** opens the browser print dialog for the current group of up to five words. Each page includes writing grids and an English sentence to translate. Fold the answer under before you start. Worksheets contain private study material, so keep them with your books.

## Day-end exam

Open **Today → Day-end exam** after a lesson. Each paper picks up to four words and one pattern from your studied entries across HSK 1–5. Weak spots and recently studied items come first. The coverage meter counts entries practiced, including mistakes. **Next paper** draws from the remaining entries until you finish the collection. You can continue another day. A new pass starts when you take another paper after full coverage.

Translate the English paragraph, then practice the selected words by ear and write their characters and pinyin. Include tones, using marks or numbers. Translate a studied pattern when one is in the paper. Speak a line and compare it with the model. Recording is optional. The report offers a retry for missed items. Matching with tiles, self-checks and speaking are separate from your score.

The local paragraph uses a related situation or a book example with some connecting vocabulary. Every selected entry gets an individual exercise. Local translation comparison ignores punctuation and spaces. A different wording can be valid. **Ask Gemini** shares the translation, prompt, model and applicable pattern for an optional check. **New story with Gemini** shares the selected vocabulary and pattern for a new paragraph. AI feedback may be wrong. Free-tier requests may be reviewed.

Finishing a paper saves coverage and a daily completion timestamp. First attempts on words and patterns contribute to learning memory when enabled. The exam leaves your bookmarks, daily three checks and scheduled reviews alone.

If you close a paper or reload the same tab, choose **Resume paper** to return to the current question. **Discard and start over** clears the unfinished paper. The paper and completed checks stay in this tab’s session storage under `kaikou.exam.v1` until you finish or discard it. Typed answers, recordings, translation feedback and retry rounds are temporary. Closing the tab can lose your place.

## Low power mode

**Settings → Appearance → Low power mode** is on by default. It stops decorative CSS animations, transitions and backdrop blur while keeping exercise timers and speech controls available. The preference is stored in this browser under `kaikou.motion`. The sidebar illustration stays still in either mode. The page clock sleeps in hidden tabs and updates for changes such as a new review becoming due, the next greeting or midnight.

## Xiaolin’s learning memory

Open **Settings → Learning memory**. **Today** also shows a practice shortcut when Xiaolin has an exercise to suggest. The suggested round includes up to three checks from your studied words and patterns at or below the active level. You can pick a single check or play the whole round. It records the result without awarding game stars, changing a course bookmark or claiming that you spoke. The dashboard reports up to 16 recent checks per skill. Per-word recommendations start with existing progress. Earlier study history is never counted as new skill checks.

- Meaning, pinyin recall, selected tones, listening, reading, sentence patterns and self-rated speaking stay separate. Explicit wrong tone numbers or marks can identify a specific mix-up. No microphone audio, typed answers or chat messages enter learning memory. Random face-down guesses, timeouts and ungraded activities are excluded.
- A miss can change the next question for a due word and influence Games, Practice, Scenes and the Workshop. A single independent success moves that skill into follow-up. Two independent successes at least ten minutes apart retire that specific gap. Course schedules, level unlocks and the daily checklist still work separately.
- If at least half of the latest three to six checks for a skill needed help, Xiaolin adds support. Examples include turning on reading pinyin initially and offering a smaller speaking hint. A run of at least five independent successes can prompt Gemini to increase the challenge. Under **Give my next Gemini exercises more**, choose a topic. New Gemini requests can use the topic, supported skills and strengths to adjust teaching. The raw memory log is kept out of the Gemini requests. Cached material stays available.
- Progress keeps up to 600 checks in this browser, JSON backups and the optional Neon snapshot. **Pause memory** suspends new checks and personalization from these records. Ordinary game, lesson and review progress still saves. **Reset memory** clears the learning checks and topic preference while preserving regular progress. Reset times are merged so an older snapshot cannot silently bring the checks back.

## Play a first round

The greeting on **Today** follows your device clock. Tap the speaker to hear it in Mandarin. Open the calendar beside the daily count to see which days you completed a lesson, review or reading. The three dots under each date follow that order. Select a date to see its checks. The calendar reads the existing daily log across all levels.

In **Browse packs**, search the current level by pack number, title, Chinese, pinyin (with or without tones) or English. The highlighted part contains a matching word. **Unfinished only** hides packs with all three parts complete.

**Today** opens with a lesson, a spaced review and a reading. Each HSK has its own course. The three daily checks are shared across levels and reset at local midnight. Complete one part for your lesson check. Further parts are optional. **Browse packs** lets you choose a starting point. Today suggests the earliest unfinished part. A part saves when you reach its report. Exiting earlier leaves it unfinished.

The 433 packs cover all 4,300 vocabulary entries across 1,299 parts. The first 20 HSK 1 packs group related words. Remaining groups follow the books. Each part introduces two to four entries, includes a line for listening and optional speaking, and adds those entries to Practice and Games on completion. All 100 grammar topics appear in selected third parts. The daily reading rotates through twelve original postcards per level. Marking it read is separate from winning a stamp in Reading.

Today's review picks up to eight due entries, prioritizing up to two grammar topics. Completed lesson lines can return alongside their first word. Newly studied words are available for immediate review. An item missed in review comes back after ten minutes. Successful reviews progress from one day to three, seven, fourteen and thirty days. Review does not count as a spoken attempt. You can always use Practice independently.

**Today → Xiaolin’s workshop** appears after studying a word at or below the selected level. Try a short exchange or enable daily coaching in **Settings → Coaching** to prepare one per visited level per day. The app selects a word from your history, prioritizing recent mistakes, requests for help, due reviews and words you have yet to speak. Gemini 3.1 Flash-Lite gets the target, its short meaning, up to 18 familiar words, difficulty, a studied grammar cue if available and the previous exchange title. It writes a short question, a possible answer and a grammar tip. Some connecting words may be new. Tap a character, listen, then arrange a reply. Other word orders can be valid. Hints and retries influence the next exercise, games, scene recommendations and chat. Finishing this practice leaves your scheduled review, daily checks and spoken count intact. Only the result timestamps sync. The latest exercise per level stays in this browser. Turn off daily coaching to stop automatic requests.

Open **Today → Word library** to look up a word, set your place or study an entry independently. Listen to one word or hide its reading and meaning. **Studied · next** adds it to Games and Practice. **Skip** leaves a new word out. The word bookmark is separate from sentence, scene and grammar activities.

**Games → Sentence garden** opens with one studied word. Grow up to three lotus flowers each round. In Guided, start with shuffled example tiles, then try a translation with hidden tiles and finally make up your own sentence. You can reveal help at any point. Any natural sentence using the focus word counts. In Free build, write your own line with an unused studied word. My words includes all your studied vocabulary across books. Search by Chinese, pinyin or English, filter by level, or use Pick focus to choose a challenge. Type directly or tap tiles at the cursor. Extra helper words and example tiles may include new vocabulary and won’t mark it studied.

**Check sentence** first tries the focus word’s book examples and a small set of beginner patterns locally. With **Ask Gemini about new sentences** enabled (the default), other lines go to Gemini with the focus word, a short gloss and its HSK level. Avoid personal details. The tutor can make mistakes. An unavailable check or an uncertain answer earns no penalty. A repair gives a clue first. Reveal a suggested correction, listen, edit your own line and check it again. After the round, Rebuild tests recall of your exact sentence without grading alternative word orders.

A successful revision earns a bloom. A miss or a revealed solution used for practice puts the word in **Try again**. After ten minutes, these words get priority for new rounds. An independent success after that interval clears the garden reminder. The garden stores word IDs and timestamps in regular progress and first checks in learning memory when enabled. Drafts, tutor replies and the sentence recap stay in the current round. Growing a flower leaves stars, speaking counts, book positions and daily tasks unchanged.

**The eleven star games** open after two distinct studied words. Previously recognized or spoken words count too, including words you explicitly brought in through Set my place. All five levels share the collection. Select a single HSK for a smaller pool. The word choices come from that pool. Duplicate characters, pinyin or short English clues are kept apart within each round.

| Game | How to play |
| --- | --- |
| Tea house | Arrange the cups from left to right. Match the pinyin in each clue to a studied word. Until you have studied all the direction words for this tray in the selected word pool, instructions are in English and audio reads the cup labels. After that, you get Mandarin clues and audio. **Hint** shows the characters. Tap a placed cup to take it back. |
| Fox post | Match the password to two badges, then use clothing clues to pick one guest. Clothing descriptions stay in English until all their words are studied in the selected pool. **Listen first** hides the password and plays it aloud. When the description is ready in Mandarin, it also becomes part of the listening challenge. **Hint** shows the password’s meaning and pinyin. |
| Koi crossing | Wake the koi by tapping the word for the clue. Tap or drag through adjacent squares to its ringed lotus. Avoid other routes. Tap an earlier square to backtrack. **Show safe path** reroutes previous crossings and marks a way through. Only word mistakes affect stars and learning memory. |
| Sound sparks | Say the pronunciation before revealing choices, or type marked pinyin or tone numbers. A second pass asks you to recognise the audio. |
| Firefly rain | Match a definition to falling hanzi. Pause motion or enable reduced motion for untimed practice. |
| Night orders | Serve two to four spoken words in sequence, including repeats. Special orders use English meanings. Replay freely, check each slot, and retry missed or hinted orders. |
| Three of a kind | Pick one tile per column to join characters, pinyin and meaning. |
| Moonlit pairs | Flip two cards to match the characters with a meaning or reading. |
| Echo pier | Listen to the word and choose its characters. |
| Tone trails | Tap the printed tones in order. Light means neutral. |
| Lantern dash | Choose a meaning in 12 down to 3 seconds. Use No timer for a relaxed round. |

Sound sparks, Firefly rain and Night orders bring misses back after up to two other prompts. They use recent hits, misses and due dates to choose extra practice words when room allows. A manual reveal counts as a miss. The pitch marks show dictionary tones, which can change in connected speech.

**City** follows Xiaolin and the fox Xiǎodēng through ten chapters. Each chapter has two dialogue branches. Choose a response, put the phrases in order and try saying your line. The optional recorder is for self-comparison. “I said it” confirms completion without grading the microphone. City lanterns and the fox’s gifts are shared across HSK programs. They stay separate from vocabulary marks and daily tasks.

**Today → Create today’s issue** asks Gemini to write a short story, two comprehension checks, a follow-up scene, a two-panel joke, a riddle and an example of today’s expression. Turn on **Settings → Coaching → Daily story and scene** to request one issue per visited level and local day on this browser. The feature uses up to 32 studied words at or below the selected level, a grammar cue if available, the date, the previous title when available, and a rotating expression. The app retries once if a prompt response fails lesson validation and time allows. The generated text may introduce unfamiliar words or contain mistakes. Completing the two reading checks counts toward Today. The story and scene can also be opened from Reading and Scenes. Character lookup, word saving, pinyin and local playback are available. The latest issue is cached per level in this browser. Progress and saved lines use the existing backup system.

**Fun** contains the daily expression, a joke, a riddle, a cultural note and a film recommendation. Original short cards are available before generation. Creating an issue personalizes the joke, riddle and expression example. The culture and film selections rotate from a small curated collection with links to sources. Film picks change every three days.

**City → Talk with Xiaolin** uses Gemini 3.1 Flash-Lite for typed chat. Gemini receives the current scene, HSK level, selected recent and review words and up to two prior turns. Typed chat sends no audio. The former local chat model and Gemini voice chat remain disconnected. The offline pronunciation engine and optional recordings for self-comparison remain available. Google may review unpaid submissions under its [service terms](https://ai.google.dev/gemini-api/terms).

Keep the numbered GEMINI_API_1, GEMINI_API_2, etc. and DB_URL in the ignored .env file. Restart after changing them. The server rotates unique keys on new requests and temporarily skips invalid credentials. Quotas apply per Google project. A 429 pauses requests for a minute rather than retrying with another key. Check [pricing](https://ai.google.dev/gemini-api/docs/pricing) and project billing in AI Studio. Free-tier availability is not a spending cap.

Each star game starts with five levels requiring 2, 3, 4, 6 and 8 distinct words. After that, every additional distinct word unlocks another level once the previous one is cleared. The board blends three recent words and five older ones. Every fifth level starting at 10 has a second round that brings in other studied words. Lantern dash gives at least three seconds per answer. A perfect round earns three stars. Up to half the round size in misses, rounded up, earns two. Other completions earn one. Replays keep the best score, including when merging a backup. Stars are shared across HSK filters and separate from spoken progress.

## Tap and read

Tap a character on a word card, a lesson line, a saved sentence, a game recap or a reading passage. A tap plays the syllable and opens a character definition. You can replay it or listen to the whole word when one is detected. Tap elsewhere or press Escape to close. The browser uses context to estimate word boundaries and pinyin, so check ambiguous readings against the book. A lookup never marks an entry studied.

In Reading the compact card plays the selected word first. Open Character for the individual syllable. Selection uses browser segmentation plus a small set of hand-picked phrases. Copy sends the Chinese text to the clipboard. Save adds it to the Reading shelf across levels and includes it in browser backups. Saved words stay separate from Games and Practice. Paste text accepts up to 2,500 characters, with word lookup, pinyin and local playback. A pasted passage is temporary and is cleared when leaving the reader or switching levels.

**Reading → Midnight Post** has twelve original short postcards in each HSK program. Book practice adds one exercise per pack (51, 77, 97, 101 and 107 respectively). These use four separate examples and two meaning checks. The suggested unfinished pack prioritizes familiar vocabulary, then recent study. Stamps are counted per shelf and level. Difficulty increases across the five books. These are informal practice stories, without a strict vocabulary whitelist. Choose **Read aloud** for the full passage or the speaker beside one line for a replay. Pinyin and English can be revealed independently. Finish both questions to earn the stamp. Each question with a mistake costs one star and highlights a clue. Best scores merge into backups independently of Games, Practice and speaking. This reader does not score your voice.

## Optional speaking sessions

1. Open **Patterns** for a sentence, a grammar cue and a speaking turn. Search the book lines or jump to any of the 20 grammar topics for the selected level. For the ticket example choose **HSK 1 → Scenes → At the gate → Explore the pattern**.
2. Choose **Make it yours**. Change the number of tickets or type a sentence. Choose **Hide & speak**. The ticket clerk will ask a question. Answer aloud before looking.
3. Record a take if you like. **Check my reply** shows a comparison. Rate your own attempt. Speaking is self-assessed, including free responses. An entry earns a light when you complete a speaking turn.
4. **My lanterns** holds your latest text per entry. Try three different entries today. Recording is optional. The browser discards audio when you leave that speaking turn.
5. Choose **Set your place** or the sliders at the top. Enter your next word number. The optional checkbox puts all earlier entries into Practice as recognized. You can also use **I know this word** individually. Each level keeps its own bookmark.
6. **Word library** accepts Chinese, pinyin, meaning or a number such as `#37b`. **Patterns** has an explanation, an original line and a substitution for each topic. Tap **Speak** directly from the book to rehearse the original. Go through **Remix** to speak a new version.
7. **Scenes** has 18 situations and 36 paths. Reply in your own words and tap I said it to move forward. Use Show a reply for help, read along without speaking credit or open the optional warm-up. Completing both replies aloud saves the model answer and schedules practice. Replay the conversation with timed gaps if you like. There is no automatic pronunciation grading.
8. **Practice** keeps every marked entry, even when it isn't due. Review up to five due entries, mix levels or select a single word. Saved grammar has a separate tab. Assisted turns are due again in ten minutes. Unaided turns move to 1, 3, 7, 14 and 30 days.

## Keep the same progress

Progress is stored under `kaikou.progress.v1` in this browser on this origin. Use the same URL and browser profile each time. Clearing site data removes the local save. Use **Settings → Backup & sync → Export** to make a JSON backup. Import merges entries and adopts the backup's bookmarks. A spoken result takes priority over a recognition-only record. Between two spoken results the newest wins. Imports do not combine attempt counts.

The interface adapts to phone widths. The loopback URL is laptop-only. Remote phone hosting would require HTTPS and authentication. Keep this personal server on loopback. Microphone capture needs a secure browser context, such as localhost or HTTPS. You can speak without capture.

**Settings → Backup & sync → Connect this browser** enables Neon sync for this profile. Changes are debounced. The app reads the latest revision on startup, reconnection and Sync now. A single row in public.kaikou_progress_v1 holds the progress snapshot. Conflicting updates trigger a new read and merge. Local bookmarks take priority when this profile already has progress. Audio, API keys, chat history and textbook files are excluded. Pause sync leaves the saved snapshot in place. The database is shared by all connected browsers on this private installation. Anyone with local access to this app can connect to that profile.

## Run again

In PowerShell in this directory, use `npm.cmd run play` to serve the existing production build on 127.0.0.1 port 3211. If the site is already running, just open it. Rebuild after source or book changes with `npm.cmd run build`. Windows needs permission to create a package junction under the build directory for the native speech library. For development run `npm.cmd run dev -- --hostname 127.0.0.1`.

## Private Vercel deployment

1. On the laptop with the extracted lessons and dictionary, run `npm.cmd run pack:study` once (already done for the current lessons). It writes `lessons.enc` and creates `.env.vercel.local` if missing. Back up the latter privately. Repack after changing the source data.
2. In Vercel project settings, add `STUDY_KEY` and `STUDY_PASSWORD` from that file as separate environment variables for Production. Only enable them for trusted builds. Leave the automatic Vercel system variables enabled. Optional sync uses `DB_URL` and tutoring uses `GEMINI_API_1`.
3. Commit the encrypted file alongside the code. Keep the environment files and study-data directory out of Git. Use `npm run build` so the prebuild script restores the files. Redeploy the updated commit.
4. Open the HTTPS site in a private window and check that it challenges you before displaying any content. Sign in as `kaikou` with `STUDY_PASSWORD`. Keep this password private. Anyone with it can read the lessons and access enabled services. Close all private windows to clear the browser's saved session.

On Vercel, `npm run build` loads the platform's optional Sherpa package and runs `scripts/voice.py` with Python 3. The script downloads the Mandarin model from GitHub and checks its SHA-256 before extraction. Keep optional npm dependencies enabled. No speech API key is needed. The protected `/api/say` route uses the model for all voice settings when original recordings are absent. The original MP3 library stays on the laptop. An installed Mandarin device voice is a backup if the server is unreachable.

## Private data and recovery

The installed study data and voice live under `study-data/`, outside version control. A clean checkout needs these assets restored before building. The Next.js client includes the study text. Do not publish this build or its chunks as a public site.

- Install the packages from the lockfile using `npm.cmd ci --legacy-peer-deps`. Include optional dependencies to enable the native voice on supported systems.
- With Python 3.12 and `pdfplumber==0.11.9`, run `python scripts/books.py --refresh`. This reads the five HSK PDFs in order, combines character mappings from matching fonts, checks per-book counts and regenerates the local JSON files. The intermediate extraction cache lives in `../tmp/pdfs/`. Use the supplied editions. Different layouts need review.
- To restore the local dictionary and human recordings, download [audio-cmn](https://codeload.github.com/hugolpz/audio-cmn/zip/refs/heads/master), [CC-CEDICT](https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.zip) and [Mandarin Sounds](https://www.chinese-lessons.com/sounds/Mandarin_sounds.zip). Save as `mandarin-voices.zip`, `cedict.zip` and `lessons.zip` in the sibling tmp directory. Run `python scripts/prepare-lookup.py ../tmp/mandarin-voices.zip ../tmp/cedict.zip ../tmp/lessons.zip` and restart the server. The script packs unchanged MP3 bytes into `mandarin.bin` and indexes them in `clips.json`. The optional last archive adds four neutral syllables.
- HSK recordings by Yue Tan and syllable recordings by Chen Wang via [audio-cmn](https://github.com/hugolpz/audio-cmn), CC BY-SA. Neutral le, de, me and ne by [Chinese Lessons](https://www.chinese-lessons.com/sounds/Mandarin_sounds.zip), [CC BY-NC-ND 3.0 US](https://creativecommons.org/licenses/by-nc-nd/3.0/us/) per the [audio pack credits](https://github.com/trevorld/mandarin_audio_utilities/blob/master/cc_README.rst). Use privately for noncommercial learning. The dictionary index `glosses.json` contains selected, shortened and reordered definitions from the [CC-CEDICT community via MDBG](https://www.mdbg.net/chinese/dictionary?page=cc-cedict), under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Run `python scripts/voice.py` to restore the local voice if missing. This fetches the [Mandarin VITS model distributed by sherpa-onnx](https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/vits.html), checks the archive and installs the six required data files. No download is needed for day-to-day playback. The default female voice (speaker 0) and lower voice (speaker 10) use local synthesis. Saved voice choices are preserved. Choose Original recordings in Listening or Think to prefer the recorded MP3s when available. If unavailable, a local Mandarin speech voice on the device can act as a fallback. No recorded audio is sent to this route.
- Use `npm.cmd test`, `npm.cmd run lint` and `npm.cmd run build`. With the server running and Playwright available to Node, run `node scripts/browser-test.cjs` and `node scripts/arcade-test.cjs`. Tests use Chrome's fake microphone and fresh profiles. They leave real progress alone.

## Coverage and limits

| Book | Imported entries | Examples | Grammar tasks | Story scenes |
| --- | ---: | ---: | ---: | ---: |
| HSK 1 | 501 | 534 | 20 | 9 |
| HSK 2 | 766 | 863 | 20 | 2 |
| HSK 3 | 962 | 1,085 | 20 | 2 |
| HSK 4 | 1,005 | 1,123 | 20 | 2 |
| HSK 5 | 1,066 | 1,222 | 20 | 2 |

These are entries in the supplied books. The same spelling can appear more than once. Separate IDs preserve split a/b readings and uses. The first book skips 378 on printed page 80. Sentence pinyin and synthesized audio are generated. Spot checks and automatic tests do not replace editorial review. Original book errors can remain.

All 4,827 vocabulary examples have a free editor. The app suggests substitutions for 2,617 of them. The remaining examples use manual changes. Automatic substitutions are ideas to check for meaning and grammar. The 100 grammar activities use original exercise sentences keyed to the printed topics. The 17 book-based scenes plus First hello have scripted paths and optional Gemini voice coaching. No login or formal pronunciation grading is provided.

## Listening, Think and voice feedback

Each level has six **Listening** activities and six **Think** activities. The first four on each page are available before studying any vocabulary. Choose an HSK level to change the stories, book recordings, difficulty of the clues and length of the sequences.

- **Story radio** plays one of 12 stories from Reading at your level. Listen for two details. After each answer you can hear the supporting sentence and see its translation.
- **Find the line** plays four sentences per book pack. Pick the matching Chinese text. The 433 packs correspond to Reading → Book practice.
- **Station clock** and **At the till** generate new rounds of departure times and prices. Later levels include changed departures and discounted prices.
- **Catch the word** and **Follow the sentence** use studied entries across all five books. Study at least two distinct words to unlock them.
- **Where is it?**, **Fill the basket**, **Change of plans** and **Memory shelf** give you tasks in Mandarin. Use position clues, quantities, revised times and recall of a hidden row of objects.
- **Night market** retains the two original roles. Five correct first attempts out of six unlock more quantities, up to three per item.

In the new activities a check mark means a completed round. Missed items return once. Only first attempts in Listening count towards learning memory. Story radio and Find the line suggest an unfinished item, then the least recently finished item. The selectors let you revisit any story or pack. Completion history is saved per level in progress and backups, separately from reading stamps. These activities leave vocabulary marks and review dates alone.

**Record myself** captures up to 12 seconds locally. **Analyze pronunciation** explicitly sends the selected take as mono WAV to Google Gemini via the private tutor route. The expected phrase stays in the browser during this check. Gemini estimates the spoken syllables and tones and the app compares them locally. An estimate can miss tone errors or mishear speech. No grades, recordings or transcripts from this check are saved in learner memory or backups. To practice privately, use only playback and self-comparison. No Google voice conversation is opened.
