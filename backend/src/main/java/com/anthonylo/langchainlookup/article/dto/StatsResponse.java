package com.anthonylo.langchainlookup.article.dto;

import java.util.Map;

public record StatsResponse(
        long totalArticles,
        long totalCategories,
        long totalTags,
        Map<String, Long> articlesByCategory
) {}
