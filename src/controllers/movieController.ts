import { Request, Response } from "express";
import axios from "axios";

const OMDB_API_URL = "https://www.omdbapi.com/";

async function fetchWithRetry(
  params: Record<string, string>,
  retries = 3
) {
  let lastError: any;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(OMDB_API_URL, {
        params,
        timeout: 10000,
      });
      return response.data;
    } catch (error: any) {
      lastError = error;
      console.log(`OMDb attempt ${attempt} failed:`, error.code, error.message);

      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  throw lastError;
}

export const searchMovies = async (req: Request, res: Response) => {
  const rawTitle = req.query.title;
  const OMDB_API_KEY = process.env.OMDB_API_KEY;

  if (typeof rawTitle !== "string" || rawTitle.trim() === "") {
    return res.status(400).json({
      error: "Title query parameter must be a single string",
    });
  }

  if (!OMDB_API_KEY) {
    return res.status(500).json({ error: "OMDB_API_KEY is missing in .env" });
  }

  const title = rawTitle.trim();

  try {
    const data = await fetchWithRetry({
      s: title,
      apikey: OMDB_API_KEY,
    });

    return res.json(data);
  } catch (error: any) {
    return res.status(500).json({
      error: "Failed to fetch movies from OMDb API",
      details: error.message,
      code: error.code,
    });
  }
};

export const getMovieDetails = async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const OMDB_API_KEY = process.env.OMDB_API_KEY;

  if (typeof rawId !== "string" || rawId.trim() === "") {
    return res.status(400).json({ error: "Movie ID is required" });
  }

  if (!OMDB_API_KEY) {
    return res.status(500).json({ error: "OMDB_API_KEY is missing in .env" });
  }

  const id = rawId.trim();

  try {
    const data = await fetchWithRetry({
      i: id,
      apikey: OMDB_API_KEY,
    });

    return res.json(data);
  } catch (error: any) {
    return res.status(500).json({
      error: "Failed to fetch movie details from OMDb API",
      details: error.message,
      code: error.code,
    });
  }
};