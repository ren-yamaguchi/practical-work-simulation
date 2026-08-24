package com.example.backend.config;

import com.example.backend.user.AppUser;
import com.example.backend.user.AppUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedUsers(AppUserRepository repository, PasswordEncoder encoder) {
        return args -> {
            if (repository.count() == 0) {
                AppUser admin = new AppUser("admin", encoder.encode("admin123"), "管理者");
                admin.setJobType("内勤");
                repository.save(admin);

                AppUser tanaka = new AppUser("tanaka", encoder.encode("tanaka123"), "田中");
                tanaka.setJobType("CL");
                repository.save(tanaka);

                AppUser yamada = new AppUser("yamada", encoder.encode("yamada123"), "山田");
                yamada.setJobType("ML");
                repository.save(yamada);

                AppUser suzuki = new AppUser("suzuki", encoder.encode("suzuki123"), "鈴木");
                suzuki.setJobType("QA");
                repository.save(suzuki);

                AppUser sato = new AppUser("sato", encoder.encode("sato123"), "佐藤");
                sato.setJobType("JAVA");
                repository.save(sato);

                AppUser ito = new AppUser("ito", encoder.encode("ito123"), "伊藤");
                ito.setJobType("FR");
                repository.save(ito);
            }
        };
    }
}
