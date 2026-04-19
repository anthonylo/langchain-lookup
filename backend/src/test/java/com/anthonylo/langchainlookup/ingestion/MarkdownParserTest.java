package com.anthonylo.langchainlookup.ingestion;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.*;

class MarkdownParserTest {

    private MarkdownParser parser;

    @BeforeEach
    void setUp() {
        parser = new MarkdownParser();
    }

    @Test
    void parse_fullFrontmatter_extractsAllFields() {
        String raw = """
                ---
                title: Attention Mechanism
                tags: [transformers, attention, nlp]
                source: "arXiv:1706.03762"
                ---

                ## Summary
                The attention mechanism allows models to focus on relevant parts of the input.
                """;

        MarkdownParser.ParsedMarkdown result = parser.parse(raw);

        assertThat(result.title()).isEqualTo("Attention Mechanism");
        assertThat(result.tags()).containsExactly("transformers", "attention", "nlp");
        assertThat(result.source()).isEqualTo("arXiv:1706.03762");
        assertThat(result.body()).contains("## Summary");
    }

    @Test
    void parse_missingSource_returnsNullSource() {
        String raw = """
                ---
                title: MapReduce
                tags: [distributed, google]
                ---

                ## Summary
                MapReduce is a programming model.
                """;

        MarkdownParser.ParsedMarkdown result = parser.parse(raw);

        assertThat(result.title()).isEqualTo("MapReduce");
        assertThat(result.source()).isNull();
    }

    @Test
    void parse_emptyTags_returnsEmptyList() {
        String raw = """
                ---
                title: No Tags
                tags: []
                ---

                body
                """;

        MarkdownParser.ParsedMarkdown result = parser.parse(raw);

        assertThat(result.tags()).isEmpty();
    }

    @Test
    void parse_missingTitle_throwsException() {
        String raw = """
                ---
                tags: [something]
                ---

                body
                """;

        assertThatThrownBy(() -> parser.parse(raw))
                .isInstanceOf(MarkdownParser.MarkdownParseException.class)
                .hasMessageContaining("title");
    }

    @Test
    void parse_missingDelimiters_throwsException() {
        String raw = "title: No Frontmatter\n\nbody content";

        assertThatThrownBy(() -> parser.parse(raw))
                .isInstanceOf(MarkdownParser.MarkdownParseException.class);
    }

    @Test
    void parse_nullContent_throwsException() {
        assertThatThrownBy(() -> parser.parse(null))
                .isInstanceOf(MarkdownParser.MarkdownParseException.class);
    }

    @Test
    void parse_blankContent_throwsException() {
        assertThatThrownBy(() -> parser.parse("   "))
                .isInstanceOf(MarkdownParser.MarkdownParseException.class);
    }

    @Test
    void render_producesValidFrontmatter() {
        String rendered = parser.render(
                "Attention Mechanism",
                List.of("transformers", "nlp"),
                "arXiv:1706.03762",
                "## Summary\nBody content."
        );

        assertThat(rendered).startsWith("---\n");
        assertThat(rendered).contains("title: Attention Mechanism");
        assertThat(rendered).contains("tags: [transformers, nlp]");
        assertThat(rendered).contains("source: \"arXiv:1706.03762\"");
        assertThat(rendered).contains("## Summary");
    }

    @Test
    void render_nullSource_omitsSourceLine() {
        String rendered = parser.render("Title", List.of(), null, "body");

        assertThat(rendered).doesNotContain("source:");
    }

    @Test
    void render_emptyTags_renderEmptyArray() {
        String rendered = parser.render("Title", List.of(), null, "body");

        assertThat(rendered).contains("tags: []");
    }

    @Test
    void render_sourceWithQuotes_escapesQuotes() {
        String rendered = parser.render("Title", List.of(), "has \"quotes\" inside", "body");

        assertThat(rendered).contains("source: \"has \\\"quotes\\\" inside\"");
    }

    @Test
    void parseRoundtrip_renderThenParse_preservesData() {
        String rendered = parser.render(
                "Large Language Models",
                List.of("llm", "nlp", "transformers"),
                "arXiv:2307.06435",
                "## Summary\nLLMs are large neural networks."
        );

        MarkdownParser.ParsedMarkdown reparsed = parser.parse(rendered);

        assertThat(reparsed.title()).isEqualTo("Large Language Models");
        assertThat(reparsed.tags()).containsExactly("llm", "nlp", "transformers");
        assertThat(reparsed.source()).isEqualTo("arXiv:2307.06435");
        assertThat(reparsed.body()).contains("## Summary");
    }
}
