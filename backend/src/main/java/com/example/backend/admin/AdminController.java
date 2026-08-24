package com.example.backend.admin;

import com.example.backend.user.AppUser;
import com.example.backend.user.AppUserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AppUserRepository repository;

    public AdminController(AppUserRepository repository) {
        this.repository = repository;
    }

    /** 管理者チェック用ヘルパー */
    private boolean isAdmin(Authentication auth) {
        return auth != null && "admin".equals(auth.getName());
    }

    /**
     * ユーザー一覧取得(パスワードハッシュは除外して返す)
     * GET /api/admin/users
     */
    @GetMapping("/users")
    public ResponseEntity<?> listUsers(Authentication auth) {
        if (!isAdmin(auth)) {
            return ResponseEntity.status(403).body(Map.of("error", "権限がありません"));
        }
        List<Map<String, Object>> users = repository.findAll().stream()
            .map(u -> Map.<String, Object>of(
                "username",    u.getUsername(),
                "displayName", u.getDisplayName() != null ? u.getDisplayName() : "",
                "bio",         u.getBio() != null ? u.getBio() : "",
                "avatarUrl",   u.getAvatarUrl() != null ? u.getAvatarUrl() : ""
            ))
            .toList();
        return ResponseEntity.ok(users);
    }

    /**
     * ユーザー削除
     * DELETE /api/admin/users/{username}
     */
    @DeleteMapping("/users/{username}")
    public ResponseEntity<?> deleteUser(
            @PathVariable String username,
            Authentication auth) {
        if (!isAdmin(auth)) {
            return ResponseEntity.status(403).body(Map.of("error", "権限がありません"));
        }
        if ("admin".equals(username)) {
            return ResponseEntity.badRequest().body(Map.of("error", "管理者自身は削除できません"));
        }
        AppUser user = repository.findByUsername(username).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        repository.delete(user);
        return ResponseEntity.ok(Map.of("message", username + " を削除しました"));
    }
}
