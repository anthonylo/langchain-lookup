package com.anthonylo.langchainlookup.article.dto;

public record SearchResult(
        String slug,
        String title,
        String category,
        double score,
        String excerpt
) {}
