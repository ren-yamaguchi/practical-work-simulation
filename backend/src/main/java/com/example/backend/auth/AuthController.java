package com.example.backend.auth;

import java.util.Map;
import com.example.backend.user.AppUser;
import com.example.backend.user.AppUserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AppUserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          AppUserRepository repository,
                          PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public record LoginRequest(String username, String password) {}
    public record RegisterRequest(String username, String password, String displayName) {}

    /** ログイン → JWT発行 */
    @PostMapping("/auth/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest req) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(401).build();
        }
        AppUser user = repository.findByUsername(req.username()).orElseThrow();
        String token = jwtService.createToken(user.getUsername());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "jobType", user.getJobType() != null ? user.getJobType() : "",
                "username", user.getUsername(),
                "displayName", user.getDisplayName()));
    }

    /** 新規ユーザー登録 */
    @PostMapping("/auth/register")
    public ResponseEntity<Map<String, String>> register(@RequestBody RegisterRequest req) {
        if (repository.existsByUsername(req.username())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "このユーザー名はすでに使われています"));
        }
        AppUser user = new AppUser(
                req.username(),
                passwordEncoder.encode(req.password()),
                req.displayName() != null ? req.displayName() : req.username());
        repository.save(user);
        String token = jwtService.createToken(user.getUsername());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "username", user.getUsername(),
                "displayName", user.getDisplayName()));
    }

    /** ログイン中ユーザーの情報を返す */
    @GetMapping("/me")
    public Map<String, String> me(Authentication authentication) {
        AppUser user = repository.findByUsername(authentication.getName()).orElseThrow();
        return Map.of(
                "username", user.getUsername(),
                "displayName", user.getDisplayName(),
                "bio", user.getBio() != null ? user.getBio() : "",
                "avatarUrl", user.getAvatarUrl() != null ? user.getAvatarUrl() : "",
                "jobType", user.getJobType() != null ? user.getJobType() : "");
    }
}
