import Link from "next/link";
import { ScoreForm } from "@/components/score-form";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase";
import type { Score } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadScores(): Promise<{ scores: Score[]; error: boolean }> {
  if (!hasSupabaseConfig()) {
    return { scores: [], error: false };
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("scores")
      .select("id, player_name, game_name, result, played_on, reference_url")
      .order("played_on", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Could not load scores:", error.message);
      return { scores: [], error: true };
    }

    return { scores: data ?? [], error: false };
  } catch (error) {
    console.error("Could not connect to Supabase:", error);
    return { scores: [], error: true };
  }
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export default async function Home() {
  const { scores, error } = await loadScores();
  const playerCount = new Set(scores.map((score) => score.player_name)).size;
  const gameCount = new Set(scores.map((score) => score.game_name)).size;

  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Puzzle League home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Puzzle League</span>
        </Link>
        <span className="topbar-note"><span className="live-dot" /> FRIENDS, FIGURES, FRIENDLY RIVALRY</span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">YOUR LITTLE CORNER OF THE INTERNET</p>
          <h1>Every puzzle.<br /><span>Every score.</span></h1>
          <p className="intro-copy">
            A home for the wins, the near-misses, and the “I swear I had it in three.”
          </p>
        </div>
        <div className="intro-stamp" aria-label="Made for puzzle people">
          <span>✳</span>
          <small>MADE FOR<br />PUZZLE PEOPLE</small>
        </div>
      </section>

      <section className="stats" aria-label="League totals">
        <div className="stat"><strong>{scores.length}</strong><span>scores logged</span></div>
        <div className="stat"><strong>{playerCount}</strong><span>players</span></div>
        <div className="stat"><strong>{gameCount}</strong><span>different games</span></div>
        <p>One table. Many rabbit holes.</p>
      </section>

      <div className="content-grid">
        <section className="scores-panel" aria-labelledby="scores-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE LATEST</p>
              <h2 id="scores-title">Scoreboard <span className="heading-star">✳</span></h2>
            </div>
            <span className="entry-count">{scores.length} {scores.length === 1 ? "entry" : "entries"}</span>
          </div>

          {!hasSupabaseConfig() ? (
            <div className="notice setup-notice">
              <span className="notice-icon" aria-hidden="true">⌁</span>
              <div>
                <h3>Your scoreboard is ready for its database.</h3>
                <p>Connect a Supabase project and add the environment values in <code>.env.local</code>. The setup steps are in the README.</p>
              </div>
            </div>
          ) : error ? (
            <div className="notice error-notice" role="alert">
              <span className="notice-icon" aria-hidden="true">!</span>
              <div>
                <h3>We couldn&apos;t load the scoreboard.</h3>
                <p>Check that the Supabase table is set up and the server credentials are correct, then refresh.</p>
              </div>
            </div>
          ) : scores.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">✳</span>
              <h3>First score sets the tone.</h3>
              <p>Add your latest result and get the league rolling.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>DATE</th><th>PLAYER</th><th>GAME</th><th className="result-column">RESULT</th></tr>
                </thead>
                <tbody>
                  {scores.map((score) => (
                    <tr key={score.id}>
                      <td className="date-cell">{formatDate(score.played_on)}</td>
                      <td className="player-cell">{score.player_name}</td>
                      <td>
                        <span className="game-name">{score.game_name}</span>
                        {score.reference_url && (
                          <a className="game-link" href={score.reference_url} target="_blank" rel="noreferrer">↗</a>
                        )}
                      </td>
                      <td className="result-cell">{score.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="table-footnote">Showing the latest {scores.length} scores, newest first.</p>
            </div>
          )}
        </section>

        <aside className="form-panel" aria-labelledby="add-score-title">
          <div className="form-top">
            <span className="form-icon" aria-hidden="true">↗</span>
            <p className="eyebrow">ADD TO THE BOARD</p>
            <h2 id="add-score-title">Log a score</h2>
            <p>Got a result? Let the group know.</p>
          </div>
          <ScoreForm />
          <p className="form-note"><span aria-hidden="true">◇</span> Keep the shared code among friends.</p>
        </aside>
      </div>

      <footer className="footer">
        <span>PUZZLE LEAGUE <span className="footer-star">✳</span> BUILT FOR THE GROUP CHAT</span>
        <span>NO PRIZES. ONLY BRAGGING RIGHTS.</span>
      </footer>
    </main>
  );
}
