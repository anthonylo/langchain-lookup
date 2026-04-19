package com.anthonylo.langchainlookup.config;

import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.embedding.onnx.allminilml6v2q.AllMiniLmL6V2QuantizedEmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LangChain4jConfig {

    @Bean
    public EmbeddingModel embeddingModel() {
        return new AllMiniLmL6V2QuantizedEmbeddingModel();
    }

    @Bean
    public EmbeddingStore<TextSegment> embeddingStore() {
        return new InMemoryEmbeddingStore<>();
    }

    @Bean
    public int embeddingChunkSize(@Value("${langchain4j.embedding.chunk-size:800}") int chunkSize) {
        return chunkSize;
    }

    @Bean
    public int embeddingChunkOverlap(@Value("${langchain4j.embedding.chunk-overlap:100}") int overlap) {
        return overlap;
    }

    @Bean
    public int embeddingMaxResults(@Value("${langchain4j.embedding.max-results:5}") int maxResults) {
        return maxResults;
    }

    @Bean
    public double embeddingMinScore(@Value("${langchain4j.embedding.min-score:0.5}") double minScore) {
        return minScore;
    }
}
