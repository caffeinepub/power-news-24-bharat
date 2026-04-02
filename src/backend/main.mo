import Time "mo:core/Time";
import Text "mo:core/Text";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import OutCall "http-outcalls/outcall";
import UserApproval "user-approval/approval";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Types
  type NewsArticle = {
    title : Text;
    description : Text;
    imageUrl : Text;
    publishDate : Time.Time;
    sourceName : Text;
    sourceUrl : Text;
    category : Text;
    affiliateId : Principal;
    likes : Nat;
    isBreakingNews : Bool;
  };

  type NewsArticleInput = {
    title : Text;
    description : Text;
    imageUrl : Text;
    sourceName : Text;
    sourceUrl : Text;
    category : Text;
    affiliateId : Principal;
    isBreakingNews : Bool;
  };

  // Comparison functions
  module NewsArticle {
    public func compare(article1 : NewsArticle, article2 : NewsArticle) : Order.Order {
      if (article1.publishDate < article2.publishDate) {
        #greater;
      } else if (article1.publishDate > article2.publishDate) {
        #less;
      } else {
        #equal;
      };
    };
  };

  // State
  let accessControlState = AccessControl.initState();
  let approvalState = UserApproval.initState(accessControlState);
  include MixinAuthorization(accessControlState);

  let news = Map.empty<Text, NewsArticle>();
  let rssFeeds = Map.empty<Principal, Text>();
  var nextArticleId = 1;

  public query ({ caller }) func isCallerApproved() : async Bool {
    UserApproval.isApproved(approvalState, caller) or AccessControl.isAdmin(accessControlState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admin can set approval statuses");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admin can fetch approval list");
    };
    UserApproval.listApprovals(approvalState);
  };

  // Core Functions
  public shared ({ caller }) func submitArticle(input : NewsArticleInput) : async Text {
    if (not (UserApproval.isApproved(approvalState, caller))) {
      Runtime.trap("Unauthorized: Only approved users can submit articles");
    };

    let articleId = nextArticleId.toText();
    nextArticleId += 1;

    let article : NewsArticle = {
      input with
      publishDate = Time.now();
      likes = 0;
    };

    news.add(articleId, article);
    articleId;
  };

  public shared ({ caller }) func submitArticleIfNotExisting(input : NewsArticleInput) : async () {
    if (not (UserApproval.isApproved(approvalState, caller))) {
      Runtime.trap("Unauthorized: Only approved users can submit articles");
    };
    for ((_, article) in news.entries()) {
      if (article.title == input.title) {
        return;
      };
    };

    let articleId = nextArticleId.toText();
    nextArticleId += 1;

    let article : NewsArticle = {
      input with
      publishDate = Time.now();
      likes = 0;
    };
    news.add(articleId, article);
  };

  public shared ({ caller }) func likeArticle(articleId : Text) : async () {
    if (not (UserApproval.isApproved(approvalState, caller))) {
      Runtime.trap("Unauthorized: Only approved users can like articles");
    };
    switch (news.get(articleId)) {
      case (null) { Runtime.trap("Invalid article id provided.") };
      case (?article) {
        news.add(articleId, { article with likes = article.likes + 1 });
      };
    };
  };

  public shared ({ caller }) func deleteArticle(articleId : Text) : async () {
    switch (news.get(articleId)) {
      case (null) {
        Runtime.trap("Article not found. Cannot delete non-existing article.");
      };
      case (?article) {
        if (article.affiliateId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own content.");
        };
        news.remove(articleId);
      };
    };
  };

  public query ({ caller }) func getArticleByTitle(articleId : Text) : async NewsArticle {
    switch (news.get(articleId)) {
      case (null) { Runtime.trap("Article not found, try a new search!") };
      case (?article) { article };
    };
  };

  public query ({ caller }) func searchArticlesByKeyword(keyword : Text) : async [NewsArticle] {
    news.values().toArray().filter(
      func(article) {
        article.title.contains(#text keyword) or article.description.contains(#text keyword);
      }
    );
  };

  public query ({ caller }) func getArticlesByCategory(category : Text) : async [NewsArticle] {
    news.values().toArray().filter(
      func(article) { article.category == category }
    );
  };

  public query ({ caller }) func getTrendingArticles(minLikes : Nat) : async [NewsArticle] {
    news.values().toArray().filter(
      func(article) { article.likes >= minLikes }
    );
  };

  public query ({ caller }) func getLatestArticles(count : Nat) : async [NewsArticle] {
    news.values().toArray().sort().reverse().sliceToArray(0, count);
  };

  public query ({ caller }) func getBreakingNews() : async [NewsArticle] {
    news.values().toArray().filter(
      func(article) {
        article.isBreakingNews;
      }
    );
  };

  // Affiliate Management
  public shared ({ caller }) func getFeedAndTransform(url : Text, feedType : Text) : async Text {
    if (not (UserApproval.isApproved(approvalState, caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only approved users and admins can fetch RSS feeds");
    };
    switch (feedType) {
      case ("rss") { await OutCall.httpGetRequest(url, [], transform) };
      case ("json") { await OutCall.httpGetRequest(url, [], transform) };
      case ("") { await OutCall.httpGetRequest(url, [], transform) };
      case (_) { Runtime.trap("Unknown feed type. Please use 'rss' or 'json'") };
    };
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public query ({ caller }) func getRssFeed(affiliateId : Principal) : async Text {
    switch (rssFeeds.get(affiliateId)) {
      case (null) { Runtime.trap("Feed id not found, please try a new one!") };
      case (?feed) { feed };
    };
  };

  public shared ({ caller }) func setRssFeed(feedUrl : Text) : async () {
    if (not (UserApproval.isApproved(approvalState, caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only approved affiliates and admin can perform this action");
    };
    rssFeeds.add(caller, feedUrl);
  };
};
