package org.example.cloudprogrammingbackend.mapper;

import org.example.cloudprogrammingbackend.dto.TodoListResponse;
import org.example.cloudprogrammingbackend.model.TodoList;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class TodoListMapper {

    private final TodoItemMapper todoItemMapper;

    @Autowired
    public TodoListMapper(TodoItemMapper todoItemMapper) {
        this.todoItemMapper = todoItemMapper;
    }

    public TodoListResponse toTodoListResponse(TodoList todoList) {
        if (todoList == null) {
            return null;
        }

        return new TodoListResponse(
                todoList.getId(),
                todoList.getName(),
                todoList.getItems().stream()
                        .map(todoItemMapper::toTodoItemDto)
                        .collect(Collectors.toList()),
                todoList.getUsername()
        );
    }
}
