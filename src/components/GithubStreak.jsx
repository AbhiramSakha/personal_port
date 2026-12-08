import { useProjectsData } from "@/hooks/useProjectsData";

export default function GithubStreak() {
  const { data, isLoading, isError } = useProjectsData();
  const contributions = data?.profile?.contributions ?? 0;

  return (
    <div className="p-6 rounded-xl bg-black/40 text-center">
      <h3 className="text-xl text-emerald-400 mb-2">GitHub Contributions</h3>
      {isLoading ? (
        <p className="text-2xl font-bold text-white animate-pulse">Loading...</p>
      ) : isError ? (
        <p className="text-sm text-gray-400">Unavailable</p>
      ) : (
        <p className="text-4xl font-bold text-white">{contributions.toLocaleString()}+</p>
      )}
      <p className="text-gray-400">last year</p>
    </div>
  );
}
