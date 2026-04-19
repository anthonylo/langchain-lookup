package com.anthonylo.langchainlookup.article;

public class ArticleNotFoundException extends RuntimeException {
    public ArticleNotFoundException(String slug) {
        super("Article not found: " + slug);
    }
}
