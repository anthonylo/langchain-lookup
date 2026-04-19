package com.anthonylo.langchainlookup.ingestion;

import com.anthonylo.langchainlookup.article.Article;
import com.anthonylo.langchainlookup.article.ArticleRepository;
import com.anthonylo.langchainlookup.config.WikiProperties;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class WikiIngestionServiceTest {

    @TempDir
    Path tempDir;

    private ArticleRepository articleRepository;
    private WikiIngestionService service;

    @BeforeEach
    void setUp() throws IOException {
        articleRepository = mock(ArticleRepository.class);
        EmbeddingModel embeddingModel = mock(EmbeddingModel.class);
        EmbeddingStore<TextSegment> embeddingStore = new InMemoryEmbeddingStore<>();

        // stub embedding model to return a simple embedding
        var embeddingResult = mock(dev.langchain4j.model.output.Response.class);
        when(embeddingResult.content()).thenReturn(dev.langchain4j.data.embedding.Embedding.from(new float[384]));
        when(embeddingModel.embed(anyString())).thenReturn(embeddingResult);
        when(embeddingModel.embedAll(anyList())).thenReturn(
                mock(dev.langchain4j.model.output.Response.class));

        WikiProperties wikiProperties = new WikiProperties(tempDir.toString());
        service = new WikiIngestionService(
                wikiProperties, articleRepository, new MarkdownParser(),
                embeddingModel, embeddingStore, 800, 100
        );

        // create category subdirectory
        Files.createDirectory(tempDir.resolve("ai"));
    }

    @Test
    void ingestOnStartup_parsesAndSavesArticles() throws IOException {
        writeWikiFile("ai/attention-mechanism.md", """
                ---
                title: Attention Mechanism
                tags: [transformers, attention]
                source: "arXiv:1706.03762"
                ---

                ## Summary
                Attention is all you need.
                """);

        when(articleRepository.findById("attention-mechanism")).thenReturn(Optional.empty());
        when(articleRepository.findAll()).thenReturn(List.of());

        service.ingestOnStartup();

        ArgumentCaptor<Article> captor = ArgumentCaptor.forClass(Article.class);
        verify(articleRepository).save(captor.capture());

        Article saved = captor.getValue();
        assertThat(saved.getSlug()).isEqualTo("attention-mechanism");
        assertThat(saved.getCategory()).isEqualTo("ai");
        assertThat(saved.getTitle()).isEqualTo("Attention Mechanism");
        assertThat(saved.getTags()).containsExactly("transformers", "attention");
    }

    @Test
    void ingestOnStartup_skipsIndexAndChangelogFiles() throws IOException {
        Files.writeString(tempDir.resolve("INDEX.md"), "# Index");
        Files.writeString(tempDir.resolve("CHANGELOG.md"), "# Changelog");
        Files.writeString(tempDir.resolve("BROKENLINK.md"), "# Broken");

        when(articleRepository.findAll()).thenReturn(List.of());

        service.ingestOnStartup();

        verify(articleRepository, never()).save(any());
    }

    @Test
    void ingestOnStartup_skipsFilesWithInvalidFrontmatter() throws IOException {
        writeWikiFile("ai/bad-file.md", "No frontmatter here, just plain text");

        when(articleRepository.findAll()).thenReturn(List.of());

        // should not throw; bad file is logged and skipped
        service.ingestOnStartup();

        verify(articleRepository, never()).save(any());
    }

    @Test
    void ingestOnStartup_nonExistentDirectory_skipsGracefully() {
        WikiProperties missing = new WikiProperties("/nonexistent/path");
        WikiIngestionService svc = new WikiIngestionService(
                missing, articleRepository, new MarkdownParser(),
                mock(EmbeddingModel.class), new InMemoryEmbeddingStore<>(), 800, 100
        );

        // should not throw
        svc.ingestOnStartup();

        verifyNoInteractions(articleRepository);
    }

    @Test
    void ingestOnStartup_updatesExistingArticle() throws IOException {
        writeWikiFile("ai/attention-mechanism.md", """
                ---
                title: Attention Mechanism Updated
                tags: [transformers]
                ---

                Updated body.
                """);

        Article existing = new Article();
        existing.setSlug("attention-mechanism");
        existing.setCategory("ai");
        existing.setTitle("Attention Mechanism");
        existing.setContent("Old body.");

        when(articleRepository.findById("attention-mechanism")).thenReturn(Optional.of(existing));
        when(articleRepository.findAll()).thenReturn(List.of());

        service.ingestOnStartup();

        ArgumentCaptor<Article> captor = ArgumentCaptor.forClass(Article.class);
        verify(articleRepository).save(captor.capture());
        assertThat(captor.getValue().getTitle()).isEqualTo("Attention Mechanism Updated");
    }

    @Test
    void rebuildVectorStore_rebuildsWithCurrentArticles() {
        Article article = new Article();
        article.setSlug("test");
        article.setTitle("Test");
        article.setCategory("ai");
        article.setContent("Test content for embedding.");

        when(articleRepository.findAll()).thenReturn(List.of(article));

        // should not throw
        service.rebuildVectorStore();

        assertThat(service.getEmbeddingStore()).isNotNull();
    }

    private void writeWikiFile(String relativePath, String content) throws IOException {
        Path file = tempDir.resolve(relativePath);
        Files.createDirectories(file.getParent());
        Files.writeString(file, content);
    }
}
