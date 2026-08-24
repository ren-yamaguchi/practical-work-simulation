package com.example.backend.image;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * 汎用画像アップロードAPI。
 * /uploads/{filename} はnginxが直接配信するため、このコントローラは保存のみ行う。
 */
@RestController
@RequestMapping("/api/images")
public class ImageController {

    @Value("${app.upload.dir}")
    private String uploadDir;

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<Map<String, String>> upload(
            @RequestParam("file") MultipartFile file) throws IOException {
        String ext = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + ext;
        Path dest = Paths.get(uploadDir, filename);
        Files.createDirectories(dest.getParent());
        file.transferTo(dest.toFile());
        return ResponseEntity.ok(Map.of("url", "/uploads/" + filename));
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf('.'));
    }
}
