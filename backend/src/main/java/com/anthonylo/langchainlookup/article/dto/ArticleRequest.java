package com.anthonylo.langchainlookup.article.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record ArticleRequest(
        @NotBlank
        @Pattern(regexp = "^[a-z0-9-]+$", message = "slug must be lowercase kebab-case")
        String slug,

        @NotBlank String category,
        @NotBlank String title,

        List<String> tags,
        String source,

        @NotBlank String content
) {}
