
package com.devcollab.demo.config;

import com.devcollab.demo.entity.OAuthProvider;
import com.devcollab.demo.entity.User;
import com.devcollab.demo.service.OAuthService;
import com.devcollab.demo.service.JwtUtil;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Component
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final OAuthService oauthService;
    private final JwtUtil jwtUtil;
    private final String frontendUrl;

    public OAuth2SuccessHandler(
            OAuthService oauthService,
            JwtUtil jwtUtil,
            @org.springframework.beans.factory.annotation.Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {

        this.oauthService = oauthService;
        this.jwtUtil = jwtUtil;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication)
            throws IOException, ServletException {

        OAuth2AuthenticationToken oauthToken =
                (OAuth2AuthenticationToken) authentication;

        OAuth2User oauthUser = oauthToken.getPrincipal();

        String registrationId =
                oauthToken.getAuthorizedClientRegistrationId();

        Map<String, Object> attributes = oauthUser.getAttributes();

        OAuthProvider provider;
        String providerUserId;
        String email;
        String username;

        if ("google".equals(registrationId)) {

            provider = OAuthProvider.GOOGLE;
            providerUserId = (String) attributes.get("sub");
            email = (String) attributes.get("email");
            username = (String) attributes.get("name");

        } else if ("github".equals(registrationId)) {

            provider = OAuthProvider.GITHUB;
            providerUserId = String.valueOf(attributes.get("id"));
            email = (String) attributes.get("email");
            username = (String) attributes.get("login");

        } else {
            throw new IllegalArgumentException("Unsupported OAuth provider");
        }

        User user = oauthService.processOAuthLogin(
                provider,
                providerUserId,
                email,
                username
        );

        String jwt = jwtUtil.generateToken(user.getEmail());

        String redirectUrl = frontendUrl + "/oauth2/callback#token="
                + URLEncoder.encode(jwt, StandardCharsets.UTF_8)
                + "&username=" + URLEncoder.encode(user.getUsername() != null ? user.getUsername() : "", StandardCharsets.UTF_8)
                + "&email=" + URLEncoder.encode(user.getEmail(), StandardCharsets.UTF_8);

        response.sendRedirect(redirectUrl);
    }
}

