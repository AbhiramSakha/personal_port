import { useQuery } from "@tanstack/react-query";

export interface GitHubProfile {
  name: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
  contributions: number;
  total_stars: number;
  html_url: string;
}

export interface StreakDay {
  date: string;
  level: number;
}

export interface GitHubStreak {
  current: number;
  longest: number;
  startDate: string | null;
  lastActiveDate: string | null;
  activeToday: boolean;
  recentDays?: StreakDay[];
}

export interface LanguageStat {
  name: string;
  pct: number;
  count: number;
  color: string;
}

export interface ProjectRepo {
  name: string;
  displayName: string;
  description: string;
  tech: string[];
  language: string;
  stars: number;
  forks: number;
  html_url: string;
  homepage?: string;
  updated_at?: string;
  fork: boolean;
  featured: boolean;
  present?: boolean;
}

export interface ProjectsData {
  username: string;
  updatedAt: string;
  profile: GitHubProfile;
  streak?: GitHubStreak;
  languages: LanguageStat[];
  repositories: ProjectRepo[];
}

export async function fetchLocalProjectsData(): Promise<ProjectsData> {
  const response = await fetch("/projects.json", {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load project data (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as ProjectsData;

  if (!data || !Array.isArray(data.repositories) || !data.profile) {
    throw new Error("Invalid project data format in projects.json.");
  }

  return data;
}

export function useProjectsData() {
  return useQuery<ProjectsData, Error>({
    queryKey: ["local-projects-data"],
    queryFn: fetchLocalProjectsData,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}
