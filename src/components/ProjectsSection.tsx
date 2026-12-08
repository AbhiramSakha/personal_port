import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import {
  Github,
  ExternalLink,
  Star,
  GitFork,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useProjectsData } from "@/hooks/useProjectsData";

const langColor: Record<string, string> = {
  Python: "bg-blue-400",
  "Jupyter Notebook": "bg-orange-400",
  Java: "bg-red-400",
  JavaScript: "bg-yellow-400",
  TypeScript: "bg-sky-400",
  HTML: "bg-emerald-400",
  CSS: "bg-purple-400",
  Other: "bg-gray-400",
};

const ProjectsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [showAll, setShowAll] = useState(false);
  const { data, isLoading, isError, error, refetch } = useProjectsData();

  const allRepositories = data?.repositories ?? [];
  const featuredRepositories = allRepositories.filter((repo) => repo.featured);
  const baseRepositories =
    featuredRepositories.length > 0 ? featuredRepositories : allRepositories.slice(0, 6);
  const displayedProjects = showAll ? allRepositories : baseRepositories;
  const hasMoreProjects = allRepositories.length > baseRepositories.length;

  return (
    <section id="projects" className="relative" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="code-tag mb-4 inline-block">{"// projects"}</span>
          <h2 className="section-title">
            Featured <span className="gradient-text">Projects</span>
          </h2>
          <p className="section-subtitle">
            A selection of repositories from my GitHub, showcasing AI/ML and full-stack work.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading projects">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="glass-card rounded-xl p-6 flex flex-col animate-pulse min-h-[240px]"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="h-5 bg-secondary rounded w-2/3" />
                  <div className="h-5 w-5 bg-secondary rounded-full" />
                </div>
                <div className="space-y-2 mb-6 flex-1">
                  <div className="h-3.5 bg-secondary rounded w-full" />
                  <div className="h-3.5 bg-secondary rounded w-5/6" />
                  <div className="h-3.5 bg-secondary rounded w-2/3" />
                </div>
                <div className="flex gap-2 mb-4">
                  <div className="h-6 bg-secondary rounded w-16" />
                  <div className="h-6 bg-secondary rounded w-14" />
                </div>
                <div className="flex justify-between">
                  <div className="h-3.5 bg-secondary rounded w-20" />
                  <div className="h-3.5 bg-secondary rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="glass-card rounded-xl p-8 text-center max-w-xl mx-auto border border-destructive/30"
          >
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-2">
              Unable to load project repositories
            </h3>
            <p className="text-sm text-muted-foreground mb-5">
              {error?.message || "Something went wrong while reading the local projects catalog."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        ) : displayedProjects.length === 0 ? (
          <div className="glass-card rounded-xl p-8 text-center max-w-xl mx-auto">
            <p className="text-sm text-muted-foreground">
              No repositories found right now. Visit my GitHub profile to explore all public work.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProjects.map((project, i) => (
              <motion.div
                key={project.name}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.08 }}
                className="glass-card rounded-xl p-6 hover:border-primary/30 transition-all duration-300 group flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-lg leading-tight">
                    <a
                      href={project.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline underline-offset-4"
                    >
                      {project.displayName || project.name}
                    </a>
                  </h3>
                  <a
                    href={project.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors shrink-0 ml-2"
                    aria-label={`View ${project.displayName || project.name} on GitHub`}
                  >
                    <Github className="w-5 h-5" />
                  </a>
                </div>

                <p className="text-sm text-muted-foreground mb-4 flex-1 leading-relaxed">
                  {project.description || "Public repository on GitHub."}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {(project.tech || []).map((t) => (
                    <span key={t} className="code-tag text-xs">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        langColor[project.language] || "bg-gray-400"
                      }`}
                    />
                    <span>{project.language || "Other"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1" aria-label="Stars">
                      <Star className="w-3.5 h-3.5" /> {project.stars}
                    </span>
                    <span className="flex items-center gap-1" aria-label="Forks">
                      <GitFork className="w-3.5 h-3.5" /> {project.forks}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
          className="flex flex-wrap items-center justify-center gap-4 mt-10"
        >
          {!isLoading && !isError && hasMoreProjects && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
            >
              {showAll ? (
                <>
                  Show Featured Only
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Show All Repositories ({allRepositories.length})
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          )}
          <a
            href={data?.profile?.html_url || "https://github.com/AbhiramSakha?tab=repositories"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Github className="w-4 h-4" />
            View All Repositories
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default ProjectsSection;
