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
  updatedAt: "2026-12-08T16:18:19.572Z",
  profile: {
    name: "AbhiramSakha",
    bio: "Fresher | Data Analytics & AI | Python, SQL, Flask",
    public_repos: 48,
    followers: 5,
    following: 0,
    contributions: 1660,
    total_stars: 21,
    html_url: "https://github.com/AbhiramSakha",
  },
  languages: [
    { name: "Python", pct: 40, count: 7, color: "bg-blue-500" },
    { name: "Jupyter Notebook", pct: 35, count: 7, color: "bg-orange-500" },
    { name: "Java", pct: 25, count: 2, color: "bg-red-500" },
  ],
  repositories: [
    {
      name: "FMML_Project_and_Labs",
      displayName: "FMML Project & Labs",
      description: "Machine Learning project and lab submissions.",
      tech: ["Python", "Jupyter"],
      language: "Jupyter Notebook",
      stars: 2,
      forks: 1,
      html_url: "https://github.com/AbhiramSakha/FMML_Project_and_Labs",
      fork: false,
      featured: true,
    },
    {
      name: "chemistry-frontend",
      displayName: "chemistry frontend",
      description: "JavaScript project repository by AbhiramSakha.",
      tech: ["JavaScript"],
      language: "JavaScript",
      stars: 1,
      forks: 0,
      html_url: "https://github.com/AbhiramSakha/chemistry-frontend",
      fork: false,
      featured: false,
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

describe("Portfolio local projects.json integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows loading skeletons then renders repository details and links from /projects.json", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProjectsPayload,
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQuery(<ProjectsSection />);

    expect(screen.getByLabelText("Loading projects")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("FMML Project & Labs")).toBeInTheDocument();
    });

    expect(
      screen.getByText("Machine Learning project and lab submissions.")
    ).toBeInTheDocument();
    expect(screen.getByText("Jupyter Notebook")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();

    const repoLink = screen.getByLabelText("View FMML Project & Labs on GitHub");
    expect(repoLink).toHaveAttribute(
      "href",
      "https://github.com/AbhiramSakha/FMML_Project_and_Labs"
    );

    const toggleBtn = screen.getByRole("button", {
      name: /Show All Repositories \(2\)/i,
    });
    fireEvent.click(toggleBtn);
    expect(screen.getByText("chemistry frontend")).toBeInTheDocument();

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
      expect(screen.getByText("FMML Project & Labs")).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("loads GitHubSection stats from /projects.json without calling api.github.com and handles image errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProjectsPayload,
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQuery(<GitHubSection />);

    await waitFor(() => {
      expect(screen.getByText("48")).toBeInTheDocument();
    });

    expect(screen.getByText("1,660+")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument(); // 2 + 1 stars in mock payload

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
      expect(screen.getByText("FMML Project & Labs")).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe("/projects.json");
  });
});
