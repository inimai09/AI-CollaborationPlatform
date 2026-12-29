package com.devcollab.demo.service;

import com.devcollab.demo.entity.User;
import com.devcollab.demo.entity.OAuthAccount;
import com.devcollab.demo.entity.OAuthProvider;

import com.devcollab.demo.repository.UserRepository;
import com.devcollab.demo.repository.OAuthAccountRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OAuthService {

    private final UserRepository userRepository;
    private final OAuthAccountRepository oauthAccountRepository;

    public OAuthService(
            UserRepository userRepository,
            OAuthAccountRepository oauthAccountRepository) {

        this.userRepository = userRepository;
        this.oauthAccountRepository = oauthAccountRepository;
        //manages external acc connections
    }

    @Transactional//single transaction for both user and oauth account creation
    public User processOAuthLogin(
            OAuthProvider provider,
            String providerUserId,
            String email,
            String username) {

        
        var existingAccount =
                oauthAccountRepository.findByProviderAndProviderUserId(
                        provider,
                        providerUserId
                );

        if (existingAccount.isPresent()) {
            return existingAccount.get().getUser();
        }

        
        if (userRepository.existsByEmail(email)) {
            throw new IllegalStateException(
                    "An account with this email already exists. "
                    + "Please sign in using your existing email."
            );
        }

        User user = new User();

        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(null);

        userRepository.save(user);

      
        OAuthAccount oauthAccount = new OAuthAccount();

        oauthAccount.setUser(user);
        oauthAccount.setProvider(provider);
        oauthAccount.setProviderUserId(providerUserId);

     
        oauthAccountRepository.save(oauthAccount);

        return user;
    }
}
