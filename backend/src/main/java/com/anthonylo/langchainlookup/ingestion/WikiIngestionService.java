package com.anthonylo.langchainlookup.ingestion;

import com.anthonylo.langchainlookup.article.Article;
import com.anthonylo.langchainlookup.article.ArticleRepository;
import com.anthonylo.langchainlookup.config.WikiProperties;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.Metadata;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.EmbeddingStoreIngestor;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class WikiIngestionService {

    private static final Logger log = LoggerFactory.getLogger(WikiIngestionService.class);
    private static final Set<String> SKIP_FILES = Set.of("INDEX.md", "CHANGELOG.md", "BROKENLINK.md");

    private final WikiProperties wikiProperties;
    private final ArticleRepository articleRepository;
    private final MarkdownParser markdownParser;
    private final EmbeddingModel embeddingModel;
    private final AtomicReference<EmbeddingStore<TextSegment>> embeddingStoreRef;
    private final int chunkSize;
    private final int chunkOverlap;

    public WikiIngestionService(
            WikiProperties wikiProperties,
            ArticleRepository articleRepository,
            MarkdownParser markdownParser,
            EmbeddingModel embeddingModel,
            EmbeddingStore<TextSegment> embeddingStore,
            @Qualifier("embeddingChunkSize") int chunkSize,
            @Qualifier("embeddingChunkOverlap") int chunkOverlap) {
        this.wikiProperties = wikiProperties;
        this.articleRepository = articleRepository;
        this.markdownParser = markdownParser;
        this.embeddingModel = embeddingModel;
        this.embeddingStoreRef = new AtomicReference<>(embeddingStore);
        this.chunkSize = chunkSize;
        this.chunkOverlap = chunkOverlap;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void ingestOnStartup() {
        Path wikiRoot = Paths.get(wikiProperties.path());
        if (!Files.isDirectory(wikiRoot)) {
            log.warn("Wiki directory not found: {}. Skipping ingestion.", wikiRoot.toAbsolutePath());
            return;
        }

        log.info("Ingesting wiki from {}", wikiRoot.toAbsolutePath());
        int ingested = 0;

        try (var stream = Files.walk(wikiRoot, 2)) {
            for (Path file : stream.filter(this::isWikiMarkdown).toList()) {
                try {
                    ingestFile(file, wikiRoot);
                    ingested++;
                } catch (Exception e) {
                    log.warn("Skipping {}: {}", file.getFileName(), e.getMessage());
                }
            }
        } catch (IOException e) {
            log.error("Failed to walk wiki directory", e);
            return;
        }

        rebuildVectorStore();
        log.info("Ingestion complete. {} articles loaded.", ingested);
    }

    private void ingestFile(Path file, Path wikiRoot) throws IOException {
        String category = wikiRoot.relativize(file).getParent().toString();
        String slug = file.getFileName().toString().replace(".md", "");
        String raw = Files.readString(file);

        MarkdownParser.ParsedMarkdown parsed = markdownParser.parse(raw);

        Article article = articleRepository.findById(slug).orElse(new Article());
        article.setSlug(slug);
        article.setCategory(category);
        article.setTitle(parsed.title());
        article.setTags(parsed.tags());
        article.setSource(parsed.source());
        article.setContent(parsed.body());

        articleRepository.save(article);
    }

    @Transactional(readOnly = true)
    public void rebuildVectorStore() {
        List<Article> articles = articleRepository.findAll();
        InMemoryEmbeddingStore<TextSegment> newStore = new InMemoryEmbeddingStore<>();

        EmbeddingStoreIngestor ingestor = EmbeddingStoreIngestor.builder()
                .documentSplitter(DocumentSplitters.recursive(chunkSize, chunkOverlap))
                .embeddingModel(embeddingModel)
                .embeddingStore(newStore)
                .build();

        for (Article article : articles) {
            Document doc = Document.from(
                    article.getContent(),
                    Metadata.from(Map.of(
                            "slug", article.getSlug(),
                            "title", article.getTitle(),
                            "category", article.getCategory()
                    ))
            );
            ingestor.ingest(doc);
        }

        embeddingStoreRef.set(newStore);
        log.debug("Vector store rebuilt with {} articles", articles.size());
    }

    public EmbeddingStore<TextSegment> getEmbeddingStore() {
        return embeddingStoreRef.get();
    }

    private boolean isWikiMarkdown(Path path) {
        return Files.isRegularFile(path)
                && path.toString().endsWith(".md")
                && !SKIP_FILES.contains(path.getFileName().toString());
    }
}
