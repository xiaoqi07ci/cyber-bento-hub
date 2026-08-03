"use client";

import { useState, useEffect } from "react";
import styles from "./GithubView.module.css";

interface GithubUser {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

interface GithubRepo {
  id: number;
  name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  html_url: string;
  updated_at: string;
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f7df1e",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  "C++": "#f34b7d",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Java: "#b07219",
  Kotlin: "#A97BFF",
};

export function GithubView() {
  const [username, setUsername] = useState("xiaoqi07ci");
  const [inputUser, setInputUser] = useState("xiaoqi07ci");
  const [user, setUser] = useState<GithubUser | null>(null);
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [trending, setTrending] = useState<GithubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "trending">("profile");

  const fetchGithub = async (user: string) => {
    setLoading(true);
    setError(null);
    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${user}`),
        fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=8`),
      ]);

      if (!userRes.ok) throw new Error("User not found");
      const userData = await userRes.json();
      const reposData = await reposRes.json();

      setUser(userData);
      setRepos(Array.isArray(reposData) ? reposData : []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load GitHub data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGithub(username);
  }, [username]);

  const handleSearch = () => {
    if (inputUser.trim()) setUsername(inputUser.trim());
  };

  return (
    <div className={styles.view}>
      {/* Header + Search */}
      <div className={styles.header}>
        <h1 className={styles.title}>⬡ GitHub</h1>
        <div className={styles["search-row"]}>
          <input
            className={styles["search-input"]}
            placeholder="GitHub username..."
            value={inputUser}
            onChange={(e) => setInputUser(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className={styles["search-btn"]} onClick={handleSearch}>
            Search
          </button>
        </div>
      </div>

      {loading && (
        <div className={styles.skeleton}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles["skel-line"]} style={{ width: `${60 + i * 10}%` }} />
          ))}
        </div>
      )}

      {error && (
        <div className={styles.error}>
          <span>⚠ {error}</span>
        </div>
      )}

      {!loading && !error && user && (
        <div className={styles.content}>
          {/* Profile Card */}
          <div className={styles["profile-card"]}>
            <img
              src={user.avatar_url}
              alt={user.login}
              className={styles.avatar}
            />
            <div className={styles["profile-info"]}>
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles["profile-name"]}
              >
                {user.name || user.login}
              </a>
              <span className={styles["profile-login"]}>@{user.login}</span>
              {user.bio && <p className={styles["profile-bio"]}>{user.bio}</p>}
            </div>
            <div className={styles["profile-stats"]}>
              <div className={styles["profile-stat"]}>
                <span className={styles["stat-num"]}>{user.public_repos}</span>
                <span className={styles["stat-lbl"]}>Repos</span>
              </div>
              <div className={styles["profile-stat"]}>
                <span className={styles["stat-num"]}>{user.followers}</span>
                <span className={styles["stat-lbl"]}>Followers</span>
              </div>
              <div className={styles["profile-stat"]}>
                <span className={styles["stat-num"]}>{user.following}</span>
                <span className={styles["stat-lbl"]}>Following</span>
              </div>
            </div>
          </div>

          {/* Repos Grid */}
          <div className={styles["repos-title"]}>Recent Repositories</div>
          <div className={styles["repo-grid"]}>
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles["repo-card"]}
              >
                <div className={styles["repo-name"]}>{repo.name}</div>
                {repo.description && (
                  <p className={styles["repo-desc"]}>{repo.description}</p>
                )}
                <div className={styles["repo-meta"]}>
                  {repo.language && (
                    <span className={styles["repo-lang"]}>
                      <span
                        className={styles["lang-dot"]}
                        style={{ backgroundColor: LANG_COLORS[repo.language] || "#888" }}
                      />
                      {repo.language}
                    </span>
                  )}
                  <span className={styles["repo-stars"]}>⭐ {repo.stargazers_count}</span>
                  <span className={styles["repo-forks"]}>🍴 {repo.forks_count}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
