# Chat Off for YouTube

A tiny Chrome extension that makes YouTube live chat **start closed** on live streams
(and on chat replays of finished streams). Nothing else changes: open the chat any time
with YouTube's own controls, and it stays open until you switch streams or reload.

- Normal view: **Live chat → Open panel** below the video.
- Fullscreen: the **Live chat** button in the player's top-right actions.

To get YouTube's default back, turn the extension off in `chrome://extensions`
and reload any open YouTube tabs.

## How it works

- `content.css` hides an open chat while the page is marked with `<html data-chat-off>`,
  so the chat never flashes on screen.
- `content.js` marks the page as early as possible and closes the chat with YouTube's own
  close button whenever it opens (so the player gets the space back in fullscreen).
  YouTube reuses the chat between videos and reopens it shortly after navigating, so the
  script stays on duty until your first click or 3 seconds after the page has settled,
  then removes the mark and stops watching. It starts again on every in-app navigation.

No permissions, no background script, no popup, no network requests.

## Install (unpacked)

1. Clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the repository folder.
