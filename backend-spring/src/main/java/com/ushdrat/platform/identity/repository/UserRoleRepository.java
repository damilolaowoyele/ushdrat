package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.UserRoleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRoleEntity, Long> {
    List<UserRoleEntity> findByUserId(Long userId);
    boolean existsByUserIdAndRoleId(Long userId, Long roleId);
}

