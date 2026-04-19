package com.anthonylo.langchainlookup.article.dto;

import com.anthonylo.langchainlookup.article.Article;

import java.time.Instant;
import java.util.List;

public record ArticleResponse(
        String slug,
        String category,
        String title,
        List<String> tags,
        String source,
        String content,
        Instant createdAt,
        Instant updatedAt
) {
    public static ArticleResponse from(Article article) {
        return new ArticleResponse(
                article.getSlug(),
                article.getCategory(),
                article.getTitle(),
                article.getTags(),
                article.getSource(),
                article.getContent(),
                article.getCreatedAt(),
                article.getUpdatedAt()
        );
    }
}
