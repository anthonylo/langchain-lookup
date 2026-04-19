package com.anthonylo.langchainlookup.article;

import com.anthonylo.langchainlookup.article.dto.ArticleRequest;
import com.anthonylo.langchainlookup.article.dto.ArticleResponse;
import com.anthonylo.langchainlookup.article.dto.SearchResult;
import com.anthonylo.langchainlookup.article.dto.StatsResponse;
import com.anthonylo.langchainlookup.config.WikiProperties;
import com.anthonylo.langchainlookup.ingestion.MarkdownParser;
import com.anthonylo.langchainlookup.ingestion.WikiIngestionService;
import com.anthonylo.langchainlookup.rag.RagService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class ArticleService {

    private final ArticleRepository repository;
    private final WikiIngestionService ingestionService;
    private final RagService ragService;
    private final MarkdownParser markdownParser;
    private final WikiProperties wikiProperties;

    public ArticleService(
            ArticleRepository repository,
            WikiIngestionService ingestionService,
            RagService ragService,
            MarkdownParser markdownParser,
            WikiProperties wikiProperties) {
        this.repository = repository;
        this.ingestionService = ingestionService;
        this.ragService = ragService;
        this.markdownParser = markdownParser;
        this.wikiProperties = wikiProperties;
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> findAll() {
        return repository.findAll().stream().map(ArticleResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> findByCategory(String category) {
        return repository.findByCategory(category).stream().map(ArticleResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> findByTag(String tag) {
        return repository.findByTagsContaining(tag).stream().map(ArticleResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ArticleResponse findBySlug(String slug) {
        return repository.findById(slug)
                .map(ArticleResponse::from)
                .orElseThrow(() -> new ArticleNotFoundException(slug));
    }

    @Transactional(readOnly = true)
    public List<String> findAllCategories() {
        return repository.findDistinctCategories();
    }

    @Transactional(readOnly = true)
    public List<String> findAllTags() {
        return repository.findDistinctTags();
    }

    public ArticleResponse create(ArticleRequest request) {
        if (repository.existsById(request.slug())) {
            throw new ArticleAlreadyExistsException(request.slug());
        }

        Article article = new Article();
        article.setSlug(request.slug());
        article.setCategory(request.category());
        article.setTitle(request.title());
        article.setTags(request.tags() != null ? request.tags() : List.of());
        article.setSource(request.source());
        article.setContent(request.content());

        article = repository.save(article);
        writeMarkdownFile(article);
        ingestionService.rebuildVectorStore();

        return ArticleResponse.from(article);
    }

    public ArticleResponse update(String slug, ArticleRequest request) {
        Article article = repository.findById(slug)
                .orElseThrow(() -> new ArticleNotFoundException(slug));

        article.setCategory(request.category());
        article.setTitle(request.title());
        article.setTags(request.tags() != null ? request.tags() : List.of());
        article.setSource(request.source());
        article.setContent(request.content());

        article = repository.save(article);
        writeMarkdownFile(article);
        ingestionService.rebuildVectorStore();

        return ArticleResponse.from(article);
    }

    public void delete(String slug) {
        Article article = repository.findById(slug)
                .orElseThrow(() -> new ArticleNotFoundException(slug));

        repository.delete(article);
        deleteMarkdownFile(article);
        ingestionService.rebuildVectorStore();
    }

    public List<SearchResult> search(String query, int limit) {
        return ragService.search(query, limit);
    }

    @Transactional(readOnly = true)
    public StatsResponse getStats() {
        Map<String, Long> byCategory = new LinkedHashMap<>();
        for (Object[] row : repository.countByCategory()) {
            byCategory.put((String) row[0], (Long) row[1]);
        }
        return new StatsResponse(
                repository.count(),
                byCategory.size(),
                repository.findDistinctTags().size(),
                byCategory
        );
    }

    private void writeMarkdownFile(Article article) {
        String markdown = markdownParser.render(
                article.getTitle(),
                article.getTags(),
                article.getSource(),
                article.getContent()
        );

        Path file = resolveFilePath(article);
        try {
            Files.createDirectories(file.getParent());
            Files.writeString(file, markdown);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to write markdown file: " + file, e);
        }
    }

    private void deleteMarkdownFile(Article article) {
        Path file = resolveFilePath(article);
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to delete markdown file: " + file, e);
        }
    }

    private Path resolveFilePath(Article article) {
        return Paths.get(wikiProperties.path(), article.getCategory(), article.getSlug() + ".md");
    }
}
