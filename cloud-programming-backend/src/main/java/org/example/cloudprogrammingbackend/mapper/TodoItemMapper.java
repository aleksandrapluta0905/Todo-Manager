package org.example.cloudprogrammingbackend.mapper;

import org.example.cloudprogrammingbackend.dto.TodoItemDto;
import org.example.cloudprogrammingbackend.model.TodoItem;
import org.springframework.stereotype.Component;

@Component
public class TodoItemMapper {

    public TodoItemDto toTodoItemDto(TodoItem todoItem) {
        if (todoItem == null) {
            return null;
        }

        return new TodoItemDto(
                todoItem.getId(),
                todoItem.getTitle(),
                todoItem.getDescription(),
                todoItem.isCompleted(),
                todoItem.getFileName()
        );
    }
}