import React from "react";

const CodeNavbar = ({ language, setLanguage, userTheme, setUserTheme, fontSize, setFontSize }) => {
  const languages = ["python", "cpp", "java", "javascript"];
  const themes = ["vs-dark", "light"];

  return (
    <nav className="flex items-center justify-between px-6 py-3 bg-gray-800 text-white shadow-lg">
      {/* Brand Name */}
      <h1 className="text-xl font-bold tracking-wide">
        🧠 Code <span className="text-green-400">Arena</span>
      </h1>

      {/* Controls */}
      <div className="flex items-center gap-5">
        {/* Language Selector */}
        <div>
          <label className="mr-2 text-sm text-gray-300">Language:</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-gray-700 px-2 py-1 rounded-md text-white border border-gray-600 focus:outline-none"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Selector */}
        <div>
          <label className="mr-2 text-sm text-gray-300">Theme:</label>
          <select
            value={userTheme}
            onChange={(e) => setUserTheme(e.target.value)}
            className="bg-gray-700 px-2 py-1 rounded-md text-white border border-gray-600 focus:outline-none"
          >
            {themes.map((theme) => (
              <option key={theme} value={theme}>
                {theme}
              </option>
            ))}
          </select>
        </div>

        {/* Font Size */}
        <div>
          <label className="mr-2 text-sm text-gray-300">Font Size:</label>
          <input
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            min="12"
            max="30"
            className="w-16 bg-gray-700 px-2 py-1 rounded-md text-white border border-gray-600 focus:outline-none"
          />
        </div>
      </div>
    </nav>
  );
};

export default CodeNavbar;
