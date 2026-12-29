package com.devcollab.demo.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class OAuthStartupDiagnostics implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(OAuthStartupDiagnostics.class);

    private final Environment env;

    public OAuthStartupDiagnostics(Environment env) {
        this.env = env;
    }

    @Override
    public void run(ApplicationArguments args) {
        logStatus("GOOGLE_CLIENT_ID", "spring.security.oauth2.client.registration.google.client-id");
        logStatus("GOOGLE_CLIENT_SECRET", "spring.security.oauth2.client.registration.google.client-secret");
        logStatus("GITHUB_CLIENT_ID", "spring.security.oauth2.client.registration.github.client-id");
        logStatus("GITHUB_CLIENT_SECRET", "spring.security.oauth2.client.registration.github.client-secret");
    }

    private void logStatus(String name, String propertyKey) {
        try {
            String value = env.getProperty(propertyKey);
            boolean present = value != null && !value.isBlank() && !value.startsWith("${");
            if (present) {
                log.info("OAuth2 config check: {} is PRESENT", name);
            } else {
                log.warn("OAuth2 config check: {} is MISSING or blank", name);
            }
        } catch (Exception ex) {
            log.warn("OAuth2 config check: {} is MISSING or unresolved", name);
        }
    }
}
