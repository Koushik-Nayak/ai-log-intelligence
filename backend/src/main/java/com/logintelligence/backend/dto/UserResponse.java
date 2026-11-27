
package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

import com.logintelligence.backend.enums.UserRole;

public record UserResponse(

    UUID id,
    String name,
    String email,
    UserRole role,
    Instant createdAt

) {
}
