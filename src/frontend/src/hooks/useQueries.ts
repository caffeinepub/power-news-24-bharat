import type { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  NewsArticle,
  NewsArticleInput,
  UserApprovalInfo,
} from "../backend";
import { ApprovalStatus } from "../backend";
import { useActor } from "./useActor";

export function useLatestArticles(count = 20n) {
  const { actor, isFetching } = useActor();
  return useQuery<NewsArticle[]>({
    queryKey: ["latestArticles", count.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLatestArticles(count);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBreakingNews() {
  const { actor, isFetching } = useActor();
  return useQuery<NewsArticle[]>({
    queryKey: ["breakingNews"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBreakingNews();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTrendingArticles(minLikes = 0n) {
  const { actor, isFetching } = useActor();
  return useQuery<NewsArticle[]>({
    queryKey: ["trendingArticles", minLikes.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTrendingArticles(minLikes);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useArticlesByCategory(category: string) {
  const { actor, isFetching } = useActor();
  return useQuery<NewsArticle[]>({
    queryKey: ["articlesByCategory", category],
    queryFn: async () => {
      if (!actor) return [];
      if (category === "All") return actor.getLatestArticles(50n);
      return actor.getArticlesByCategory(category);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchArticles(keyword: string) {
  const { actor, isFetching } = useActor();
  return useQuery<NewsArticle[]>({
    queryKey: ["searchArticles", keyword],
    queryFn: async () => {
      if (!actor || !keyword.trim()) return [];
      return actor.searchArticlesByKeyword(keyword);
    },
    enabled: !!actor && !isFetching && !!keyword.trim(),
  });
}

export function useListApprovals() {
  const { actor, isFetching } = useActor();
  return useQuery<UserApprovalInfo[]>({
    queryKey: ["listApprovals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRssFeed(affiliateId: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["rssFeed", affiliateId?.toString()],
    queryFn: async () => {
      if (!actor || !affiliateId) return "";
      return actor.getRssFeed(affiliateId);
    },
    enabled: !!actor && !isFetching && !!affiliateId,
  });
}

export function useLikeArticle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.likeArticle(title);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["latestArticles"] });
      qc.invalidateQueries({ queryKey: ["trendingArticles"] });
    },
  });
}

export function useSetRssFeed() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (feedUrl: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.setRssFeed(feedUrl);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rssFeed"] });
    },
  });
}

export function useRequestApproval() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.requestApproval();
    },
  });
}

export function useSetApproval() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      status,
    }: { user: Principal; status: ApprovalStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.setApproval(user, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["listApprovals"] });
    },
  });
}

export function useSubmitArticle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewsArticleInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitArticle(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["latestArticles"] });
    },
  });
}

export function useSubmitArticleIfNotExisting() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewsArticleInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitArticleIfNotExisting(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["latestArticles"] });
    },
  });
}

export function useDeleteArticle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (articleId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteArticle(articleId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["latestArticles"] });
    },
  });
}

export function useGetFeedAndTransform() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      url,
      feedType,
    }: { url: string; feedType: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.getFeedAndTransform(url, feedType);
    },
  });
}

export { ApprovalStatus };
