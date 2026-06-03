# Football Team Mini Program Pixel Design

## Goal

Build a high-fidelity web prototype for an American football team management WeChat mini program. The product helps players handle leave requests and check-ins, while helping admins confirm real attendance and track water-crate penalties for unexcused absences.

The prototype should feel like a unified team product, not a generic dashboard. The visual identity follows the team's pixelized logo direction: deep-blue football player silhouettes, warm off-white surfaces, crisp pixel edges, and restrained athletic accents.

## Scope

The prototype covers these core flows:

- Player home for the weekly Sunday major training.
- Automatic leave request before training.
- Location check-in that records "arrived, pending confirmation."
- Admin confirmation of effective attendance after training.
- Separate attendance stats: total attendance, major-training attendance, and small-training attendance.
- Admin-created small training sessions for non-Sunday sessions.
- Automatic water-crate penalty for players who did not request leave and were not confirmed as effectively attended.
- Public team water board with pixel wanted-notice treatment.
- Admin settlement actions for water penalties.
- Invite/QR join flow at concept level: players apply, admin confirms membership.

Out of scope for the prototype:

- Real WeChat authentication.
- Real GPS SDK integration.
- Real backend persistence.
- Payment or purchase tracking.
- Push notifications.
- Full role-based security implementation.

## Product Rules

The weekly major training is fixed on Sunday. Admins can create additional small training sessions.

Leave requests are automatically approved. The main purpose is to prevent players from skipping training without notice, not to run an approval workflow.

Location check-in does not count as attendance by itself. It only changes a player's training state to "arrived, pending confirmation."

After training, an admin reviews the session roster and confirms effective attendance. Only confirmed effective attendance counts toward stats.

When a session is settled, players who have neither approved leave nor confirmed effective attendance receive one water-crate penalty.

Water penalties are visible to the team through a public water board and pixel wanted-notice treatment. Only admins can settle, waive, or otherwise update penalty state.

## Core States

Training session:

- Upcoming
- Check-in open
- Awaiting admin confirmation
- Settled

Player session record:

- Not responded
- Leave approved
- Arrived pending confirmation
- Effective attendance
- Absent without leave

Water penalty:

- Owed
- Settled
- Waived

## Screens

### Player Home

The first screen is the usable mini-program home, not a landing page. It shows the next Sunday major training, current status, and primary actions:

- Request leave
- Location check-in
- View my stats
- View water board

The home also shows a compact team reservoir summary, such as current owed crates for the week.

### My Stats

The player stats screen shows:

- Total attendance
- Major-training attendance
- Small-training attendance
- Recent session history
- Current owed water crates, if any

Water crate icons remain attached to the player's record while penalties are owed.

### Water Board

The water board is public to team members. It contains:

- Pixel wanted-notice feature card for new unexcused absences.
- Team reservoir count.
- Player list with owed crate icons.
- Settled state shown clearly, without deleting history.

The tone should be humorous and theatrical, but not mean-spirited.

### Admin Training Console

Admins can:

- View the Sunday major training.
- Create a small training.
- See leave, arrived pending confirmation, and missing players.
- Batch confirm effective attendance.
- Mark a checked-in player as not effectively attended if needed.
- Settle the session and generate water penalties.

### Admin Water Console

Admins can:

- View all owed crates.
- Set a penalty as settled.
- Waive a penalty.
- See penalty history by player.

## Visual Direction

The entire prototype uses one unified pixel sports identity based on the team logo.

Core style:

- Deep-blue football player silhouette language.
- Warm off-white background.
- Square pixel edges and stepped corners.
- Clean sports HUD structure.
- Small field-line and pixel-grid details.
- Fewer decorative elements on admin pages.
- More theatrical poster treatment only on water penalties.

Palette:

- Warm off-white: `#F4EAD2`
- Carbon black: `#171717`
- Team deep blue: `#0E4694`
- Turf green: `#237A46`
- Scoreboard yellow: `#F5B82E`
- Water blue: `#2AA7D8`
- Alert red: `#D93A2E`
- Admin dark panel: `#14211B`

The app must not use separate unrelated color schemes for player, admin, and penalty pages. Differences come from proportion and emphasis, not different palettes.

## Logo/Icon Direction

The mini-program icon should use a pixel-art conversion of the team logo's three football player silhouettes.

Requirements:

- Remove the outer frame entirely.
- Keep the three-player arrangement recognizable.
- Use deep team blue as the primary silhouette color.
- Prefer a clean warm off-white background.
- Optional turf-green pixels can be used sparingly for brand support.
- No text in the icon.
- Readable at small app-icon size.

## Frontend Prototype Approach

Because there is no existing app source in the workspace, implement as a standalone frontend prototype.

Recommended implementation:

- Static HTML/CSS/JavaScript or a lightweight Vite app.
- Mobile-first viewport sized like a WeChat mini program.
- Interactive tabs for Player, Water Board, Admin, and Stats.
- Mock data stored in JavaScript objects.
- Admin actions update local mock state so flows can be demonstrated.

Use code-native CSS/SVG/pixel blocks for UI details. Raster image generation is only needed for logo/icon assets or optional art boards.

## Error And Empty States

The prototype should include clear states for:

- No upcoming small training.
- Already requested leave.
- Check-in outside allowed window or area, represented as a UI state only.
- Admin settlement already completed.
- No owed water crates.

## Verification

Before delivery:

- Run the local prototype.
- Inspect desktop and mobile-sized views.
- Verify text fits inside buttons and cards.
- Verify the main flows update visible state:
  - request leave
  - check in
  - admin confirm attendance
  - settle session
  - generate and settle water penalty
- Check that the palette remains unified across all screens.

