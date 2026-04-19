package com.anthonylo.langchainlookup.article;

import com.anthonylo.langchainlookup.article.dto.ArticleRequest;
import com.anthonylo.langchainlookup.article.dto.ArticleResponse;
import com.anthonylo.langchainlookup.article.dto.SearchResult;
import com.anthonylo.langchainlookup.article.dto.StatsResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    private final ArticleService articleService;

    public ArticleController(ArticleService articleService) {
        this.articleService = articleService;
    }

    @GetMapping
    public List<ArticleResponse> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String tag) {
        if (category != null) return articleService.findByCategory(category);
        if (tag != null) return articleService.findByTag(tag);
        return articleService.findAll();
    }

    @GetMapping("/stats")
    public StatsResponse stats() {
        return articleService.getStats();
    }

    @GetMapping("/categories")
    public List<String> categories() {
        return articleService.findAllCategories();
    }

    @GetMapping("/tags")
    public List<String> tags() {
        return articleService.findAllTags();
    }

    @GetMapping("/{slug}")
    public ArticleResponse get(@PathVariable String slug) {
        return articleService.findBySlug(slug);
    }

    @PostMapping
    public ResponseEntity<ArticleResponse> create(@Valid @RequestBody ArticleRequest request) {
        ArticleResponse created = articleService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{slug}")
                .buildAndExpand(created.slug())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{slug}")
    public ArticleResponse update(
            @PathVariable String slug,
            @Valid @RequestBody ArticleRequest request) {
        return articleService.update(slug, request);
    }

    @DeleteMapping("/{slug}")
    public ResponseEntity<Void> delete(@PathVariable String slug) {
        articleService.delete(slug);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<SearchResult> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "5") @Min(1) @Max(20) int limit) {
        return articleService.search(q, limit);
    }
}
