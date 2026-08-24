package com.example.backend.user;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/me")
public class UserController {

    private final AppUserRepository repository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public UserController(AppUserRepository repository) {
        this.repository = repository;
    }

    public record ProfileRequest(String displayName, String bio) {}

    /** プロフィール更新(表示名・自己紹介) */
    @PutMapping("/profile")
    public ResponseEntity<Map<String, String>> updateProfile(
            @RequestBody ProfileRequest req,
            Authentication authentication) {
        AppUser user = repository.findByUsername(authentication.getName()).orElseThrow();
        if (req.displayName() != null && !req.displayName().isBlank()) {
            user.setDisplayName(req.displayName());
        }
        user.setBio(req.bio());
        repository.save(user);
        return ResponseEntity.ok(Map.of(
                "displayName", user.getDisplayName(),
                "bio", user.getBio() != null ? user.getBio() : ""));
    }

    /** プロフィール画像アップロード */
    @PostMapping("/avatar")
    public ResponseEntity<Map<String, String>> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {
        String ext = getExtension(file.getOriginalFilename());
        String filename = "avatar-" + authentication.getName() + "-" + UUID.randomUUID() + ext;
        Path dest = Paths.get(uploadDir, filename);
        Files.createDirectories(dest.getParent());
        file.transferTo(dest.toFile());

        String url = "/uploads/" + filename;
        AppUser user = repository.findByUsername(authentication.getName()).orElseThrow();
        user.setAvatarUrl(url);
        repository.save(user);
        return ResponseEntity.ok(Map.of("avatarUrl", url));
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }
}
