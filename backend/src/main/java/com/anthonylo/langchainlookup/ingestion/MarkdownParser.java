package com.anthonylo.langchainlookup.ingestion;

import org.springframework.stereotype.Component;
import org.yaml.snakeyaml.Yaml;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Parses and renders llm-wiki markdown files.
 *
 * Expected format:
 * ---
 * title: Page Title
 * tags: [tag1, tag2]
 * source: "citation string"
 * ---
 *
 * ## body content
 */
@Component
public class MarkdownParser {

    private static final String FRONTMATTER_DELIMITER = "---";

    public ParsedMarkdown parse(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new MarkdownParseException("Empty or null markdown content");
        }

        String normalized = raw.startsWith(FRONTMATTER_DELIMITER) ? raw : raw.trim();
        String[] parts = normalized.split("---", 3);

        if (parts.length < 3) {
            throw new MarkdownParseException("Missing YAML frontmatter delimiters");
        }

        Yaml yaml = new Yaml();
        Map<String, Object> frontmatter;
        try {
            frontmatter = yaml.load(parts[1]);
        } catch (Exception e) {
            throw new MarkdownParseException("Failed to parse YAML frontmatter: " + e.getMessage());
        }

        if (frontmatter == null || !frontmatter.containsKey("title")) {
            throw new MarkdownParseException("Frontmatter must contain 'title'");
        }

        String title = (String) frontmatter.get("title");
        String source = (String) frontmatter.getOrDefault("source", null);
        List<String> tags = extractTags(frontmatter);
        String body = parts[2].stripLeading();

        return new ParsedMarkdown(title, tags, source, body);
    }

    public String render(String title, List<String> tags, String source, String content) {
        StringBuilder sb = new StringBuilder();
        sb.append("---\n");
        sb.append("title: ").append(title).append("\n");

        if (tags != null && !tags.isEmpty()) {
            sb.append("tags: [").append(String.join(", ", tags)).append("]\n");
        } else {
            sb.append("tags: []\n");
        }

        if (source != null && !source.isBlank()) {
            sb.append("source: \"").append(source.replace("\"", "\\\"")).append("\"\n");
        }

        sb.append("---\n\n");
        sb.append(content);
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private List<String> extractTags(Map<String, Object> frontmatter) {
        Object raw = frontmatter.get("tags");
        if (raw instanceof List<?> list) {
            return list.stream().map(Object::toString).toList();
        }
        return new ArrayList<>();
    }

    public record ParsedMarkdown(String title, List<String> tags, String source, String body) {}

    public static class MarkdownParseException extends RuntimeException {
        public MarkdownParseException(String message) {
            super(message);
        }
    }
}
