// Comments by giscus (https://giscus.app): each post's thread is a GitHub Discussion in the site's repository.
// The page contacts giscus.app only after the reader presses "Show comments". No script from giscus.app runs here:
// this file builds the comment frame as giscus's client.js does and answers the same messages, so it must follow
// when giscus changes them (client.ts in github.com/giscus/giscus).
const holder = document.querySelector("[data-comments]");

if (holder) {
  const root = document.documentElement;
  const giscusOrigin = "https://giscus.app";
  const sessionKey = "giscus-session"; // where client.js keeps the sign-in session, so earlier sign-ins still count
  const errorLine = document.querySelector("#comments-error");
  const siteTheme = () => (root.dataset.theme === "dark" ? "dark" : "light");
  // Site storage can be blocked; comments then still work, but the reader is not kept signed in.
  const storage = (use) => {
    try {
      return use(localStorage);
    } catch {
      return null;
    }
  };
  let frame = null;
  let frameTheme = null; // the theme in the frame's address
  let themeMoved = false; // the site theme has differed from frameTheme, so the frame must be told
  let listening = false; // the frame has sent a message, so it is there to receive ours
  let silenceTimer = null;

  // Back from GitHub's sign-in page, the address carries the session: keep it for later visits and take it out of
  // the address, so that the reader cannot pass it on by sharing the link.
  const address = new URL(location.href);
  const returning = address.searchParams.has("giscus");
  const addressSession = address.searchParams.get("giscus") || "";
  if (addressSession) storage((store) => store.setItem(sessionKey, JSON.stringify(addressSession)));
  if (returning) {
    address.searchParams.delete("giscus");
    history.replaceState(null, "", address);
  }

  // Tell the frame the site's theme. This runs on a theme change and on every message from the frame:
  // a frame that has just loaded announces itself with a message and gets the current theme back.
  // The frame sends messages only for its height, sign-out, and errors, so an answer never starts a loop.
  const sendTheme = () => {
    if (frameTheme !== null && siteTheme() !== frameTheme) themeMoved = true;
    if (!listening || !themeMoved) return;
    frame.contentWindow.postMessage({ giscus: { setConfig: { theme: siteTheme() } } }, giscusOrigin);
  };

  // Load the frame, or load it again without a session (no argument) after sign-out or a rejected session.
  // The parameters are those client.js sends, in the same order. The thread belongs to the post's own address
  // (term), matched exactly (strict). backLink names the live post, or a first comment written from a local
  // preview would leave a localhost link in the thread for good.
  const showFrame = (session) => {
    frameTheme = siteTheme();
    themeMoved = false;
    listening = false;
    const page = new URL(location.href);
    page.hash = "";
    const params = {
      origin: `${page}#${holder.id}`, // where GitHub's sign-in returns to
      session,
      theme: frameTheme,
      reactionsEnabled: "1",
      emitMetadata: "0",
      inputPosition: "bottom",
      repo: holder.dataset.repo,
      repoId: holder.dataset.repoId,
      category: holder.dataset.category,
      categoryId: holder.dataset.categoryId,
      strict: "1",
      description: document.querySelector("meta[property='og:description'],meta[name='description']")?.content || "",
      backLink: holder.dataset.backlink,
      term: holder.dataset.term,
    };
    if (session === undefined) delete params.session;
    const src = `${giscusOrigin}/${holder.dataset.lang}/widget?${new URLSearchParams(params)}`;
    if (frame) {
      frame.src = src;
      return;
    }
    frame = document.createElement("iframe");
    frame.className = "giscus-frame giscus-frame--loading";
    frame.title = "Comments";
    frame.setAttribute("scrolling", "no");
    frame.allow = "clipboard-write";
    frame.src = src;
    frame.addEventListener("load", () => frame.classList.remove("giscus-frame--loading"));
    holder.replaceChildren(frame);
  };

  window.addEventListener("message", (event) => {
    if (event.origin !== giscusOrigin || !frame || event.source !== frame.contentWindow) return;
    const message = event.data?.giscus;
    if (typeof message !== "object" || message === null) return;
    listening = true;
    clearTimeout(silenceTimer);
    errorLine.hidden = true;
    if (message.resizeHeight) frame.style.height = `${message.resizeHeight}px`;
    // On sign-out, or when giscus rejects the saved session, forget it and load the frame signed out.
    const badSession = /Bad credentials|Invalid state value|State has expired/.test(message.error ?? "");
    if (message.signOut || (badSession && storage((store) => store.getItem(sessionKey)) !== null)) {
      storage((store) => store.removeItem(sessionKey));
      showFrame();
      return;
    }
    sendTheme();
  });
  new MutationObserver(sendTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  const load = () => {
    // A stored session that does not parse is dropped, as client.js does.
    const savedSession = storage((store) => {
      try {
        return JSON.parse(store.getItem(sessionKey));
      } catch {
        store.removeItem(sessionKey);
        return null;
      }
    });
    showFrame(addressSession || savedSession || "");
    // The frame can fail without an error event (a site that giscus.json does not list, a blocked frame);
    // it then never sends a message. A healthy frame may also stay silent until it is on screen, so count
    // the ten seconds only while the comments are in view.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        clearTimeout(silenceTimer);
        if (!listening && entries.some((entry) => entry.isIntersecting)) {
          silenceTimer = setTimeout(() => (errorLine.hidden = false), 10000);
        }
      }).observe(holder);
    }
  };

  if (returning) {
    // Back from the sign-in: load now, so that the reader lands in the comment box.
    load();
  } else {
    // The choice is not remembered: every post page waits for its own press. A remembered choice would let later
    // pages, and every unpublished post in a local preview, contact giscus.app without one.
    holder.querySelector("[data-comments-show]").addEventListener("click", () => {
      load();
      frame.focus({ preventScroll: true }); // the button is gone; keep keyboard focus at the comments
    });
  }
}
