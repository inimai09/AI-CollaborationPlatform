package com.devcollab.demo.service;

import com.devcollab.demo.dto.LoginResponse;
import com.devcollab.demo.entity.User;
import com.devcollab.demo.repository.UserRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    @Test
    void shouldRegisterUserSuccessfully() {
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@gmail.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("$2a$10$hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User user = authService.registerUser("testuser", "test@gmail.com", "password123");

        assertNotNull(user);
        assertEquals("testuser", user.getUsername());
        assertEquals("test@gmail.com", user.getEmail());
        assertEquals("$2a$10$hashedPassword", user.getPassword());
        assertNotEquals("password123", user.getPassword());

        verify(passwordEncoder).encode("password123");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void shouldRejectDuplicateEmailRegistration() {
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@gmail.com")).thenReturn(true);

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> authService.registerUser("testuser", "test@gmail.com", "password123")
        );

        assertEquals("Email already exists", ex.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void shouldRejectDuplicateUsernameRegistration() {
        when(userRepository.existsByUsername("testuser")).thenReturn(true);

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> authService.registerUser("testuser", "test@gmail.com", "password123")
        );

        assertEquals("Username already exists", ex.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void shouldLoginUserSuccessfully() {
        User user = new User();
        user.setUsername("testuser");
        user.setEmail("test@gmail.com");
        user.setPassword("$2a$10$hashedPassword");

        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "$2a$10$hashedPassword")).thenReturn(true);
        when(jwtUtil.generateToken("test@gmail.com")).thenReturn("mock-jwt-token");

        LoginResponse response = authService.loginUser("test@gmail.com", "password123");

        assertNotNull(response);
        assertEquals("testuser", response.getUsername());
        assertEquals("test@gmail.com", response.getEmail());
        assertEquals("mock-jwt-token", response.getToken());

        verify(jwtUtil).generateToken("test@gmail.com");
    }

    @Test
    void shouldRejectIncorrectPassword() {
        User user = new User();
        user.setUsername("testuser");
        user.setEmail("test@gmail.com");
        user.setPassword("$2a$10$hashedPassword");

        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongpass", "$2a$10$hashedPassword")).thenReturn(false);

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> authService.loginUser("test@gmail.com", "wrongpass")
        );

        assertEquals("Invalid email or password", ex.getMessage());
        verify(jwtUtil, never()).generateToken(anyString());
    }

    @Test
    void shouldRejectNonExistentEmail() {
        when(userRepository.findByEmail("missing@gmail.com")).thenReturn(Optional.empty());

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> authService.loginUser("missing@gmail.com", "password123")
        );

        assertEquals("Invalid email or password", ex.getMessage());
        verify(jwtUtil, never()).generateToken(anyString());
    }
}
