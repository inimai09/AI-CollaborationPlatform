package com.devcollab.demo.repository;

import com.devcollab.demo.entity.OAuthAccount;
import com.devcollab.demo.entity.OAuthProvider;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface OAuthAccountRepository
        extends JpaRepository<OAuthAccount, UUID> {

    Optional<OAuthAccount> findByProviderAndProviderUserId(
            OAuthProvider provider,
            String providerUserId
    );
}
