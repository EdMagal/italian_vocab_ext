import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "italianWords";

export default function App() {
  const [words, setWords] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadWords();
  }, []);

  async function loadWords() {
    setLoading(true);
    const { [STORAGE_KEY]: stored = [] } = await chrome.storage.local.get(
      STORAGE_KEY
    );
    setWords(stored);
    setLoading(false);
  }

  async function deleteWord(word) {
    const updated = words.filter((w) => w.word !== word);
    setWords(updated);
    await chrome.storage.local.set({ [STORAGE_KEY]: updated });
  }

  function exportToTxt() {
    const lines = words.map(
      (w) => `${w.word}\t${w.translation}\t${w.addedAt}`
    );
    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `italian-vocab-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function triggerImport() {
    fileInputRef.current?.click();
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const imported = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [word, translation, addedAt] = line.split("\t");
        return {
          word: word?.trim(),
          translation: translation?.trim() || "",
          addedAt: addedAt?.trim() || new Date().toISOString(),
        };
      })
      .filter((entry) => entry.word);

    // Merge with existing, imported entries win on duplicate words.
    const merged = [...words];
    for (const entry of imported) {
      const idx = merged.findIndex(
        (w) => w.word.toLowerCase() === entry.word.toLowerCase()
      );
      if (idx >= 0) merged[idx] = entry;
      else merged.unshift(entry);
    }

    setWords(merged);
    await chrome.storage.local.set({ [STORAGE_KEY]: merged });
    e.target.value = ""; // allow re-importing the same file later
  }

  const filtered = words.filter(
    (w) =>
      w.word.toLowerCase().includes(query.toLowerCase()) ||
      w.translation.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="app">
      <header className="header">
        <h1>Italian Vocab</h1>
        <span className="count">{words.length} words</span>
      </header>

      <input
        className="search"
        type="text"
        placeholder="Search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="list">
        {loading && <p className="empty">Loading…</p>}
        {!loading && filtered.length === 0 && (
          <p className="empty">
            No words yet. Select a word on any page, right-click, and choose
            "Add to Italian vocab".
          </p>
        )}
        {!loading &&
          filtered.map((w) => (
            <div className="row" key={w.word}>
              <div className="pair">
                <span className="it">{w.word}</span>
                <span className="en">{w.translation}</span>
              </div>
              <button
                className="delete"
                onClick={() => deleteWord(w.word)}
                aria-label={`Delete ${w.word}`}
              >
                ✕
              </button>
            </div>
          ))}
      </div>

      <footer className="footer">
        <button onClick={exportToTxt} disabled={words.length === 0}>
          Export .txt
        </button>
        <button onClick={triggerImport}>Import .txt</button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt"
          onChange={handleImportFile}
          style={{ display: "none" }}
        />
      </footer>
    </div>
  );
}
