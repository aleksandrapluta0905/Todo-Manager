package org.example.cloudprogrammingbackend.controller;

import org.example.cloudprogrammingbackend.dto.TodoItemDto;
import org.example.cloudprogrammingbackend.dto.TodoItemUpdateDto;
import org.example.cloudprogrammingbackend.dto.TodoListCreateDto;
import org.example.cloudprogrammingbackend.dto.TodoListResponse;
import org.example.cloudprogrammingbackend.service.CsvReportService;
import org.example.cloudprogrammingbackend.service.JwtService;
import org.example.cloudprogrammingbackend.service.TodoItemService;
import org.example.cloudprogrammingbackend.service.TodoListService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/todolists")
public class TodoListController {

    @Autowired
    private TodoListService todoListService;

    @Autowired
    private TodoItemService todoItemService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private CsvReportService csvReportService;

    @GetMapping
    public ResponseEntity<List<TodoListResponse>> getAllTodoLists(@RequestHeader("Authorization") String auth) {
        String token = auth.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        List<TodoListResponse> todoLists = todoListService.getAllTodoListsForUsername(email);
        return ResponseEntity.ok(todoLists);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TodoListResponse> getTodoListById(@PathVariable Long id) {
        TodoListResponse todoList = todoListService.getTodoListById(id);
        return ResponseEntity.ok(todoList);
    }

    @GetMapping("/{listId}/items")
    public ResponseEntity<List<TodoItemDto>> getItemsByListId(@PathVariable Long listId) {
        List<TodoItemDto> itemsByListId = todoItemService.getItemsByListId(listId);
        return ResponseEntity.ok(itemsByListId);
    }

    @PostMapping
    public ResponseEntity<TodoListResponse> createTodoList(@RequestHeader("Authorization") String auth,
                                                           @RequestBody TodoListCreateDto todoList) {
        String token = auth.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);
        TodoListResponse todoListResponse = todoListService.createTodoList(todoList, email);
        return ResponseEntity.ok(todoListResponse);

    }

    @PostMapping("/{listId}/items")
    public ResponseEntity<TodoItemDto> createTodoItem(@PathVariable Long listId,
                                                      @RequestBody TodoItemUpdateDto todoItem,
                                                      @RequestHeader("Authorization") String auth) {

        String token = auth.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        TodoListResponse todoListOpt = todoListService.getTodoListById(listId);
        if (todoListOpt == null) {
            return ResponseEntity.notFound().build();
        }
        if (!todoListOpt.username().equals(email)) {
            return ResponseEntity.status(403).build();
        }

        TodoItemDto createdItem = todoItemService.createTodoItem(listId, todoItem);
        return ResponseEntity.ok(createdItem);
    }

    @PatchMapping("/items/{itemId}")
    public ResponseEntity<TodoItemDto> updateTodoItem(
            @PathVariable Long itemId,
            @RequestBody TodoItemUpdateDto todoItemUpdates) {
        TodoItemDto updatedItem = todoItemService.updateTodoItem(itemId, todoItemUpdates);
        return ResponseEntity.ok(updatedItem);
    }

    @PostMapping("/export")
    public ResponseEntity<String> exportCsvReport(@RequestHeader("Authorization") String auth) {
        String token = auth.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        List<TodoListResponse> todoLists = todoListService.getAllTodoListsForUsername(email);
        String csvUrl = csvReportService.createCsvReport(todoLists);
        return ResponseEntity.ok(csvUrl);

    }
}