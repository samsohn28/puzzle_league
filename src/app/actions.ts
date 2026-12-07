"use server";

import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase";

export type ScoreActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function matchesSubmissionCode(provided: string, expected: string) {
  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  return providedBytes.length === expectedBytes.length && timingSafeEqual(providedBytes, expectedBytes);
}

export async function addScore(
  _previousState: ScoreActionState,
  formData: FormData,
): Promise<ScoreActionState> {
  const submissionCode = process.env.SCORE_SUBMISSION_CODE;
  if (!submissionCode) {
    return {
      status: "error",
      message: "Score submissions are not configured yet. Add SCORE_SUBMISSION_CODE to the server environment.",
    };
  }

  const code = String(formData.get("code") ?? "");
  if (!matchesSubmissionCode(code, submissionCode)) {
    return { status: "error", message: "That shared code doesn’t match. Check with the group and try again." };
  }

  const playerName = String(formData.get("playerName") ?? "").trim();
  const gameName = String(formData.get("gameName") ?? "").trim();
  const result = String(formData.get("result") ?? "").trim();
  const playedOnInput = String(formData.get("playedOn") ?? "").trim();
  const playedOn = playedOnInput || new Date().toISOString().slice(0, 10);
  const referenceInput = String(formData.get("referenceUrl") ?? "").trim();

  if (!playerName || playerName.length > 40) {
    return { status: "error", message: "Enter a player name up to 40 characters long." };
  }
  if (!gameName || gameName.length > 60) {
    return { status: "error", message: "Enter a game name up to 60 characters long." };
  }
  if (!result || result.length > 80) {
    return { status: "error", message: "Enter a result up to 80 characters long." };
  }
  if (!isValidDate(playedOn)) {
    return { status: "error", message: "Choose a valid date for when you played." };
  }

  let referenceUrl: string | null = null;
  if (referenceInput) {
    try {
      const url = new URL(referenceInput);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return { status: "error", message: "Game links must start with http:// or https://." };
      }
      referenceUrl = url.toString();
    } catch {
      return { status: "error", message: "Enter a valid game link, or leave the link field blank." };
    }
  }

  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from("scores").insert({
      player_name: playerName,
      game_name: gameName,
      result,
      played_on: playedOn,
      reference_url: referenceUrl,
    });

    if (error) {
      console.error("Could not save score:", error.message);
      return { status: "error", message: "We couldn’t save that score. Check the database setup and try again." };
    }
  } catch (error) {
    console.error("Could not connect to Supabase:", error);
    return { status: "error", message: "We couldn’t connect to the database. Check the server setup and try again." };
  }

  revalidatePath("/");
  return { status: "success", message: "Score added to the board. Nice one!" };
}
