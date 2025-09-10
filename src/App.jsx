import React, { useState, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";

// Utility to split story into pages
const getPages = (content, fontSize = 18) => {
  const limit = fontSize < 18 ? 500 : fontSize > 22 ? 350 : 400;
  const words = content.split(" ");
  const pages = [];
  let page = "";
  words.forEach((w) => {
    if ((page + " " + w).length > limit) {
      pages.push(page);
      page = w;
    } else {
      page += " " + w;
    }
  });
  if (page) pages.push(page);
  return pages;
};

function App() {
  const [stories, setStories] = useState(() => {
    const saved = localStorage.getItem("stories");
    return saved ? JSON.parse(saved) : [];
  });
  const [reading, setReading] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState({ title: "", author: "", content: "" });

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "light"
  );
  const [fontSize, setFontSize] = useState(
    Number(localStorage.getItem("fontSize")) || 18
  );
  const [bookmark, setBookmark] = useState({}); // {storyId: pageIndex}

  // Save stories
  useEffect(() => {
    localStorage.setItem("stories", JSON.stringify(stories));
  }, [stories]);

  // Save theme + font size
  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);
  useEffect(() => {
    localStorage.setItem("fontSize", fontSize);
  }, [fontSize]);

  // Save bookmark
  useEffect(() => {
    localStorage.setItem("bookmarks", JSON.stringify(bookmark));
  }, [bookmark]);

  // Load bookmarks
  useEffect(() => {
    const bm = localStorage.getItem("bookmarks");
    if (bm) setBookmark(JSON.parse(bm));
  }, []);

  const saveStory = () => {
    if (!form.title || !form.content) return alert("Fill title and content");
    setStories([...stories, { ...form, id: Date.now() }]);
    setForm({ title: "", author: "", content: "" });
    setEditorOpen(false);
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <div
      className={`min-h-screen p-6 transition-all ${
        theme === "dark"
          ? "bg-gray-900 text-gray-100"
          : theme === "sepia"
          ? "bg-[#f4ecd8] text-gray-800"
          : "bg-gray-100 text-gray-900"
      }`}
    >
      <h1 className="text-4xl font-bold mb-6 text-center">📚 My Storybook</h1>

      {/* --- Controls on Home --- */}
      {!reading && !editorOpen && (
        <div className="max-w-4xl mx-auto mb-6 flex flex-wrap gap-3 items-center justify-center">
          <button
            onClick={() => setEditorOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow"
          >
            ➕ New Story
          </button>

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="border rounded p-2 bg-white"
          >
            <option value="light">🌞 Light</option>
            <option value="sepia">📜 Sepia</option>
            <option value="dark">🌙 Dark</option>
          </select>

          <div className="flex items-center gap-2">
            <span>🔠</span>
            <input
              type="range"
              min="14"
              max="24"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
          </div>
        </div>
      )}

      {/* --- Story List --- */}
      {!reading && !editorOpen && (
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-4">
          {stories.length === 0 && (
            <p className="text-gray-600 text-center col-span-2">
              No stories yet. Add one!
            </p>
          )}
          {stories.map((s) => (
            <div
              key={s.id}
              className={`p-5 rounded-lg shadow-md transition hover:shadow-lg ${
                theme === "dark" ? "bg-gray-800" : "bg-white"
              }`}
            >
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="text-sm opacity-70 mb-3">
                by {s.author || "Anonymous"}
              </p>
              <div className="flex justify-between items-center">
                <button
                  onClick={() => setReading(s)}
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded"
                >
                  Read
                </button>
                {bookmark[s.id] !== undefined && (
                  <span className="text-xs opacity-70">
                    📑 Page {bookmark[s.id] + 1}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- Story Editor --- */}
      {editorOpen && (
        <div
          className={`max-w-2xl mx-auto p-6 rounded-lg shadow-lg ${
            theme === "dark" ? "bg-gray-800" : "bg-white"
          }`}
        >
          <h2 className="text-2xl font-semibold mb-4">✍️ Write a Story</h2>
          <input
            className="border w-full p-2 mb-3 rounded"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="border w-full p-2 mb-3 rounded"
            placeholder="Author"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
          <textarea
            className="border w-full p-2 mb-3 h-40 rounded"
            placeholder="Your story..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <div className="flex gap-3">
            <button
              onClick={saveStory}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
            >
              Save
            </button>
            <button
              onClick={() => setEditorOpen(false)}
              className="px-4 py-2 bg-gray-300 rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* --- Reader --- */}
      {reading && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
          <div
            className={`relative rounded-lg shadow-2xl p-3 ${
              theme === "dark" ? "bg-gray-900" : "bg-white"
            }`}
          >
            {/* Toolbar inside reader */}
            <div className="flex justify-between items-center mb-3 p-2 border-b">
              <div>
                <h2 className="text-lg font-bold">{reading.title}</h2>
                <p className="text-xs opacity-70">
                  by {reading.author || "Anonymous"}
                </p>
              </div>
              <div className="flex gap-2 items-center">
                <button
                  onClick={exportPDF}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="px-3 py-1 bg-gray-500 text-white rounded"
                >
                  {theme === "dark" ? "☀️" : "🌙"}
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.min(f + 2, 24))}
                  className="px-3 py-1 bg-gray-300 rounded"
                >
                  A+
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.max(f - 2, 14))}
                  className="px-3 py-1 bg-gray-300 rounded"
                >
                  A-
                </button>
                <button
                  onClick={() => setReading(null)}
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Flipbook */}
            <HTMLFlipBook
              width={400}
              height={520}
              showCover={true}
              className="shadow-xl"
              style={{ fontSize: fontSize + "px" }}
              onFlip={(e) =>
                setBookmark({ ...bookmark, [reading.id]: e.data })
              }
              startPage={bookmark[reading.id] || 0}
            >
              {/* Fancy Cover */}
              <div
                className="reader-page flex items-center justify-center text-center text-2xl font-bold"
                style={{
                  background:
                    "linear-gradient(135deg, #5b8cff, #2a4d9b)",
                  color: "white",
                }}
              >
                {reading.title}
                <br />
                <span className="text-sm font-normal">
                  by {reading.author || "Anonymous"}
                </span>
              </div>

              {getPages(reading.content, fontSize).map((p, i) => (
                <div key={i} className="p-5 reader-page">
                  {p}
                </div>
              ))}

              {/* Back Cover */}
              <div
                className="reader-page flex items-center justify-center text-xl font-semibold"
                style={{
                  background:
                    "linear-gradient(135deg, #2a4d9b, #5b8cff)",
                  color: "white",
                }}
              >
                📖 The End
              </div>
            </HTMLFlipBook>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
