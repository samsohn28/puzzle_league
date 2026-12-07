"use client";

import { useActionState } from "react";
import { addScore, type ScoreActionState } from "@/app/actions";

const initialState: ScoreActionState = { status: "idle", message: "" };

export function ScoreForm() {
  const [state, formAction, isPending] = useActionState(addScore, initialState);

  return (
    <form action={formAction} className="score-form">
      <label>
        <span>Your name</span>
        <input name="playerName" type="text" maxLength={40} autoComplete="nickname" placeholder="How should we know you?" required />
      </label>

      <label>
        <span>Which game?</span>
        <input name="gameName" type="text" maxLength={60} list="game-suggestions" placeholder="e.g. Clues by Sam" required />
        <datalist id="game-suggestions">
          <option value="Clues by Sam" />
          <option value="PZL Games" />
        </datalist>
      </label>

      <div className="form-row">
        <label>
          <span>Your result</span>
          <input name="result" type="text" maxLength={80} placeholder="e.g. 4 / 6, 02:31" required />
        </label>
        <label>
          <span>Played on</span>
          <input name="playedOn" type="date" />
        </label>
      </div>

      <label>
        <span>Game link <small>OPTIONAL</small></span>
        <input name="referenceUrl" type="url" maxLength={2048} placeholder="https://..." />
      </label>

      <label>
        <span>Shared code</span>
        <input name="code" type="password" autoComplete="off" placeholder="Ask the group" required />
      </label>

      <button type="submit" disabled={isPending}>
        {isPending ? "Adding score..." : "Add score"}
        <span aria-hidden="true">↗</span>
      </button>

      {state.message && (
        <p className={`form-message ${state.status}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
