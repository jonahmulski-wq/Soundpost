# Soundpost: Known Issues

Last updated December 9, 2026. Bugs, things to confirm, and diagnosis notes. Log new problems under Open right away; move them to Resolved when fixed or closed. Ideas are in the Feature Guide; next steps and plans are in the project's To-Do and Plans.

This repo is public: no personal names, emails or other personal details here.

## Open

### Octave layer: fast trill-like waver (fix on test page, waiting for phone test)
Dec 9, 2026, test video SP-SEAP (octave higher).

- Heard: on some notes the added octave flutters quickly. Measured: its level swings 44-50% at 22 Hz on notes near 342 and 385 Hz; the original note only has gentle 5 Hz vibrato; a note near 288 Hz is clean.
- Cause: `pitch()` in `src/effects.js` overlapped 90 ms slices without lining them up, so neighbouring slices fought about 22 times a second (also on steady computer tones, higher and lower).
- Fix: 60 ms slices, each nudged up to 12 ms to line up with the one before. Container: 0% swing on steady tones; on the three test clips the added octave flutters about as much as the original recording. Takes longer: about 3 s for a 2 minute clip on the build computer, reused while only other settings change.
- To confirm on the phone: waver gone (higher and lower), no new roughness, processing wait on long clips.

### Old trim handles stay on screen during a re-recording
Nov 28, 2026, test page V7.6, Samsung phone, screenshots; diagnosis in progress, no test ID.

- First recording is clean. After tapping Record again and confirming discard, the old trim handles and trim section ("Keeping 0.00s to 1.44s of 1.4s") stay visible while recording, and Preview looks enabled.
- Cause (checked in `src/record.js`): starting a new recording did not reset the previous take's trim box, buttons or player. Fix pushed to the test page Nov 28: once the mic is on, the screen resets to the first-load look.
- Phone test Nov 28, 3:10: handles still showed (trim box and buttons were fixed). Real cause: `drawLive()` resized the canvas only when its width changed, so the taller trim drawing was kept and only its top part cleared.
- Second fix pushed Nov 28; reproduced and confirmed fixed in the container at 3x screen scale. Waiting for the phone test.

### V7 changes not yet tested on the phone
The new playback bar, the trim zoom, the 2x2 audio buttons, the video motion choices, and the scroll to the finished video (testing on a Samsung Galaxy S24+ in Chrome).

### Smarter Repeat still needs tuning on real recordings (Nov 26)
The clip where notes stepped on each other, and echo/reverb and room noise against the "quiet" level. (103 BPM is confirmed correct, not 52.) Details in Build Notes.

### Recordings can come out quiet
Two test MP3s measured -24 and -27 LUFS, and a few sharp peaks hit the cap. The gentle limiter (Future ideas in the Feature Guide) is the fix idea.

### "Tame harsh notes" adds background noise
Above about a third of the slider it adds a lot of noise. The compressor squashes the loud notes, then the app raises the whole clip back to a normal loudness, which also raises the quiet background. It also cannot repair real clipping. Ideas: cap the slider lower, limit how much the app raises the level afterward, or add a noise gate (see Future ideas in the Feature Guide).

### Download Video wraps on narrower phones
It drops below Share Video, and the layout feels a bit clunky. Fallback idea: stack all three video buttons in one column.

### Make Video once made the page jump up on the phone
The auto-scroll should cover it, but this is not confirmed.

### Some browsers can only make WebM video
Instagram may reject it. Chrome on a recent Android and Safari on iPhone should make MP4.

### iPhone testing is still limited
So far the iPhone tester's video tests. The hidden mute and menu buttons on the audio bar don't apply there. iPhones only report "iPhone" plus the iOS version, not the exact model.

### Sound in the app's own preview on iPhone
Still to be confirmed after the no-sound fix.

## Resolved

### RESOLVED on test page (Dec 8, 2026): own photo stayed selected after switching Plan to Free
Found in a code review and container test (old build): an uploaded photo stayed in use after switching the test page from Paid to Free. Cause: the plan switch only reset drop-downs. Fix: it now goes back to the first free picture. Test page only (live has no switch).

### Low cut did not help with fan noise (Dec 6, 2026) - closed, feature removed
Two phone tests (fan on, Low Cut off vs on, then Light 70 / Medium 120 / Strong 200 Hz). The filter worked (Strong cut below 70 Hz by about 40 dB), but fan noise sits at 150-500 Hz, in the flute's range, so no cutoff removes it without thinning the music. Low cut removed from the test page Dec 6. A noise reducer that learns the fan from a quiet stretch sounded good in a container experiment; saved as an idea in the Feature Guide (Noise reduction), not built.

### RESOLVED on test page (Nov 28): slight tick or pause in zoom and pan videos
- Cause of most of it: the app forced a keyframe every 2 s (since V7.2), and picture detail jumped there (SP-8RBF, SHH5, 6H7P, WJQ2, DFTE, F67B, PJE9). Changed to every 10 s (commit 24f2880, quality unchanged).
- Re-test: over-10 s videos (SP-78K7, P3H3) and short zooms (SP-Q9RL, VEZ8) no tick; a short pan (SP-3HGV or TQ73) still ticked in some players but not another. A longer and a shorter video sent to WhatsApp both played smoothly, so what remained is most likely the player. All files had even 33.3 ms frames.
- The file split into `src/` (Nov 28) was not the cause: the encoding and motion code did not change.
- If it comes back: try a slower pan on short clips or 60 frames a second.

### RESOLVED: test log rows from real phones
Rows from real phones have since reached the Sheet. Was: test log not yet confirmed from a real phone.

### RESOLVED (Nov 22, WebCodecs and WebGL, next entry): video can look stuttery
The test log is meant to help track this down. Clue from a video shared on Nov 15: its frames were spaced unevenly (10 to 60 ms apart instead of a steady 33 ms), so the phone may be dropping or bunching frames while it records. The separate jumpy-zoom problem (whole-pixel steps) was fixed in V7.

### RESOLVED on test page (Nov 22 to 23): video jitter and iPhone no-sound
Still to confirm: sound in the in-app preview.

- **Nov 20.** iPhone tester's videos (SP-4TVJ, SP-9RYB, sent by WhatsApp and email) look jumpy. The test log shows the app drew smoothly at about 60 frames a second with no late frames (longest pause 25 to 31 ms), but the saved files have frames spaced 16.7 to 55 ms apart instead of a steady 33.3 ms. The original email file (720 px) is uneven too, and the WhatsApp copy snaps the same frames to 33 ms steps with 50 ms stalls, so WhatsApp is not the cause. Likely cause: `captureStream(30)` samples the canvas on its own timer and MediaRecorder stamps frames in real time. Android video not measured yet. Plan: build a WebCodecs export in test V7.2 (exact frame times, faster than real time, suits Capacitor), keep the old method as a fallback, and re-test on iPhone.
- **Nov 21.** V7.2 built. Each frame is drawn at an exact time and encoded with WebCodecs (H.264 + AAC), then packed into an MP4 inside the app; the old recorder runs only if WebCodecs or AAC encoding is missing or fails. New test log columns: Video Method, Fallback Reason, Encode s. Container check: frames exactly 33.3 ms apart, file decodes cleanly, 6 s clip made in 1.5 s. Next: test on Android (S24+) and the tester's iPhone; check the log says WebCodecs (iPhone needs iOS 26 for AAC encoding, older iOS will fall back).
- **Nov 22, SP-U7YG** (iPhone iOS 27, Chrome, V7.2): WebCodecs worked and the jitter is fixed (WhatsApp copy: all 1,366 frames exactly 33.3 ms apart, made in 5 s vs 77 s before). New problem: NO SOUND. The WhatsApp copy has no audio track at all. Likely cause: the iPhone's AAC encoder hands back setup data the app copied into the MP4 as-is, so WhatsApp couldn't read the audio and dropped it (not confirmed; the original file is needed). Fix in test V7.3: the app writes the AAC setup itself, strips ADTS headers, checks audio length, and test-decodes the first second; if anything fails it uses the old recorder instead of a silent video. New log columns: AAC Setup, Audio Chunks, Audio Check. Next: re-test V7.3 on the iPhone, check sound in the app's preview and after sharing, and send the original file (Download, then Files or AirDrop, or WhatsApp as Document).
- **Nov 22, later.** SP-U7YG still looks jittery. Frame times are perfect, so the cause is the picture content: 1,106 of 1,365 frames are identical to the one before, and the image changes in jumps about every 7 frames mid-video, which matches the zoom moving exactly 1 whole pixel at a time (Fast zoom over 45 s moves about 0.15 px per frame). Likely cause: on iPhone, the canvas drawing snaps the picture to whole pixels, so slow zooms and pans move in steps. This probably caused part of the V7.1 iPhone jitter too. Options: (A) draw the motion with WebGL, which moves smoothly by fractions of a pixel on every browser; (B) a small Canvas 2D change (draw with a transform) that may or may not fix it on iPhone; plus a test-only check that logs whether the phone snaps to whole pixels. A was chosen. Test V7.4: zoom/pan drawn with WebGL (2D canvas kept only as backup), used by both video methods; new log column Motion Draw (WebGL or Canvas). Container check: same framing as before, smooth motion. Next: test V7.4 on the iPhone with a slow zoom on a long clip (sound and smoothness, both in the app preview and after WhatsApp) and send the original file. Use a native plugin only if WebCodecs is weak on one platform.
- **Nov 22, SP-3VP7** (iPhone iOS 27, Chrome, V7.4, WebCodecs + WebGL; file is a 576 px WhatsApp copy): looks and sounds good with no jitter, and the file agrees. All 750 frames are exactly 33.3 ms apart, matching the log (749 planned, 750 drawn). Only 2 repeated frames before the last second (V7.2 had 1,106 of 1,365), so the whole-pixel stepping is fixed. AAC audio track is present (24.98 s against 25.0 s of video) and levels match the log (mean -18.5 dB, peak -7.0 dB; log says -18.4 and -7.2). Minor, not a bug: the picture stops moving about 1 s before the end, because the zoom is timed to the 23.2 s of kept audio while the video runs 25.0 s (about 1.3 s of near-silence at the end, probably the echo tail). The owner likes this: it gives the video a finished feel, so keep it as is (do not stretch the zoom).
- **Nov 23.** The original emailed file is confirmed good too (720 x 720, 750 frames all exactly 33.3 ms apart, mono AAC, size matches the log's 4,087 KB, levels -18.4 / -7.1 dB). The WhatsApp copy was re-encoded to 576 x 576 with stereo audio but kept the same timing, so WhatsApp does not hurt this video. Still to confirm: sound in the in-app preview.

### CLOSED, not a Soundpost fault (Nov 25): video looks poor in Google Messages
Workaround is in the Troubleshooting doc. Not tested: sharing from Files or Gallery, or to another person.

- **Nov 24, SP-TT7H** (S24+, Chrome, V7.6, square, zoom out, water on, WebCodecs, 7,301 KB, 572 frames, Audio Check OK; logged as shared three times). The same post looked and sounded good on Instagram and WhatsApp but poor in Google Messages. Evidence is a screen recording of the playback in Messages (1080 x 2340), not the received file: the picture is soft and blocky, and when paused or ended, smeared bands show along the right and bottom edges. Likely cause, not confirmed: Google Messages shrinking the video (an MMS chat, or the HD optimized setting instead of HD+ original quality); the edge smear is probably its player showing the padding of a small video. Plan: check whether the chat is RCS or MMS, resend with HD+, and compare the video saved from Messages plus the original download.
- **Nov 24 update.** The chat is RCS (a self-chat). The copy saved from Messages measures 180 x 180, 10 frames a second, 191 frames evenly spaced, H.264 about 396 kbps, mono AAC 44.1 kHz about 33 kbps, 1,013 KB for 19.1 s (log: 7,301 KB, 30 frames a second); mean level -18.5 dB, peak -5.1 dB. So Messages shrank it to about 1 MB even over RCS. Not yet known: whether HD+ was on, and whether sharing from another app or the self-chat causes it. Next: attach the downloaded original inside Messages with HD+; test whether a video made under 1 MB passes through unchanged (idea: a smaller version for texting, under discussion, not built).
- **Later Nov 24.** The video was downloaded, then shared to the same self-chat, and it looked the same as the original, so the in-app Share path is the main suspect. Code check of the test page: Share Video sends the file with type video/mp4 plus a codecs list, and adds the title "My Soundpost recording". Possible causes, not confirmed: the title reaches Messages as a subject and pushes it into MMS-style compression; the long file type confuses Messages; or Messages treats shares from other apps differently or without HD+. The test was approved: the test page (still V7.6) shares the video with no title and typed plain video/mp4; new log column Share Style. MP3 sharing is unchanged. If it makes no difference, put the title back.
- **Nov 25, SP-RLNW** (log: Share Style No title, video/mp4, 4,406 KB): same low quality in Google Messages, so the title and file type are not the cause. Both put back on the test page, which also removes the Share Style column from new rows. Next: find out whether the good-looking send was attached from inside Messages or shared from the phone's Files or Gallery app.
- **Nov 25, later.** Downloading the video and then sending it with Messages looks okay, but the smear on pause still shows. Conclusion so far: both look like Google Messages behavior (the smear in its player; the heavy shrinking when the video comes in through Share), not a Soundpost fault. Workaround added to the Troubleshooting doc: download, then attach inside Messages.

### RESOLVED, not an app bug (Nov 23): recording level changes at the start (Bluetooth mic)
Follow-up (log the mic's device name) is in To-Do and Plans.

- Phone tests on the Galaxy S24+ (Chrome 157). Flute clips SP-2XQU and SP-JXUP: the waveform is loud and dynamic at the start, then flattens. In SP-JXUP the held E6 note (about 1300 Hz) dropped about 13 dB within a quarter second at 5 s, then stayed within about 2 dB.
- Tone generator test SP-PYXY (E6, 1320 Hz): a sharp spike at the start, then the level settles about 2 to 2.5 dB over about a second, then stays flat within 0.1 dB. The same tone recorded in another recorder app (E6 2.m4a) settled about 2.5 dB in 0.4 s, so it is not Soundpost's code or effects (the waveform on screen is the raw recording, and effects were off).
- Likely cause (a guess, not yet confirmed at the time): the recordings went through Samsung Bluetooth headphones, whose mic path levels the sound. Part of the flute drop may also be breath pressure. Plan: repeat the tone test and a flute note with the headphones disconnected, in Soundpost and in another recorder, and compare. Test V7.5 logs Mic Auto Gain, Mic Noise Suppression, Mic Echo Cancel and Mic Name (what Chrome actually applied).
- **Nov 23, flute A/B test** (same phone, V7.5): SP-EQB2 without the headphones (recorded first) against SP-FN9E with them. Level measured every half second. EQB2 stays steady, about -22 to -16 dB through the note. FN9E opens with a burst around -13 to -19 dB, then the note settles about 25 to 30 dB lower (about -50 to -37 dB, creeping up slowly), with stretches of digital silence (about -100 dB) between sounds. So the loud start and the settling come with the Bluetooth headphones' mic, not Soundpost's code. Caveat: one pair, two different performances, so not a controlled test yet. Neither ID was in the Test Log when checked (latest rows were SP-2XQU and SP-JXUP), and the Mic columns looked blank on every V7.5 row. Next: reload the test page and confirm the Mic columns fill in; repeat the tone generator test without the headphones and compare with SP-PYXY.
- **Nov 23, second A/B pair** (about 9 s each, both MP3): SP-UP6D without the headphones, SP-VUM2 with them. UP6D has a normal room noise floor (about -70 dB), then holds a flat level of about -16 dB for about 4 s with no spike and no settling. VUM2 is digital silence (about -105 dB) before the sound, then a spike at -14 dB, then drops to about -31 to -53 dB and wanders by several dB; digital silence again after. This repeats the first pair, so the headphone mic is the likely cause (spike, drop, level wobble, and a gate that cuts to silence). Correction: the Mic columns do fill in (the earlier blank look was only the preview of the sheet). SP-UP6D (no headphones) and SP-QQXB (earbuds, tone generator, same placement, 23:04) both show Mic Auto Gain Off, Noise Suppression Off, Echo Cancel Off, Mic Name Default. Raw loudness was -14.1 dB without the earbuds and -22.5 dB with them (about 8 dB quieter), peak -7.9 against -3.1. So Chrome applied no leveling in either case; the leveling and cutoff come from the Bluetooth earbuds' own mic path. Not an app bug. Mic Name only says Default, so it cannot show which mic was used. VUM2's own log row was not checked.
- **Decisions (Nov 23):** (1) log the mic's device name in the test log, to see what testers and users record with (not built yet). (2) No in-app tip about using the phone's own mic, because people may want to use other mics. (3) End-user advice goes in the Troubleshooting for End Users doc, with this as its first entry.
