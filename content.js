// Chat Off for YouTube: live chat starts closed. YouTube's own controls still reopen it.
//
// After each page load or in-app navigation we keep closing the chat with YouTube's own
// button (so the player gets the space back) while content.css keeps an open chat out of
// sight. YouTube reuses the chat element between videos and reopens it shortly after
// navigating, so "closed" is not final: we stay on duty until the user's first click,
// or 3 seconds after the page has settled, then get out of the way.

(() => {
  const root = document.documentElement;
  let giveUpTimer = null;

  const closeChat = () => {
    const chat = document.querySelector('ytd-live-chat-frame#chat');
    if (chat !== null && !chat.hasAttribute('collapsed')) {
      chat.querySelector('#show-hide-button button')?.click();
    }
  };

  const observer = new MutationObserver(closeChat);

  const start = () => {
    clearTimeout(giveUpTimer);
    root.setAttribute('data-chat-off', '');
    closeChat();
  };

  const stop = () => {
    clearTimeout(giveUpTimer);
    observer.disconnect();
    root.removeAttribute('data-chat-off');
  };

  // Background tabs may not render the chat until they are shown, so only count visible time.
  const stopSoon = () => {
    clearTimeout(giveUpTimer);
    giveUpTimer = setTimeout(() => {
      if (document.hidden) {
        document.addEventListener('visibilitychange', stopSoon, { once: true });
      } else {
        stop();
      }
    }, 3000);
  };

  // The page is rendered. Watch only the small box the chat lives in (it is kept across
  // videos): the chat being inserted, its button appearing, and its "collapsed" flag.
  const onPageReady = () => {
    const chatContainer = document.querySelector('ytd-watch-flexy #chat-container');
    if (chatContainer !== null) {
      observer.observe(chatContainer, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['collapsed'],
      });
    }
    closeChat();
    stopSoon();
  };

  start();
  document.addEventListener('yt-navigate-start', start);
  document.addEventListener('yt-navigate-finish', onPageReady);
  // Once the chat is closed, the user's first click hands control back to YouTube's own
  // controls ("Open panel", the fullscreen chat button).
  document.addEventListener('pointerdown', (event) => {
    if (event.isTrusted && document.querySelector('ytd-live-chat-frame#chat[collapsed]') !== null) {
      stop();
    }
  }, true);
})();
