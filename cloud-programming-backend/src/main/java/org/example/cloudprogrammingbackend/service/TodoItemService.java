package org.example.cloudprogrammingbackend.service;


import org.example.cloudprogrammingbackend.dto.TodoItemDto;
import org.example.cloudprogrammingbackend.dto.TodoItemUpdateDto;
import org.example.cloudprogrammingbackend.exception.ApplicationException;
import org.example.cloudprogrammingbackend.mapper.TodoItemMapper;
import org.example.cloudprogrammingbackend.model.TodoItem;
import org.example.cloudprogrammingbackend.model.TodoList;
import org.example.cloudprogrammingbackend.repository.TodoItemRepository;
import org.example.cloudprogrammingbackend.repository.TodoListRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TodoItemService {

    @Autowired
    private TodoItemRepository todoItemRepository;

    @Autowired
    private TodoListRepository todoListRepository;

    @Autowired
    private TodoItemMapper todoItemMapper;

    public List<TodoItemDto> getItemsByListId(Long listId) {
        TodoList todoList = todoListRepository.findById(listId).orElseThrow(() -> new ApplicationException("todolist/01", "TodoList not found with id: " + listId, 404));

        return todoItemRepository.findByTodoListId(listId).stream()
                .map(todoItemMapper::toTodoItemDto)
                .collect(Collectors.toList());
    }

    public TodoItemDto createTodoItem(Long listId, TodoItemUpdateDto todoItemCreateDto) {
        Optional<TodoList> todoList = todoListRepository.findById(listId);
        if (todoList.isPresent()) {

            TodoItem todoItem = TodoItem.builder()
                    .title(todoItemCreateDto.title())
                    .description(todoItemCreateDto.description())
                    .completed(false)
                    .todoList(todoList.get())
                    .build();

            TodoItem savedItem = todoItemRepository.save(todoItem);
            return todoItemMapper.toTodoItemDto(savedItem);
        }
        throw new ApplicationException("todolist/01", "TodoList not found with id: " + listId, 404);
    }

    public TodoItemDto updateTodoItem(Long itemId, TodoItemUpdateDto todoItemUpdateDto) {
        Optional<TodoItem> todoItem = todoItemRepository.findById(itemId);
        if (todoItem.isPresent()) {
            TodoItem item = todoItem.get();

            if (todoItemUpdateDto.title() != null) {
                item.setTitle(todoItemUpdateDto.title());
            }
            if (todoItemUpdateDto.description() != null) {
                item.setDescription(todoItemUpdateDto.description());
            }
            if (todoItemUpdateDto.completed() != null) {
                item.setCompleted(todoItemUpdateDto.completed());
            }

            TodoItem savedItem = todoItemRepository.save(item);
            return todoItemMapper.toTodoItemDto(savedItem);
        }
        throw new ApplicationException("todoitem/01", "TodoItem not found with id: " + itemId, 404);
    }
}