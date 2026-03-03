package org.example.cloudprogrammingbackend.dto;

import java.util.List;

public record TodoListResponse(
        Long id,
        String name,
        List<TodoItemDto> items,
        String username
) {
}
