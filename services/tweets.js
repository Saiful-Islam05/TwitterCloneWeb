import { api } from "./api";

export function getFeed(page, pageSize = 20) {
  return api(`/api/tweets/feed?page=${page}&pageSize=${pageSize}`);
}

export function createTweet(content) {
  return api("/api/tweets", { method: "POST", body: { content } });
}

// API tweet -> the shape the UI already uses
export function toTweet(dto, currentUserId) {
  return {
    id: dto.id,
    authorId: dto.userId,
    name: dto.authorName,
    handle: `@${dto.authorUsername}`,
    avatar: dto.authorAvatarUrl ?? "",
    text: dto.content,
    createdAt: dto.createdAt,
    image: null,
    replies: 0,
    retweets: 0,
    likes: 0,
    liked: false,
    isMine: dto.userId === currentUserId,
  };
}
