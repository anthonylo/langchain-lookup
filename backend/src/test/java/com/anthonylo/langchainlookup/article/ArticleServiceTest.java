package com.anthonylo.langchainlookup.article;

import com.anthonylo.langchainlookup.article.dto.ArticleRequest;
import com.anthonylo.langchainlookup.article.dto.ArticleResponse;
import com.anthonylo.langchainlookup.config.WikiProperties;
import com.anthonylo.langchainlookup.ingestion.MarkdownParser;
import com.anthonylo.langchainlookup.ingestion.WikiIngestionService;
import com.anthonylo.langchainlookup.rag.RagService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class ArticleServiceTest {

    @TempDir
    Path wikiDir;

    private ArticleRepository repository;
    private WikiIngestionService ingestionService;
    private ArticleService service;

    @BeforeEach
    void setUp() throws Exception {
        repository = mock(ArticleRepository.class);
        ingestionService = mock(WikiIngestionService.class);
        RagService ragService = mock(RagService.class);
        WikiProperties wikiProperties = new WikiProperties(wikiDir.toString());

        service = new ArticleService(
                repository, ingestionService, ragService,
                new MarkdownParser(), wikiProperties
        );

        Files.createDirectory(wikiDir.resolve("ai"));
    }

    @Test
    void findAll_delegatesToRepository() {
        Article article = buildArticle("slug-one", "ai");
        when(repository.findAll()).thenReturn(List.of(article));

        List<ArticleResponse> result = service.findAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).slug()).isEqualTo("slug-one");
    }

    @Test
    void findBySlug_found_returnsResponse() {
        Article article = buildArticle("attention-mechanism", "ai");
        when(repository.findById("attention-mechanism")).thenReturn(Optional.of(article));

        ArticleResponse result = service.findBySlug("attention-mechanism");

        assertThat(result.slug()).isEqualTo("attention-mechanism");
        assertThat(result.category()).isEqualTo("ai");
    }

    @Test
    void findBySlug_notFound_throwsNotFoundException() {
        when(repository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findBySlug("missing"))
                .isInstanceOf(ArticleNotFoundException.class)
                .hasMessageContaining("missing");
    }

    @Test
    void create_newArticle_savesAndWritesFile() throws Exception {
        ArticleRequest request = new ArticleRequest(
                "new-article", "ai", "New Article",
                List.of("tag1"), "source ref", "## Summary\nContent here."
        );

        when(repository.existsById("new-article")).thenReturn(false);
        Article saved = buildArticle("new-article", "ai");
        saved.setTitle("New Article");
        saved.setContent("## Summary\nContent here.");
        when(repository.save(any())).thenReturn(saved);

        ArticleResponse result = service.create(request);

        assertThat(result.slug()).isEqualTo("new-article");
        verify(repository).save(any(Article.class));
        verify(ingestionService).rebuildVectorStore();

        Path expectedFile = wikiDir.resolve("ai/new-article.md");
        assertThat(Files.exists(expectedFile)).isTrue();
        assertThat(Files.readString(expectedFile)).contains("title: New Article");
    }

    @Test
    void create_duplicateSlug_throwsConflictException() {
        ArticleRequest request = new ArticleRequest(
                "existing", "ai", "Title", List.of(), null, "body"
        );
        when(repository.existsById("existing")).thenReturn(true);

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(ArticleAlreadyExistsException.class)
                .hasMessageContaining("existing");
    }

    @Test
    void update_existingArticle_updatesAndOverwritesFile() throws Exception {
        Article existing = buildArticle("attention-mechanism", "ai");
        when(repository.findById("attention-mechanism")).thenReturn(Optional.of(existing));

        Article updated = buildArticle("attention-mechanism", "ai");
        updated.setTitle("Updated Title");
        updated.setContent("## New Content");
        when(repository.save(any())).thenReturn(updated);

        ArticleRequest request = new ArticleRequest(
                "attention-mechanism", "ai", "Updated Title",
                List.of("transformers"), null, "## New Content"
        );

        ArticleResponse result = service.update("attention-mechanism", request);

        assertThat(result.title()).isEqualTo("Updated Title");
        verify(ingestionService).rebuildVectorStore();

        Path file = wikiDir.resolve("ai/attention-mechanism.md");
        assertThat(Files.readString(file)).contains("title: Updated Title");
    }

    @Test
    void update_notFound_throwsNotFoundException() {
        when(repository.findById("ghost")).thenReturn(Optional.empty());

        ArticleRequest request = new ArticleRequest(
                "ghost", "ai", "Title", List.of(), null, "body"
        );

        assertThatThrownBy(() -> service.update("ghost", request))
                .isInstanceOf(ArticleNotFoundException.class);
    }

    @Test
    void delete_existingArticle_removesFromRepoAndFilesystem() throws Exception {
        Article article = buildArticle("to-delete", "ai");
        when(repository.findById("to-delete")).thenReturn(Optional.of(article));

        // pre-create the file so delete has something to remove
        Path file = wikiDir.resolve("ai/to-delete.md");
        Files.writeString(file, "dummy content");

        service.delete("to-delete");

        verify(repository).delete(article);
        verify(ingestionService).rebuildVectorStore();
        assertThat(Files.exists(file)).isFalse();
    }

    @Test
    void delete_notFound_throwsNotFoundException() {
        when(repository.findById("ghost")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.delete("ghost"))
                .isInstanceOf(ArticleNotFoundException.class);
    }

    @Test
    void findByCategory_delegatesToRepository() {
        when(repository.findByCategory("data")).thenReturn(List.of(buildArticle("mapreduce", "data")));

        List<ArticleResponse> result = service.findByCategory("data");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).category()).isEqualTo("data");
    }

    @Test
    void findByTag_delegatesToRepository() {
        Article article = buildArticle("bert", "ai");
        article.setTags(List.of("nlp", "transformers"));
        when(repository.findByTagsContaining("nlp")).thenReturn(List.of(article));

        List<ArticleResponse> result = service.findByTag("nlp");

        assertThat(result).hasSize(1);
    }

    @Test
    void findAllCategories_delegatesToRepository() {
        when(repository.findDistinctCategories()).thenReturn(List.of("ai", "data"));

        assertThat(service.findAllCategories()).containsExactly("ai", "data");
    }

    @Test
    void findAllTags_delegatesToRepository() {
        when(repository.findDistinctTags()).thenReturn(List.of("nlp", "transformers"));

        assertThat(service.findAllTags()).containsExactly("nlp", "transformers");
    }

    @Test
    void getStats_returnsAggregatedCounts() {
        when(repository.count()).thenReturn(5L);
        when(repository.findDistinctTags()).thenReturn(List.of("nlp", "transformers", "attention"));
        when(repository.countByCategory()).thenReturn(List.of(
                new Object[]{"ai", 3L},
                new Object[]{"data", 2L}
        ));

        var stats = service.getStats();

        assertThat(stats.totalArticles()).isEqualTo(5L);
        assertThat(stats.totalCategories()).isEqualTo(2L);
        assertThat(stats.totalTags()).isEqualTo(3L);
        assertThat(stats.articlesByCategory()).containsEntry("ai", 3L);
        assertThat(stats.articlesByCategory()).containsEntry("data", 2L);
    }

    private Article buildArticle(String slug, String category) {
        Article a = new Article();
        a.setSlug(slug);
        a.setCategory(category);
        a.setTitle("Title for " + slug);
        a.setTags(List.of());
        a.setContent("## Summary\nContent.");
        return a;
    }
}
