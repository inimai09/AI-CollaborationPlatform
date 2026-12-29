package com.devcollab.demo.config;

import com.devcollab.demo.controller.AuthController;
import com.devcollab.demo.entity.User;
import com.devcollab.demo.repository.UserRepository;
import com.devcollab.demo.service.AuthService;
import com.devcollab.demo.service.JwtUtil;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AuthController.class, SecurityJwtTest.TestProtectedController.class})
@Import({SecurityConfig.class, JwtUtil.class, SecurityJwtTest.TestProtectedController.class})
@TestPropertySource(properties = {
        "jwt.secret=ZGV2Y29sbGFiLXN1cGVyLXNlY3JldC1rZXktZm9yLXRlc3RpbmctMjU2LWJpdHM=",
        "jwt.expiration-ms=3600000"
})
class SecurityJwtTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtUtil jwtUtil;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private OAuth2SuccessHandler oAuth2SuccessHandler;

    @RestController
    static class TestProtectedController {
        @GetMapping("/api/test/protected")
        public String protectedEndpoint(Authentication authentication) {
            return "Hello, " + authentication.getName();
        }
    }

    @Test
    void shouldRejectProtectedEndpointWithoutToken() throws Exception {
        mockMvc.perform(get("/api/test/protected"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    void shouldAllowProtectedEndpointWithValidJwt() throws Exception {
        User user = new User();
        user.setUsername("inimai");
        user.setEmail("inimai@gmail.com");

        when(userRepository.findByEmail("inimai@gmail.com")).thenReturn(Optional.of(user));

        String token = jwtUtil.generateToken("inimai@gmail.com");

        mockMvc.perform(get("/api/test/protected")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().string("Hello, inimai@gmail.com"));
    }

    @Test
    void shouldRejectProtectedEndpointWithInvalidJwt() throws Exception {
        mockMvc.perform(get("/api/test/protected")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    void shouldRejectProtectedEndpointWithExpiredJwt() throws Exception {
        JwtUtil expiredUtil = new JwtUtil(
                "ZGV2Y29sbGFiLXN1cGVyLXNlY3JldC1rZXktZm9yLXRlc3RpbmctMjU2LWJpdHM=",
                -1000L
        );
        String expiredToken = expiredUtil.generateToken("inimai@gmail.com");

        mockMvc.perform(get("/api/test/protected")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    void shouldAllowPublicAuthEndpointsWithoutToken() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "username": "inimai",
                                "email": "inimai@gmail.com",
                                "password": "password123"
                            }
                        """))
                .andExpect(status().isCreated());
    }
}
