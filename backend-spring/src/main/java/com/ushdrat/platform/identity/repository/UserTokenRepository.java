package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.UserTokenEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserTokenRepository extends JpaRepository<UserTokenEntity, Long> {
    Optional<UserTokenEntity> findByToken(String token);
    List<UserTokenEntity> findByUserId(Long userId);
    Optional<UserTokenEntity> findByUserIdAndName(Long userId, String name);
    boolean existsByUserIdAndName(Long userId, String name);
    void deleteByUserIdAndId(Long userId, Long id);
}

