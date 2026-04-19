package com.anthonylo.langchainlookup.rag;

import com.anthonylo.langchainlookup.article.dto.SearchResult;
import com.anthonylo.langchainlookup.ingestion.WikiIngestionService;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingMatch;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RagService {

    private final EmbeddingModel embeddingModel;
    private final WikiIngestionService ingestionService;
    private final int maxResults;
    private final double minScore;

    public RagService(
            EmbeddingModel embeddingModel,
            WikiIngestionService ingestionService,
            @Qualifier("embeddingMaxResults") int maxResults,
            @Qualifier("embeddingMinScore") double minScore) {
        this.embeddingModel = embeddingModel;
        this.ingestionService = ingestionService;
        this.maxResults = maxResults;
        this.minScore = minScore;
    }

    public List<SearchResult> search(String query) {
        return search(query, maxResults);
    }

    public List<SearchResult> search(String query, int limit) {
        Embedding queryEmbedding = embeddingModel.embed(query).content();
        List<EmbeddingMatch<TextSegment>> matches = ingestionService
                .getEmbeddingStore()
                .findRelevant(queryEmbedding, limit, minScore);

        return matches.stream()
                .map(this::toSearchResult)
                .toList();
    }

    private SearchResult toSearchResult(EmbeddingMatch<TextSegment> match) {
        var meta = match.embedded().metadata();
        return new SearchResult(
                meta.getString("slug"),
                meta.getString("title"),
                meta.getString("category"),
                match.score(),
                truncate(match.embedded().text(), 300)
        );
    }

    private String truncate(String text, int maxLength) {
        if (text == null) return "";
        return text.length() <= maxLength ? text : text.substring(0, maxLength) + "…";
    }
}
