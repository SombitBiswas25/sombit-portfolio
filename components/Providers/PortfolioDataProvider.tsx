"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { portfolioData } from "@/data/portfolio";
import { ProjectItem, projectsData } from "@/data/projects";

export type PortfolioState = typeof portfolioData;

interface PortfolioContextValue {
  portfolio: PortfolioState;
  projects: ProjectItem[];
  isLoadedFromServer: boolean;
  refreshData: () => Promise<void>;
}

const PortfolioDataContext = createContext<PortfolioContextValue>({
  portfolio: portfolioData,
  projects: projectsData,
  isLoadedFromServer: false,
  refreshData: async () => {},
});

function mergePortfolio(
  base: PortfolioState,
  override?: Partial<PortfolioState> | null
): PortfolioState {
  if (!override || typeof override !== "object") return base;
  return {
    ...base,
    ...override,
    author: {
      ...base.author,
      ...(override.author || {}),
    },
    teaching: {
      ...base.teaching,
      ...(override.teaching || {}),
    },
    beyondPages: {
      ...base.beyondPages,
      ...(override.beyondPages || {}),
    },
    contact: {
      ...base.contact,
      ...(override.contact || {}),
    },
    timeline: Array.isArray(override.timeline)
      ? override.timeline
      : base.timeline,
    workExperience: Array.isArray(override.workExperience)
      ? override.workExperience
      : base.workExperience,
    skills: Array.isArray(override.skills) ? override.skills : base.skills,
    services: Array.isArray(override.services)
      ? override.services
      : base.services,
  };
}

export function PortfolioDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [portfolio, setPortfolio] = useState<PortfolioState>(portfolioData);
  const [projects, setProjects] = useState<ProjectItem[]>(projectsData);
  const [isLoadedFromServer, setIsLoadedFromServer] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch("/api/portfolio.php", {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return;
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) return;
      const json = await res.json();
      if (json && json.ok && json.data) {
        if (json.data.portfolio) {
          setPortfolio(mergePortfolio(portfolioData, json.data.portfolio));
        }
        if (Array.isArray(json.data.projects)) {
          setProjects(json.data.projects);
        }
        setIsLoadedFromServer(true);
      }
    } catch {
      // Gracefully keep static defaults if server override is absent or offline
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  return (
    <PortfolioDataContext.Provider
      value={{ portfolio, projects, isLoadedFromServer, refreshData }}
    >
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData(): PortfolioContextValue {
  return useContext(PortfolioDataContext);
}
