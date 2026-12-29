
package com.devcollab.demo.controller;

import org.junit.jupiter.api.Test;

import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.context.annotation.Import;

import tools.jackson.databind.ObjectMapper;

import com.devcollab.demo.dto.RegisterRequest;
import com.devcollab.demo.service.AuthService;
import com.devcollab.demo.service.JwtUtil;
import com.devcollab.demo.repository.UserRepository;
import com.devcollab.demo.config.OAuth2SuccessHandler;
import com.devcollab.demo.config.SecurityConfig;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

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


    // Test 1: Check JSON deserialization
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

        System.out.println("JSON deserialization successful!");
    }


    // Test 2: Check registration endpoint
    @Test
    void shouldRegisterUserSuccessfully() throws Exception {

        mockMvc.perform(
                post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "username": "inimai",
                                "email": "inimai@gmail.com",
                                "password": "password123"
                            }
                        """)
        )
        .andDo(print())
        .andExpect(status().isCreated());
    }
}
