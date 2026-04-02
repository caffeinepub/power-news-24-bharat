import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface NewsArticleInput {
    title: string;
    description: string;
    sourceUrl: string;
    sourceName: string;
    imageUrl: string;
    affiliateId: Principal;
    category: string;
    isBreakingNews: boolean;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface NewsArticle {
    title: string;
    publishDate: Time;
    description: string;
    sourceUrl: string;
    sourceName: string;
    likes: bigint;
    imageUrl: string;
    affiliateId: Principal;
    category: string;
    isBreakingNews: boolean;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteArticle(articleId: string): Promise<void>;
    getArticleByTitle(articleId: string): Promise<NewsArticle>;
    getArticlesByCategory(category: string): Promise<Array<NewsArticle>>;
    getBreakingNews(): Promise<Array<NewsArticle>>;
    getCallerUserRole(): Promise<UserRole>;
    getFeedAndTransform(url: string, feedType: string): Promise<string>;
    getLatestArticles(count: bigint): Promise<Array<NewsArticle>>;
    getRssFeed(affiliateId: Principal): Promise<string>;
    getTrendingArticles(minLikes: bigint): Promise<Array<NewsArticle>>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    likeArticle(articleId: string): Promise<void>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    requestApproval(): Promise<void>;
    searchArticlesByKeyword(keyword: string): Promise<Array<NewsArticle>>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    setRssFeed(feedUrl: string): Promise<void>;
    submitArticle(input: NewsArticleInput): Promise<string>;
    submitArticleIfNotExisting(input: NewsArticleInput): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
