package org.example.cloudprogrammingbackend.dto;

public record TodoItemUpdateDto(
        String title,
        String description,
        Boolean completed
) {
}