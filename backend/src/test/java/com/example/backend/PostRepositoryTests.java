package com.example.backend;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.backend.post.Post;
import com.example.backend.post.PostRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class PostRepositoryTests {

    @Autowired
    PostRepository postRepository;

    @Test
    void 記事を保存して新しい順に取得できる() {
        Post post = new Post();
        post.setTitle("テスト記事");
        post.setContent("本文です");
        post.setAuthorName("テスト太郎");
        postRepository.save(post);

        var all = postRepository.findAllByOrderByCreatedAtDesc();
        assertThat(all).isNotEmpty();
        assertThat(all.get(0).getTitle()).isEqualTo("テスト記事");
    }
}
