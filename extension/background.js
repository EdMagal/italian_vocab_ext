const CONTEXT_MENU_ID = "add-to-italian-vocab";
const STORAGE_KEY = "italianWords";

// Create the right-click menu item once, when the extension is installed/updated.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: 'Add "%s" to Italian vocab',
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID) return;

  const word = (info.selectionText || "").trim();
  if (!word) return;

  try {
    const translation = await translateWord(word);
    await saveWord(word, translation);
    notify(`Saved "${word}" → "${translation}"`);
  } catch (err) {
    console.error("Failed to save word:", err);
    notify(`Could not save "${word}": ${err.message}`, true);
  }
});

// Also allow the popup to ask the background worker to translate/save a word
// (useful if you later add a "type a word manually" feature to the popup).
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "ADD_WORD") {
    (async () => {
      try {
        const translation = await translateWord(message.word);
        const entry = await saveWord(message.word, translation);
        sendResponse({ ok: true, entry });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true; // keep the message channel open for the async response
  }
});

async function translateWord(word) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    word
  )}&langpair=it|en`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Translation API error (${res.status})`);

  const data = await res.json();
  const translated = data?.responseData?.translatedText;
  if (!translated) throw new Error("No translation returned");

  return translated;
}

async function saveWord(word, translation) {
  const { [STORAGE_KEY]: words = [] } = await chrome.storage.local.get(
    STORAGE_KEY
  );

  // Avoid duplicates (case-insensitive match on the Italian word).
  const existingIndex = words.findIndex(
    (w) => w.word.toLowerCase() === word.toLowerCase()
  );

  const entry = {
    word,
    translation,
    addedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    words[existingIndex] = entry; // refresh translation/date if re-added
  } else {
    words.unshift(entry); // newest first
  }

  await chrome.storage.local.set({ [STORAGE_KEY]: words });
  return entry;
}

function notify(message, isError = false) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: isError ? "Italian Vocab Saver — Error" : "Italian Vocab Saver",
    message,
  });
}
