// Chat Off for YouTube: live chat starts closed. YouTube's own controls still reopen it.
//
// After each page load or in-app navigation we keep closing the chat with YouTube's own
// button (so the player gets the space back) while content.css keeps an open chat out of
// sight. YouTube reuses the chat element between videos and resets it shortly after
// navigating, so "closed" is not final: we stay on duty until the user's first click,
// or 3 seconds after the page has settled, then get out of the way.

(() => {
  const root = document.documentElement;
  const observer = new MutationObserver(closeChat);
  let giveUp;

  function closeChat() {
    const chat = document.querySelector('ytd-live-chat-frame#chat');
    if (chat && !chat.hasAttribute('collapsed')) {
      chat.querySelector('#show-hide-button button')?.click();
    }
  }

  function start() {
    clearTimeout(giveUp);
    root.setAttribute('data-chat-off', '');
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['collapsed'] });
    closeChat();
  }

  function stop() {
    clearTimeout(giveUp);
    observer.disconnect();
    root.removeAttribute('data-chat-off');
  }

  // Background tabs may not render the chat until they are shown, so only count visible time.
  function stopSoon() {
    clearTimeout(giveUp);
    giveUp = setTimeout(() => {
      if (document.hidden) document.addEventListener('visibilitychange', stopSoon, { once: true });
      else stop();
    }, 3000);
  }

  start();
  document.addEventListener('yt-navigate-start', start);
  document.addEventListener('yt-navigate-finish', stopSoon);
  // Once the chat is closed, the user's first click hands control back to YouTube's own
  // controls ("Open panel", the fullscreen chat button).
  document.addEventListener('pointerdown', (event) => {
    if (event.isTrusted && document.querySelector('ytd-live-chat-frame#chat[collapsed]')) stop();
  }, true);
})();
