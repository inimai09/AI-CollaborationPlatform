package com.devcollab.demo.controller;

import org.junit.jupiter.api.Test;

import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.context.annotation.Import;

import tools.jackson.databind.ObjectMapper;

import com.devcollab.demo.dto.LoginResponse;
import com.devcollab.demo.dto.RegisterRequest;
import com.devcollab.demo.service.AuthService;
import com.devcollab.demo.service.JwtUtil;
import com.devcollab.demo.repository.UserRepository;
import com.devcollab.demo.config.OAuth2SuccessHandler;
import com.devcollab.demo.config.SecurityConfig;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private OAuth2SuccessHandler oAuth2SuccessHandler;

    @Test
    void shouldDeserializeRegisterRequest() throws Exception {
        String json = """
            {
                "username": "inimai",
                "email": "inimai@gmail.com",
                "password": "password123"
            }
            """;

        RegisterRequest request =
                objectMapper.readValue(json, RegisterRequest.class);

        assertNotNull(request);
        assertEquals("inimai", request.getUsername());
        assertEquals("inimai@gmail.com", request.getEmail());
        assertEquals("password123", request.getPassword());
    }

    @Test
    void shouldRegisterUserSuccessfully() throws Exception {
        mockMvc.perform(
                post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "username": "inimai",
                                "email": "inimai@gmail.com",
                                "password": "password123"
                            }
                        """)
        )
        .andExpect(status().isCreated())
        .andExpect(content().string("User registered successfully"));

        verify(authService).registerUser("inimai", "inimai@gmail.com", "password123");
    }

    @Test
    void shouldReturnBadRequestForInvalidRegisterRequest() throws Exception {
        mockMvc.perform(
                post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "username": "ab",
                                "email": "not-an-email",
                                "password": "short"
                            }
                        """)
        )
        .andExpect(status().isBadRequest());

        verifyNoInteractions(authService);
    }

    @Test
    void shouldLoginUserSuccessfully() throws Exception {
        when(authService.loginUser("inimai@gmail.com", "password123"))
                .thenReturn(new LoginResponse("inimai", "inimai@gmail.com", "jwt-token-123"));

        mockMvc.perform(
                post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "email": "inimai@gmail.com",
                                "password": "password123"
                            }
                        """)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("inimai"))
        .andExpect(jsonPath("$.email").value("inimai@gmail.com"))
        .andExpect(jsonPath("$.token").value("jwt-token-123"));

        verify(authService).loginUser("inimai@gmail.com", "password123");
    }

    @Test
    void shouldReturnBadRequestForInvalidLoginRequest() throws Exception {
        mockMvc.perform(
                post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "email": "invalid-email",
                                "password": ""
                            }
                        """)
        )
        .andExpect(status().isBadRequest());

        verifyNoInteractions(authService);
    }
}
