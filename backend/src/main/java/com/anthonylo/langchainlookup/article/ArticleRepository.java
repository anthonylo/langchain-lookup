package com.anthonylo.langchainlookup.article;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArticleRepository extends JpaRepository<Article, String> {

    List<Article> findByCategory(String category);

    List<Article> findByTagsContaining(String tag);

    @Query("SELECT DISTINCT a.category FROM Article a ORDER BY a.category")
    List<String> findDistinctCategories();

    @Query("SELECT DISTINCT t FROM Article a JOIN a.tags t ORDER BY t")
    List<String> findDistinctTags();

    @Query("SELECT a.category, COUNT(a) FROM Article a GROUP BY a.category ORDER BY a.category")
    List<Object[]> countByCategory();
}
