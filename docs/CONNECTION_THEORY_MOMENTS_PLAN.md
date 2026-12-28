# Connection Theory Moments — implementation plan

## Product rule
Moments are available after **every completed experience**, not once per year. Each published experience has its own permanent results collection. Opening an older experience must reproduce the same cards and commentary. Cards are generated from that experience's stored results; no cross-experience result mixing.

## Creator experience
1. On each results page, add a clear **Share your results** / **Connection Theory Moments** entry point.
2. Open a Moments Studio scoped to the current experience.
3. Generate a collection of cards for that experience, with individual and group formats where applicable.
4. Let the creator preview, select, save, or share any card. Keep the existing results page, answer details, scoring, and calculations intact.

## Card formats
- Individual spotlight: creator + one respondent, names/photos, compatibility percentage.
- Group overview: overall group score, participant count, experience title.
- Group score roster: all participants and each individual percentage.
- Participant spotlight: one selected participant and their individual percentage.
- Optional category insight card when category scores exist.
Creators choose which participant-level information is published. Never silently expose a full group roster.

## Visual system
- Vertical 9:16 social canvas, designed at 1080 × 1920.
- Bold Spotify Wrapped-inspired scale and composition, using Connection Theory cream, rose, burgundy and restrained antique gold.
- Keep Connection Theory name/mark unmistakable on every card, with a clear create-your-own CTA and public URL to support discovery.
- Use the experience cover image as the visual theme when present. Use readable overlays and contrast protection.
- When no cover exists, select one of several built-in brand backgrounds deterministically per experience/card type. This keeps a set cohesive and prevents the background changing every refresh.
- Use the experience's participant photos only in cards where those people are included.

## Kevin content and expression engine
- Maintain a curated statement library with IDs, scenario tags, score bands, group-size rules, spread/outlier rules, expression key and safe fallback.
- Current first-pass library has 33 original lines. Expand to 30–40 after visual review.
- Select based on mode, score, participant count, score spread/outlier, missing evidence and card type.
- Match each statement to an existing expression asset from `KEVIN_EXPRESSIONS`. Never invent asset paths. The existing unavailable `thinking` image is excluded because it has a baked checkerboard; use a valid existing expression instead.
- Stable hash selection based on experience + response + card type: repeated views of the same card stay consistent, while different experiences/participants can surface different lines.
- Add statement-level tests for score boundaries, group rules, missing scores, expression validity, stable selection and variety.
- Kevin appears on every card as a small but recognizable host signature. His remark is secondary to the score and card headline.

## Rendering and sharing
- Render actual image files, not screenshots of the results page.
- Download each card as PNG.
- Use the Android/browser native share sheet when supported, including a PNG file for WhatsApp and other apps; provide download fallback when file sharing is unavailable.
- Preview before sharing. Sharing must be initiated by the creator and never auto-post.
- Add accessible labels, loading/error states and mobile-first controls.

## Result and card lifecycle

- Cards are derived from the saved results whenever the creator opens that experience's Moments Studio. They are not tied to an annual event or a global collection.
- Selection is deterministic from experience ID, response ID and card type, so the same result produces the same card/remark/theme when reopened.
- Each group participant's compatibility score is calculated with the existing scoring function. The group overall percentage is the arithmetic mean of the valid participant scores and is labelled as an average.
- Group scoreboard cards split into pages of six; together the pages cover every participant. The creator selects participants explicitly before a roster page can be saved/shared.
- Each PNG includes a clear public-site call to action so viewers can start their own experience.

## Data and privacy
- Preserve existing scoring logic and result payloads.
- Verify that cover image URLs are available to the owner results RPC; add a narrowly scoped migration only if needed. Never expose private image or participant data through public RPCs.
- Group roster cards are opt-in per share. Individual cards show only the selected pair.
- No changes to respondent flow, auth, RLS, existing published experiences or production data as part of the frontend feature branch.

## Delivery phases
1. [x] **Foundation:** 33 scenario-aware Kevin statements, expression mapping, deterministic selection and four default themes.
2. [x] **Card model:** twelve individual formats per respondent; twelve group formats plus participant spotlights; group scoreboards paginate in six-person pages.
3. [x] **Studio UI:** per-experience Results page entry point, live preview, card selection and group roster privacy selection.
4. [x] **Image renderer:** 1080×1920 PNG renderer, cover/default backgrounds, Kevin expression and brand signature; creator/respondent portraits where available.
5. [x] **Sharing:** PNG download and native file share with download fallback.
6. [ ] **Verification:** full automated tests, lint, production build, real-device preview, Supabase migration verification and regression checks. Open a preview PR; production merge only after approval.

## Acceptance criteria
- Every completed experience has its own Moments collection, including older experiences.
- Ten completed experiences yield ten separate collections, not one annual collection.
- Individual score cards and group overall + participant score cards are available.
- Creator explicitly chooses which group participant scores are included.
- Cover image wins when present; multiple default themes are available otherwise.
- Kevin appears on every card, with a relevant existing expression and varied scenario-aware remark.
- The same card remains visually/content stable on repeat preview; different cards can vary.
- PNG download works on mobile; native sharing is used when supported.
- Existing score values, answer comparisons, auth, respondent experience and database security remain unchanged.


## Live implementation checklist

- [x] Feature branch created: `feature/connection-theory-moments-engine`.
- [x] Draft PR opened: #18.
- [x] Kevin statement library and expression selector implemented.
- [x] Stable theme selector implemented with cover-first/default fallback.
- [x] Individual card generator implemented (10 formats per completed response).
- [x] Group card generator implemented (10 group formats plus one spotlight per participant).
- [x] Large group scoreboards split into pages of six so no participant is omitted.
- [x] Results page opens a Moments Studio for the current experience only.
- [x] PNG renderer and mobile-native share/download actions implemented.
- [x] Authenticated results RPC migration prepared to return the experience's existing image URLs.
- [x] Run full CI suite: 75 tests pass, lint has 0 errors (6 existing warnings remain), production build passes.
- [ ] Test image rendering with real Supabase Storage images and confirm CORS/download behaviour on Android.
- [ ] Test real individual and group experiences, including large rosters and missing scores.
- [ ] Apply the prepared Supabase migration only as part of the approved production release.
- [ ] Final visual review and production approval.
