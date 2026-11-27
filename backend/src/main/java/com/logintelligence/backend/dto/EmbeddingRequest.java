
package com.logintelligence.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class EmbeddingRequest {

    @NotBlank(message = "Text must not be empty")
    @Size(max = 10000)
    private String text;

    public EmbeddingRequest() {
    }

    public EmbeddingRequest(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
