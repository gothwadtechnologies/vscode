import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // --- GitHub OAuth Routes ---

  app.get("/api/auth/github/url", (req, res) => {
    const rootUrl = "https://github.com/login/oauth/authorize";
    const options = {
      client_id: process.env.GITHUB_CLIENT_ID!,
      redirect_uri: `${process.env.APP_URL}/auth/github/callback`,
      scope: "repo user",
      state: "github_auth_state",
    };
    const qs = new URLSearchParams(options);
    res.json({ url: `${rootUrl}?${qs.toString()}` });
  });

  app.get("/auth/github/callback", async (req, res) => {
    const code = req.query.code as string;
    if (!code) return res.status(400).send("No code provided");

    try {
      const response = await axios.post(
        "https://github.com/login/oauth/access_token",
        {
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        },
        { headers: { Accept: "application/json" } }
      );

      const accessToken = response.data.access_token;
      if (!accessToken) throw new Error("Failed to get access token");

      // Set cookie with access token
      res.cookie("github_token", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (error: any) {
      console.error("GitHub Auth Error:", error.response?.data || error.message);
      res.status(500).send("Authentication failed");
    }
  });

  app.get("/api/auth/github/user", async (req, res) => {
    const token = req.cookies.github_token;
    if (!token) return res.json({ user: null });

    try {
      const response = await axios.get("https://api.github.com/user", {
        headers: { Authorization: `token ${token}` },
      });
      res.json({ user: response.data });
    } catch (error) {
      res.json({ user: null });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("github_token");
    res.json({ success: true });
  });

  // --- GitHub API Proxy Routes ---

  app.get("/api/github/repos", async (req, res) => {
    const token = req.cookies.github_token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
      const response = await axios.get("https://api.github.com/user/repos?sort=updated&per_page=100", {
        headers: { Authorization: `token ${token}` },
      });
      res.json(response.data);
    } catch (error: any) {
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to fetch repos" });
    }
  });

  app.get("/api/github/repo/:owner/:repo/contents", async (req, res) => {
    const { owner, repo } = req.params;
    const pathParam = req.query.path || "";
    const token = req.cookies.github_token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
      const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/contents/${pathParam}`, {
        headers: { Authorization: `token ${token}` },
      });
      res.json(response.data);
    } catch (error: any) {
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to fetch contents" });
    }
  });

  app.post("/api/github/repo/:owner/:repo/push", async (req, res) => {
    const { owner, repo } = req.params;
    const { path: filePath, message, content, sha } = req.body;
    const token = req.cookies.github_token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
      const response = await axios.put(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
        {
          message,
          content: Buffer.from(content).toString("base64"),
          sha,
        },
        { headers: { Authorization: `token ${token}` } }
      );
      res.json(response.data);
    } catch (error: any) {
      console.error("Push Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to push changes" });
    }
  });

  // --- Standard Server Logic ---

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "CloudCode Backend is running" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
