package com.example.backend.post;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import com.example.backend.category.Category;
import com.example.backend.category.CategoryRepository;
import com.example.backend.tag.Tag;
import com.example.backend.tag.TagRepository;
import com.example.backend.user.AppUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostRepository posts;
    private final AppUserRepository users;
    private final CategoryRepository categories;
    private final TagRepository tags;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public PostController(PostRepository posts,
                          AppUserRepository users,
                          CategoryRepository categories,
                          TagRepository tags) {
        this.posts = posts;
        this.users = users;
        this.categories = categories;
        this.tags = tags;
    }

    /** 記事一覧(カテゴリIDで絞り込み可) */
    @GetMapping
    public List<Post> list(@RequestParam(required = false) Long category) {
        if (category != null) {
            return posts.findByCategoryIdOrderByCreatedAtDesc(category);
        }
        return posts.findAllByOrderByCreatedAtDesc();
    }

    /**
     * 記事投稿 (multipart/form-data)
     * - title, content, categoryId, tags(カンマ区切り), image(ファイル) を受け取る
     */
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<Post> create(
            @RequestParam String title,
            @RequestParam(required = false) String content,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String tagNames,
            @RequestParam(required = false) MultipartFile image,
            Authentication authentication) throws IOException {

        String displayName = users.findByUsername(authentication.getName())
                .orElseThrow().getDisplayName();

        Post p = new Post();
        p.setTitle(title);
        p.setContent(content);
        p.setAuthorName(displayName);

        // カテゴリの設定
        if (categoryId != null) {
            categories.findById(categoryId).ifPresent(p::setCategory);
        }

        // タグの設定(カンマ区切り。存在しない場合は自動作成)
        if (tagNames != null && !tagNames.isBlank()) {
            Set<Tag> tagSet = new HashSet<>();
            for (String name : tagNames.split(",")) {
                String trimmed = name.trim();
                if (!trimmed.isEmpty()) {
                    Tag tag = tags.findByName(trimmed)
                            .orElseGet(() -> tags.save(new Tag(trimmed)));
                    tagSet.add(tag);
                }
            }
            p.setTags(tagSet);
        }

        // 画像のアップロード
        if (image != null && !image.isEmpty()) {
            String ext = getExtension(image.getOriginalFilename());
            String filename = "post-" + UUID.randomUUID() + ext;
            Path dest = Paths.get(uploadDir, filename);
            Files.createDirectories(dest.getParent());
            image.transferTo(dest.toFile());
            p.setImageUrl("/uploads/" + filename);
        }

        return ResponseEntity.ok(posts.save(p));
    }

    /** 記事更新(タイトル・本文のみ変更可。画像・タグ更新は今回対象外) */
    @PutMapping("/{id}")
    public ResponseEntity<Post> update(@PathVariable Long id, @RequestBody Post post) {
        return posts.findById(id)
                .map(existing -> {
                    existing.setTitle(post.getTitle());
                    existing.setContent(post.getContent());
                    return ResponseEntity.ok(posts.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** 記事削除 */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!posts.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        posts.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }
}
