package com.anthonylo.langchainlookup.article;

public class ArticleAlreadyExistsException extends RuntimeException {
    public ArticleAlreadyExistsException(String slug) {
        super("Article already exists: " + slug);
    }
}
