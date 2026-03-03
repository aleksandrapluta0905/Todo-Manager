package org.example.cloudprogrammingbackend.dto;

public record TodoItemDto(
        Long id,
        String title,
        String description,
        Boolean completed,
        String fileName
) {
}
