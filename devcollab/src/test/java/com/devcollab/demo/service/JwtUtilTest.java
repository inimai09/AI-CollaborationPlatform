package com.devcollab.demo.service;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String TEST_SECRET = Base64.getEncoder().encodeToString(
            "devcollab-super-secret-key-for-testing-256-bits".getBytes(StandardCharsets.UTF_8)
    );

    @Test
    void shouldGenerateAndValidateToken() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 3600000L);

        String token = jwtUtil.generateToken("user@example.com");

        assertNotNull(token);
        assertEquals("user@example.com", jwtUtil.extractEmail(token));
        assertTrue(jwtUtil.isTokenValid(token, "user@example.com"));
        assertFalse(jwtUtil.isTokenValid(token, "other@example.com"));
    }

    @Test
    void shouldRejectTamperedToken() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 3600000L);
        String token = jwtUtil.generateToken("user@example.com");

        String tamperedToken = token.substring(0, token.length() - 4) + "abcd";

        assertThrows(JwtException.class, () -> jwtUtil.extractEmail(tamperedToken));
    }

    @Test
    void shouldRejectExpiredToken() {
        JwtUtil expiredJwtUtil = new JwtUtil(TEST_SECRET, -1000L);
        String expiredToken = expiredJwtUtil.generateToken("user@example.com");

        assertThrows(ExpiredJwtException.class, () -> expiredJwtUtil.extractEmail(expiredToken));
    }
}
