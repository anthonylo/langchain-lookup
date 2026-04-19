package com.anthonylo.langchainlookup.article;

import com.anthonylo.langchainlookup.article.dto.ArticleRequest;
import com.anthonylo.langchainlookup.article.dto.ArticleResponse;
import com.anthonylo.langchainlookup.article.dto.SearchResult;
import com.anthonylo.langchainlookup.config.GlobalExceptionHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ArticleController.class)
@Import(GlobalExceptionHandler.class)
class ArticleControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean ArticleService articleService;

    @Test
    void GET_articles_returnsAll() throws Exception {
        when(articleService.findAll()).thenReturn(List.of(
                buildResponse("attention-mechanism", "ai"),
                buildResponse("mapreduce", "data")
        ));

        mockMvc.perform(get("/api/articles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].slug").value("attention-mechanism"));
    }

    @Test
    void GET_articles_withCategoryFilter_delegatesToService() throws Exception {
        when(articleService.findByCategory("ai")).thenReturn(List.of(buildResponse("bert", "ai")));

        mockMvc.perform(get("/api/articles?category=ai"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].category").value("ai"));
    }

    @Test
    void GET_articles_withTagFilter_delegatesToService() throws Exception {
        when(articleService.findByTag("nlp")).thenReturn(List.of(buildResponse("bert", "ai")));

        mockMvc.perform(get("/api/articles?tag=nlp"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void GET_article_bySlug_found_returns200() throws Exception {
        when(articleService.findBySlug("attention-mechanism"))
                .thenReturn(buildResponse("attention-mechanism", "ai"));

        mockMvc.perform(get("/api/articles/attention-mechanism"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("attention-mechanism"));
    }

    @Test
    void GET_article_bySlug_notFound_returns404() throws Exception {
        when(articleService.findBySlug("missing"))
                .thenThrow(new ArticleNotFoundException("missing"));

        mockMvc.perform(get("/api/articles/missing"))
                .andExpect(status().isNotFound());
    }

    @Test
    void POST_articles_valid_returns201WithLocation() throws Exception {
        ArticleRequest request = new ArticleRequest(
                "new-article", "ai", "New Article",
                List.of("tag1"), "source", "## Summary\nContent."
        );
        when(articleService.create(any())).thenReturn(buildResponse("new-article", "ai"));

        mockMvc.perform(post("/api/articles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", org.hamcrest.Matchers.endsWith("/api/articles/new-article")))
                .andExpect(jsonPath("$.slug").value("new-article"));
    }

    @Test
    void POST_articles_invalidSlug_returns400() throws Exception {
        ArticleRequest request = new ArticleRequest(
                "Invalid Slug!", "ai", "Title", List.of(), null, "body"
        );

        mockMvc.perform(post("/api/articles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void POST_articles_duplicate_returns409() throws Exception {
        ArticleRequest request = new ArticleRequest(
                "existing", "ai", "Title", List.of(), null, "body"
        );
        when(articleService.create(any())).thenThrow(new ArticleAlreadyExistsException("existing"));

        mockMvc.perform(post("/api/articles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict());
    }

    @Test
    void PUT_articles_valid_returns200() throws Exception {
        ArticleRequest request = new ArticleRequest(
                "attention-mechanism", "ai", "Updated Title",
                List.of("transformers"), null, "## Updated"
        );
        when(articleService.update(eq("attention-mechanism"), any()))
                .thenReturn(buildResponse("attention-mechanism", "ai"));

        mockMvc.perform(put("/api/articles/attention-mechanism")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void PUT_articles_notFound_returns404() throws Exception {
        ArticleRequest request = new ArticleRequest(
                "ghost", "ai", "Title", List.of(), null, "body"
        );
        when(articleService.update(eq("ghost"), any()))
                .thenThrow(new ArticleNotFoundException("ghost"));

        mockMvc.perform(put("/api/articles/ghost")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void DELETE_article_existing_returns204() throws Exception {
        mockMvc.perform(delete("/api/articles/to-delete"))
                .andExpect(status().isNoContent());

        verify(articleService).delete("to-delete");
    }

    @Test
    void DELETE_article_notFound_returns404() throws Exception {
        doThrow(new ArticleNotFoundException("ghost")).when(articleService).delete("ghost");

        mockMvc.perform(delete("/api/articles/ghost"))
                .andExpect(status().isNotFound());
    }

    @Test
    void GET_search_returnsResults() throws Exception {
        when(articleService.search("attention", 5)).thenReturn(List.of(
                new SearchResult("attention-mechanism", "Attention Mechanism", "ai", 0.95, "excerpt")
        ));

        mockMvc.perform(get("/api/articles/search?q=attention"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].slug").value("attention-mechanism"))
                .andExpect(jsonPath("$[0].score").value(0.95));
    }

    @Test
    void GET_stats_returnsAggregatedCounts() throws Exception {
        when(articleService.getStats()).thenReturn(
                new com.anthonylo.langchainlookup.article.dto.StatsResponse(
                        40L, 2L, 15L, Map.of("ai", 33L, "data", 7L)
                )
        );

        mockMvc.perform(get("/api/articles/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalArticles").value(40))
                .andExpect(jsonPath("$.totalCategories").value(2))
                .andExpect(jsonPath("$.totalTags").value(15))
                .andExpect(jsonPath("$.articlesByCategory.ai").value(33))
                .andExpect(jsonPath("$.articlesByCategory.data").value(7));
    }

    @Test
    void GET_categories_returnsList() throws Exception {
        when(articleService.findAllCategories()).thenReturn(List.of("ai", "data"));

        mockMvc.perform(get("/api/articles/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0]").value("ai"));
    }

    @Test
    void GET_tags_returnsList() throws Exception {
        when(articleService.findAllTags()).thenReturn(List.of("nlp", "transformers"));

        mockMvc.perform(get("/api/articles/tags"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("nlp"));
    }

    private ArticleResponse buildResponse(String slug, String category) {
        return new ArticleResponse(
                slug, category, "Title for " + slug,
                List.of(), null, "## Body", Instant.now(), Instant.now()
        );
    }
}
