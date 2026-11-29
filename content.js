// Chat Off for YouTube: live chat starts closed. YouTube's own controls still reopen it.
//
// While <html data-chat-off> is set, content.css keeps an open chat out of sight.
// We close the chat with YouTube's own button (so the player gets the space back),
// then remove the mark and stop watching the page until the next navigation.

const root = document.documentElement;
const observer = new MutationObserver(closeChat);
let clicked = false;
let giveUp;

function closeChat() {
  const chat = document.querySelector('ytd-live-chat-frame#chat');
  if (!chat) return;
  if (chat.hasAttribute('collapsed')) {
    // YouTube reuses the chat element between videos, so a closed state can be left
    // over from the previous stream; YouTube reopens it shortly after navigating.
    if (clicked) stop();
    return;
  }
  const button = chat.querySelector('#show-hide-button button');
  if (button && !clicked) {
    clicked = true;
    button.click();
  }
}

function start() {
  clearTimeout(giveUp);
  clicked = false;
  root.setAttribute('data-chat-off', '');
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['collapsed'] });
  closeChat();
}

function stop() {
  clearTimeout(giveUp);
  observer.disconnect();
  root.removeAttribute('data-chat-off');
}

start();
document.addEventListener('yt-navigate-start', start);
// Pages without a chat (or whose chat never opens) must not keep the mark,
// otherwise the CSS would hide a chat the user opens later.
document.addEventListener('yt-navigate-finish', () => {
  clearTimeout(giveUp);
  giveUp = setTimeout(stop, 3000);
});
