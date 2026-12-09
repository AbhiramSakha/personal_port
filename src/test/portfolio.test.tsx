import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProjectsSection from "@/components/ProjectsSection";
import GitHubSection from "@/components/GitHubSection";
import Index from "@/pages/Index";
import type { ProjectsData } from "@/hooks/useProjectsData";

if (!("IntersectionObserver" in window)) {
  class MockIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, "IntersectionObserver", {
    writable: true,
    value: MockIntersectionObserver,
  });
}

const mockProjectsPayload: ProjectsData = {
  username: "AbhiramSakha",
  updatedAt: "2026-12-09T02:51:35.266Z",
  profile: {
    name: "AbhiramSakha",
    bio: "Fresher | Data Analytics & AI | Python, SQL, Flask",
    public_repos: 49,
    followers: 5,
    following: 0,
    contributions: 1664,
    total_stars: 21,
    html_url: "https://github.com/AbhiramSakha",
  },
  streak: {
    current: 303,
    longest: 303,
    startDate: "2026-02-10",
    lastActiveDate: "2026-12-09",
    activeToday: true,
    recentDays: [
      { date: "2026-12-07", level: 2 },
      { date: "2026-12-08", level: 1 },
      { date: "2026-12-09", level: 1 },
    ],
  },
  languages: [
    { name: "Python", pct: 40, count: 7, color: "bg-blue-500" },
    { name: "Jupyter Notebook", pct: 35, count: 7, color: "bg-orange-500" },
    { name: "Java", pct: 25, count: 2, color: "bg-red-500" },
  ],
  repositories: [
    {
      name: "CareerLens-Ai-Powered_career_Intelligence",
      displayName: "CareerLens Ai Powered career Intelligence",
      description: "AI-powered career intelligence platform.",
      tech: ["TypeScript"],
      language: "TypeScript",
      stars: 2,
      forks: 1,
      html_url: "https://github.com/AbhiramSakha/CareerLens-Ai-Powered_career_Intelligence",
      homepage: "https://careerlens-self.vercel.app",
      updated_at: "2026-12-09T02:24:41Z",
      fork: false,
      featured: false,
      present: true,
    },
    {
      name: "FMML_Project_and_Labs",
      displayName: "FMML Project & Labs",
      description: "Machine Learning project and lab submissions.",
      tech: ["Python", "Jupyter"],
      language: "Jupyter Notebook",
      stars: 0,
      forks: 0,
      html_url: "https://github.com/AbhiramSakha/FMML_Project_and_Labs",
      updated_at: "2024-05-07T14:21:17Z",
      fork: false,
      featured: true,
      present: false,
    },
  ],
};

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe("Portfolio present repos & current streak integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows loading skeletons then renders present repos, links, and view filters from /projects.json", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProjectsPayload,
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQuery(<ProjectsSection />);

    expect(screen.getByLabelText("Loading projects")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText("CareerLens Ai Powered career Intelligence")
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText("AI-powered career intelligence platform.")
    ).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();

    const repoLink = screen.getByLabelText(
      "View CareerLens Ai Powered career Intelligence on GitHub"
    );
    expect(repoLink).toHaveAttribute(
      "href",
      "https://github.com/AbhiramSakha/CareerLens-Ai-Powered_career_Intelligence"
    );

    const demoLink = screen.getByLabelText(
      "Open live demo for CareerLens Ai Powered career Intelligence"
    );
    expect(demoLink).toHaveAttribute("href", "https://careerlens-self.vercel.app");

    // Switch to Featured tab
    fireEvent.click(screen.getByRole("button", { name: /Featured \(1\)/i }));
    expect(screen.getByText("FMML Project & Labs")).toBeInTheDocument();

    // Switch to All tab
    fireEvent.click(screen.getByRole("button", { name: /All \(2\)/i }));
    expect(
      screen.getByText("CareerLens Ai Powered career Intelligence")
    ).toBeInTheDocument();
    expect(screen.getByText("FMML Project & Labs")).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/projects.json",
      expect.any(Object)
    );
  });

  it("renders a graceful error state and supports retrying on failure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProjectsPayload,
      });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQuery(<ProjectsSection />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    expect(
      screen.getByText("Unable to load project repositories")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Try Again/i }));

    await waitFor(() => {
      expect(
        screen.getByText("CareerLens Ai Powered career Intelligence")
      ).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("renders native current streak and GitHubSection stats from /projects.json without api.github.com", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProjectsPayload,
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQuery(<GitHubSection />);

    await waitFor(() => {
      expect(screen.getByText("49")).toBeInTheDocument();
    });

    expect(screen.getByText("303-day active streak")).toBeInTheDocument();
    expect(screen.getByText("Current GitHub Streak")).toBeInTheDocument();
    expect(screen.getByText("Active Today")).toBeInTheDocument();
    expect(screen.getByText("Since Feb 10, 2026")).toBeInTheDocument();

    for (const [url] of fetchMock.mock.calls) {
      expect(String(url)).not.toContain("api.github.com");
    }

    const graphImg = screen.getByAltText("GitHub contribution graph");
    fireEvent.error(graphImg);
    expect(
      screen.getByText(/GitHub contribution graph is currently unavailable/i)
    ).toBeInTheDocument();
  });

  it("renders all portfolio sections on the Index page cleanly", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProjectsPayload,
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQuery(<Index />);

    expect(screen.getByText("Abhiram")).toBeInTheDocument();
    expect(screen.getByText("Tech Stack &")).toBeInTheDocument();
    expect(screen.getByText("Get In")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText("CareerLens Ai Powered career Intelligence")
      ).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe("/projects.json");
  });
});
