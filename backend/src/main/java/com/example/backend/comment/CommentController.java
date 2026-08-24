package com.example.backend.comment;

import java.util.List;
import com.example.backend.post.PostRepository;
import com.example.backend.user.AppUserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/posts/{postId}/comments")
public class CommentController {

    private final CommentRepository comments;
    private final PostRepository posts;
    private final AppUserRepository users;

    public CommentController(CommentRepository comments,
                             PostRepository posts,
                             AppUserRepository users) {
        this.comments = comments;
        this.posts = posts;
        this.users = users;
    }

    public record CommentRequest(String content) {}

    /** 記事のコメント一覧を取得 */
    @GetMapping
    public List<Comment> list(@PathVariable Long postId) {
        return comments.findByPostIdOrderByCreatedAtAsc(postId);
    }

    /** コメントを投稿 */
    @PostMapping
    public ResponseEntity<Comment> create(
            @PathVariable Long postId,
            @RequestBody CommentRequest req,
            Authentication authentication) {
        return posts.findById(postId).map(post -> {
            String displayName = users.findByUsername(authentication.getName())
                    .orElseThrow().getDisplayName();
            Comment c = new Comment();
            c.setPost(post);
            c.setAuthorName(displayName);
            c.setContent(req.content());
            return ResponseEntity.ok(comments.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** コメントを削除 */
    @DeleteMapping("/{commentId}")
    public ResponseEntity<Void> delete(@PathVariable Long postId,
                                        @PathVariable Long commentId) {
        if (!comments.existsById(commentId)) {
            return ResponseEntity.notFound().build();
        }
        comments.deleteById(commentId);
        return ResponseEntity.noContent().build();
    }
}
