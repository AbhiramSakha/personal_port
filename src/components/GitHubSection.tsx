import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import {
  Activity,
  GitCommit,
  Star,
  BookOpen,
  Users,
  Code,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Flame,
} from "lucide-react";
import { useProjectsData } from "@/hooks/useProjectsData";
import GithubStreak from "@/components/GithubStreak";

const DEFAULT_LANGUAGES = [
  { name: "Jupyter Notebook", pct: 18, color: "bg-orange-500" },
  { name: "Python", pct: 18, color: "bg-blue-500" },
  { name: "HTML", pct: 16, color: "bg-emerald-400" },
  { name: "CSS", pct: 13, color: "bg-purple-400" },
  { name: "Other", pct: 35, color: "bg-gray-400" },
];

const GITHUB_USERNAME = "AbhiramSakha";

interface ExternalStatImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

const ExternalStatImage = ({
  src,
  alt,
  fallbackLabel,
  className = "w-full rounded-lg",
}: ExternalStatImageProps) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="rounded-lg border border-border/60 bg-secondary/40 p-4 text-center text-xs text-muted-foreground">
        <p className="mb-2">{fallbackLabel} is currently unavailable.</p>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          View on GitHub <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

const GitHubSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const { data, isLoading, isError, refetch } = useProjectsData();

  const totalStars =
    data?.repositories?.reduce((sum, repo) => sum + (repo.stars || 0), 0) ??
    data?.profile?.total_stars ??
    0;

  const stats = [
    {
      icon: BookOpen,
      label: "Public Repos",
      value: data ? String(data.profile.public_repos) : "—",
    },
    {
      icon: GitCommit,
      label: "Contributions",
      value: data ? `${data.profile.contributions.toLocaleString()}+` : "—",
    },
    {
      icon: Users,
      label: "Followers",
      value: data ? String(data.profile.followers) : "—",
    },
    {
      icon: Star,
      label: "Stars Earned",
      value: data ? String(totalStars) : "—",
    },
  ];

  const languages =
    data?.languages && data.languages.length > 0 ? data.languages : DEFAULT_LANGUAGES;

  return (
    <section id="github" className="relative" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12"
        >
          <div>
            <span className="code-tag mb-4 inline-block">{"// github"}</span>
            <h2 className="section-title">
              GitHub <span className="gradient-text">Activity</span>
            </h2>
            <p className="section-subtitle mb-0">
              My open-source contributions, current coding streak, and active repositories.
            </p>
          </div>
          {data?.streak && data.streak.current > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono self-start sm:self-auto">
              <Flame className="w-4 h-4" />
              <span>{data.streak.current}-day active streak</span>
            </div>
          )}
        </motion.div>

        {isError && (
          <div
            role="alert"
            className="glass-card rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3 border border-destructive/30"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
              <span>Could not load local GitHub statistics.</span>
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-secondary transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="glass-card rounded-xl p-6 text-center"
            >
              <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
              {isLoading ? (
                <div className="h-8 w-14 mx-auto mb-1 rounded bg-secondary animate-pulse" />
              ) : (
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              )}
              <div className="text-xs text-muted-foreground font-mono">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contribution Graph */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="glass-card rounded-xl p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Contribution Graph
            </h3>
            <ExternalStatImage
              src={`https://github-readme-activity-graph.vercel.app/graph?username=${GITHUB_USERNAME}&theme=tokyo-night&hide_border=true&area=true&bg_color=transparent`}
              alt="GitHub contribution graph"
              fallbackLabel="GitHub contribution graph"
            />
          </motion.div>

          {/* Language Usage + Stats */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="glass-card rounded-xl p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Code className="w-4 h-4 text-primary" />
              Language Usage
            </h3>

            <div className="flex h-4 rounded-full overflow-hidden mb-6">
              {languages.map((lang) => (
                <motion.div
                  key={lang.name}
                  initial={{ width: 0 }}
                  animate={inView ? { width: `${lang.pct}%` } : { width: 0 }}
                  transition={{ duration: 1, delay: 0.6 }}
                  className={`${lang.color}`}
                  title={`${lang.name}: ${lang.pct}%`}
                />
              ))}
            </div>

            <div className="space-y-3">
              {languages.map((lang) => (
                <div key={lang.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${lang.color}`} />
                    <span className="text-sm text-foreground">{lang.name}</span>
                  </div>
                  <span className="text-sm font-mono text-muted-foreground">{lang.pct}%</span>
                </div>
              ))}
            </div>

            {/* GitHub Stats Card */}
            <div className="mt-6">
              <ExternalStatImage
                src={`https://github-readme-stats-eight-theta.vercel.app/api?username=${GITHUB_USERNAME}&theme=tokyonight&hide_border=true&include_all_commits=true&count_private=false&title_color=34d399&text_color=94a3b8&icon_color=34d399`}
                alt="GitHub Stats Card"
                fallbackLabel="GitHub stats card"
              />
            </div>

            {/* Native Current GitHub Streak Card */}
            <div className="mt-6">
              <GithubStreak />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default GitHubSection;
