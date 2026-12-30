
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

const catalog = JSON.parse(
  fs.readFileSync("./catalog.json", "utf8")
);

const manifest = {
  id: "dev.banglawave.music",
  name: "BanglaWave",
  version: "1.0.0",
  resources: ["search", "stream"],
  allowDownloads: 0,
  checkValidLossless: 0
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, BASE_URL);

  res.setHeader("Content-Type", "application/json");

  if (url.pathname === "/manifest.json") {
    return res.end(JSON.stringify(manifest));
  }

  if (url.pathname === "/health") {
    return res.end(JSON.stringify({
      status: "ok",
      addon: "BanglaWave"
    }));
  }

  if (url.pathname === "/search") {
    const q = (url.searchParams.get("q") || "").toLowerCase();

    const tracks = catalog
      .filter(song =>
        `${song.title} ${song.artist} ${song.album}`
          .toLowerCase().includes(q)
      )
      .map(song => ({
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        duration: song.duration,
        artworkURL: song.artwork
          ? `${BASE_URL}/artwork/${encodeURIComponent(song.artwork)}`
          : null
      }));

    return res.end(JSON.stringify({ tracks }));
  }

  if (url.pathname.startsWith("/stream/")) {
    const id = decodeURIComponent(
      url.pathname.slice("/stream/".length)
    );

    const song = catalog.find(item => item.id === id);

    if (!song) {
      res.statusCode = 404;
      return res.end(JSON.stringify({
        error: "Song not found"
      }));
    }

    return res.end(JSON.stringify({
      error: "Audio provider not configured",
      message: "Add an authorized audio provider before playback."
    }));
  }

  res.statusCode = 404;
  res.end(JSON.stringify({
    error: "Not found"
  }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`BanglaWave running on port ${PORT}`);
});
