package org.example.cloudprogrammingbackend.service;

import org.example.cloudprogrammingbackend.dto.TodoListCreateDto;
import org.example.cloudprogrammingbackend.dto.TodoListResponse;
import org.example.cloudprogrammingbackend.exception.ApplicationException;
import org.example.cloudprogrammingbackend.mapper.TodoListMapper;
import org.example.cloudprogrammingbackend.model.TodoList;
import org.example.cloudprogrammingbackend.repository.TodoListRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TodoListService {

    @Autowired
    private TodoListRepository todoListRepository;

    @Autowired
    private TodoListMapper todoListMapper;

    public List<TodoListResponse> getAllTodoListsForUsername(String email) {
        return todoListRepository.findByUsername(email).stream()
                .map(todoListMapper::toTodoListResponse)
                .collect(Collectors.toList());
    }

    public TodoListResponse getTodoListById(Long id) {
        return todoListRepository.findById(id)
                .map(todoListMapper::toTodoListResponse)
                .orElseThrow(() -> new ApplicationException("todolist/01", "TodoList not found with id: " + id, 404));
    }

    public TodoListResponse createTodoList(TodoListCreateDto todoListCreateDto, String email) {
        TodoList todoList = new TodoList();
        todoList.setName(todoListCreateDto.name());
        todoList.setUsername(email);

        TodoList savedList = todoListRepository.save(todoList);
        return todoListMapper.toTodoListResponse(savedList);
    }

}