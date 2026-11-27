
package com.logintelligence.backend.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public class EmbeddingResponse {

    @JsonProperty("model_name")
    private String modelName;

    private int dimensions;

    private List<Double> embedding;

    public EmbeddingResponse() {
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public int getDimensions() {
        return dimensions;
    }

    public void setDimensions(int dimensions) {
        this.dimensions = dimensions;
    }

    public List<Double> getEmbedding() {
        return embedding;
    }

    public void setEmbedding(List<Double> embedding) {
        this.embedding = embedding;
    }
}
