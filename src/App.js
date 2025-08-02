import React, { useState, useEffect } from "react";

function generateShortCode(url) {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = (hash << 5) - hash + url.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36).slice(0, 6);
}

export default function UrlShortener() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortenedUrls, setShortenedUrls] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("shortenedUrls") || "[]");
    setShortenedUrls(savedData);
  }, []);

  useEffect(() => {
    localStorage.setItem("shortenedUrls", JSON.stringify(shortenedUrls));
  }, [shortenedUrls]);

  function isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  function handleShorten() {
    setError("");
    if (!originalUrl.trim()) {
      setError("Please enter a URL.");
      return;
    }
    if (!isValidUrl(originalUrl.trim())) {
      setError("Please enter a valid URL (include http:// or https://).");
      return;
    }

    const shortCode = generateShortCode(originalUrl.trim());
    const existingEntry = shortenedUrls.find((item) => item.shortCode === shortCode);

    if (existingEntry) {
      setOriginalUrl("");
      return;
    }

    const newEntry = {
      shortCode,
      originalUrl: originalUrl.trim(),
      createdAt: new Date().toISOString(),
      clicks: 0,
    };
    setShortenedUrls([newEntry, ...shortenedUrls]);
    setOriginalUrl("");
  }

  function handleShortUrlClick(shortCode) {
    setShortenedUrls((prev) =>
      prev.map((item) =>
        item.shortCode === shortCode
          ? { ...item, clicks: item.clicks + 1 }
          : item
      )
    );
  }

  // Styles
  const styles = {
    container: {
      maxWidth: 700,
      margin: "40px auto",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: 20,
      backgroundColor: "#f9f9f9",
      borderRadius: 8,
      boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
    },
    header: {
      textAlign: "center",
      color: "#333",
    },
    inputContainer: {
      display: "flex",
      marginBottom: 20,
      gap: 10,
    },
    input: {
      flexGrow: 1,
      padding: "12px 16px",
      fontSize: 16,
      borderRadius: 6,
      border: "1.8px solid #ccc",
      outline: "none",
      transition: "border-color 0.3s",
    },
    inputFocus: {
      borderColor: "#007bff",
      boxShadow: "0 0 8px rgba(0, 123, 255, 0.4)",
    },
    button: {
      padding: "12px 24px",
      fontSize: 16,
      backgroundColor: "#007bff",
      border: "none",
      borderRadius: 6,
      color: "#fff",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(0, 123, 255, 0.4)",
      transition: "background-color 0.3s",
    },
    buttonHover: {
      backgroundColor: "#0056b3",
    },
    errorMsg: {
      color: "#d9534f",
      marginBottom: 16,
      fontWeight: "600",
      textAlign: "center",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: 30,
      boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
      borderRadius: 8,
      overflow: "hidden",
    },
    th: {
      backgroundColor: "#007bff",
      color: "#fff",
      padding: "12px 8px",
      textAlign: "left",
      fontWeight: "600",
    },
    td: {
      padding: "12px 8px",
      borderBottom: "1px solid #eee",
      verticalAlign: "middle",
      wordBreak: "break-word",
    },
    link: {
      color: "#007bff",
      textDecoration: "none",
      fontWeight: "500",
    },
    linkHover: {
      textDecoration: "underline",
    },
    noData: {
      textAlign: "center",
      fontStyle: "italic",
      color: "#666",
      marginTop: 20,
    },
  };

  // Handle input focus style toggle
  const [isInputFocused, setInputFocused] = useState(false);
  const [isButtonHovered, setButtonHovered] = useState(false);

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>URL Shortener App</h2>

      <div style={styles.inputContainer}>
        <input
          type="text"
          placeholder="Enter full URL to shorten (include http:// or https://)"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          style={{
            ...styles.input,
            ...(isInputFocused ? styles.inputFocus : {}),
          }}
        />
        <button
          onClick={handleShorten}
          onMouseEnter={() => setButtonHovered(true)}
          onMouseLeave={() => setButtonHovered(false)}
          style={{
            ...styles.button,
            ...(isButtonHovered ? styles.buttonHover : {}),
          }}
        >
          Shorten
        </button>
      </div>
      {error && <div style={styles.errorMsg}>{error}</div>}

      {shortenedUrls.length === 0 ? (
        <div style={styles.noData}>No URLs shortened yet. Start by adding one above!</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Short URL</th>
              <th style={styles.th}>Original URL</th>
              <th style={{ ...styles.th, textAlign: "center" }}>Clicks</th>
              <th style={styles.th}>Created At</th>
            </tr>
          </thead>
          <tbody>
            {shortenedUrls.map(({ shortCode, originalUrl, clicks, createdAt }) => (
              <tr key={shortCode}>
                <td style={styles.td}>
                  <a
                    href={originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleShortUrlClick(shortCode)}
                    style={styles.link}
                    onMouseOver={(e) => (e.currentTarget.style.textDecoration = "underline")}
                    onMouseOut={(e) => (e.currentTarget.style.textDecoration = "none")}
                  >
                    {window.location.origin}/{shortCode}
                  </a>
                </td>
                <td style={styles.td}>{originalUrl}</td>
                <td style={{ ...styles.td, textAlign: "center" }}>{clicks}</td>
                <td style={styles.td}>{new Date(createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
