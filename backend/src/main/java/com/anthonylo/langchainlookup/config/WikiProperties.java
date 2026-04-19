package com.anthonylo.langchainlookup.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.wiki")
public record WikiProperties(@NotBlank String path) {}
